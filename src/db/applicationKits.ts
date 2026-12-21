import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { ApplicationKitQA, PreparedApplicationKit, TailoredResumeData } from '../types';

const COLLECTION_NAME = 'application_kits';
const LOCAL_CACHE_PREFIX = 'seekr_application_kits_';
const MAX_CACHED_KITS = 40;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
    isAnonymous?: boolean;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): void {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
  };
  console.warn('[application_kits] Firestore error:', JSON.stringify(errInfo));
}

function isSignedInPersistentUser(userId?: string): boolean {
  if (!userId || userId === 'guest' || userId === 'default' || userId.startsWith('demo')) {
    return false;
  }
  return Boolean(
    auth.currentUser &&
      auth.currentUser.uid === userId &&
      !auth.currentUser.isAnonymous
  );
}

/**
 * Deterministic safe Firestore document ID (matches ^[a-zA-Z0-9_-]+$, max 128 chars).
 */
export function buildApplicationKitId(userId: string, jobId: string): string {
  const raw = `${userId}__${String(jobId)}`;
  // Compact deterministic hash to stay well under 128 chars even for very long job IDs
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const safeJob = String(jobId)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32);
  const hashPart = `${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}`;
  return `kit_${safeJob || 'job'}_${hashPart}`.slice(0, 120);
}

export function computeCvFingerprint(cvText?: string, updatedAt?: number): string {
  const clean = (cvText || '').trim();
  const sample = `${updatedAt || 0}:${clean.length}:${clean.slice(0, 300)}:${clean.slice(-200)}`;
  let hash = 5381;
  for (let i = 0; i < sample.length; i++) {
    hash = ((hash << 5) + hash + sample.charCodeAt(i)) >>> 0;
  }
  return `cv_${hash.toString(36)}_${clean.length}`;
}

function clampStr(value: unknown, maxLen: number): string {
  return String(value ?? '').slice(0, maxLen);
}

function sanitizeQaItems(items: ApplicationKitQA[] | undefined): ApplicationKitQA[] {
  if (!Array.isArray(items)) return [];
  return items.slice(0, 15).map((item, idx) => ({
    id: clampStr(item?.id || `q_${idx + 1}`, 64).replace(/[^a-zA-Z0-9_-]/g, '_') || `q_${idx + 1}`,
    question: clampStr(item?.question || '', 500),
    answer: clampStr(item?.answer || '', 4000),
    source: item?.source === 'employer' ? 'employer' : 'universal',
  }));
}

function sanitizeTailoredResume(resume: TailoredResumeData | undefined, fallbackTitle: string): TailoredResumeData {
  const r = resume || ({} as TailoredResumeData);
  const safeArray = (arr: unknown, maxItems = 25, maxLen = 280): string[] =>
    Array.isArray(arr) ? arr.slice(0, maxItems).map((v) => clampStr(v, maxLen)) : [];

  return {
    fullName: clampStr(r.fullName || 'Candidate', 140),
    title: clampStr(r.title || fallbackTitle, 180),
    contact: {
      email: clampStr(r.contact?.email || '', 160),
      phone: clampStr(r.contact?.phone || '', 80),
      location: clampStr(r.contact?.location || '', 140),
      ...(r.contact?.linkedin ? { linkedin: clampStr(r.contact.linkedin, 200) } : {}),
      ...(r.contact?.github ? { github: clampStr(r.contact.github, 200) } : {}),
      ...(r.contact?.website ? { website: clampStr(r.contact.website, 200) } : {}),
    },
    summary: clampStr(r.summary || '', 2500),
    skills: {
      technical: safeArray(r.skills?.technical, 30, 80),
      tools: safeArray(r.skills?.tools, 30, 80),
      domain: safeArray(r.skills?.domain, 30, 80),
    },
    experience: Array.isArray(r.experience)
      ? r.experience.slice(0, 12).map((exp) => ({
          role: clampStr(exp?.role || '', 160),
          company: clampStr(exp?.company || '', 160),
          location: clampStr(exp?.location || '', 140),
          period: clampStr(exp?.period || '', 80),
          bullets: safeArray(exp?.bullets, 8, 500),
        }))
      : [],
    education: Array.isArray(r.education)
      ? r.education.slice(0, 8).map((edu) => ({
          degree: clampStr(edu?.degree || '', 200),
          institution: clampStr(edu?.institution || '', 200),
          year: clampStr(edu?.year || '', 40),
          ...(edu?.details ? { details: clampStr(edu.details, 300) } : {}),
        }))
      : [],
    projects: Array.isArray(r.projects)
      ? r.projects.slice(0, 8).map((proj) => ({
          name: clampStr(proj?.name || '', 160),
          description: clampStr(proj?.description || '', 500),
          ...(proj?.link ? { link: clampStr(proj.link, 240) } : {}),
        }))
      : [],
  };
}

function buildSanitizedPayload(kit: PreparedApplicationKit): PreparedApplicationKit {
  const payload: PreparedApplicationKit = {
    id: clampStr(kit.id, 128),
    userId: clampStr(kit.userId, 128),
    jobId: clampStr(kit.jobId, 200),
    jobTitle: clampStr(kit.jobTitle, 250) || 'Role',
    companyName: clampStr(kit.companyName, 200) || 'Company',
    jobLocation: clampStr(kit.jobLocation, 200),
    jobUrl: clampStr(kit.jobUrl, 1000),
    cvFingerprint: clampStr(kit.cvFingerprint, 128),
    trackingSystem: kit.trackingSystem === 'academic' ? 'academic' : 'industry',
    tailoredResume: sanitizeTailoredResume(kit.tailoredResume, kit.jobTitle),
    coverLetter: clampStr(kit.coverLetter, 20000),
    qaItems: sanitizeQaItems(kit.qaItems),
    createdAt: Number.isFinite(kit.createdAt) ? kit.createdAt : Date.now(),
    updatedAt: Number.isFinite(kit.updatedAt) ? kit.updatedAt : Date.now(),
  };

  if (kit.autoApplyUrl) payload.autoApplyUrl = clampStr(kit.autoApplyUrl, 1000);
  if (kit.source) payload.source = clampStr(kit.source, 50);
  if (typeof kit.fitScore === 'number' && Number.isFinite(kit.fitScore)) {
    payload.fitScore = Math.max(0, Math.min(100, Math.round(kit.fitScore)));
  }
  if (kit.employerReplyRate) payload.employerReplyRate = clampStr(kit.employerReplyRate, 64);
  if (kit.employerReplySpeed) payload.employerReplySpeed = clampStr(kit.employerReplySpeed, 64);
  if (typeof kit.medianFormFields === 'number' && Number.isFinite(kit.medianFormFields)) {
    payload.medianFormFields = Math.max(0, Math.min(500, Math.round(kit.medianFormFields)));
  }
  if (kit.modelUsed) payload.modelUsed = clampStr(kit.modelUsed, 80);
  if (typeof kit.appliedAt === 'number' && Number.isFinite(kit.appliedAt)) {
    payload.appliedAt = kit.appliedAt;
  }

  return payload;
}

export function readLocalApplicationKits(scopeKey: string): Record<string, PreparedApplicationKit> {
  if (typeof window === 'undefined' || !scopeKey) return {};
  try {
    const raw = localStorage.getItem(`${LOCAL_CACHE_PREFIX}${scopeKey}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, PreparedApplicationKit>;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed;
  } catch {
    return {};
  }
}

export function writeLocalApplicationKits(
  scopeKey: string,
  kitsByJobId: Record<string, PreparedApplicationKit>
): void {
  if (typeof window === 'undefined' || !scopeKey) return;
  try {
    const entries = Object.entries(kitsByJobId)
      .sort((a, b) => (b[1]?.updatedAt || 0) - (a[1]?.updatedAt || 0))
      .slice(0, MAX_CACHED_KITS);
    const compact: Record<string, PreparedApplicationKit> = {};
    for (const [k, v] of entries) {
      compact[k] = v;
    }
    localStorage.setItem(`${LOCAL_CACHE_PREFIX}${scopeKey}`, JSON.stringify(compact));
  } catch (err) {
    console.warn('Failed to cache application kits locally:', err);
  }
}

/**
 * Load all prepared application kits for a user (merges Firestore source of truth with local cache).
 */
export async function loadApplicationKits(
  scopeKey: string,
  userId?: string
): Promise<{ kitsByJobId: Record<string, PreparedApplicationKit>; syncedToCloud: boolean }> {
  const localMap = readLocalApplicationKits(scopeKey);

  if (!isSignedInPersistentUser(userId)) {
    return { kitsByJobId: localMap, syncedToCloud: false };
  }

  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const merged: Record<string, PreparedApplicationKit> = { ...localMap };

    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as PreparedApplicationKit;
      if (data && data.userId === userId && data.jobId) {
        const existing = merged[String(data.jobId)];
        if (!existing || (data.updatedAt || 0) >= (existing.updatedAt || 0)) {
          merged[String(data.jobId)] = data;
        }
      }
    });

    writeLocalApplicationKits(scopeKey, merged);
    return { kitsByJobId: merged, syncedToCloud: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, COLLECTION_NAME);
    return { kitsByJobId: localMap, syncedToCloud: false };
  }
}

/**
 * Persist a newly created or updated application kit.
 * Signed-in non-anonymous users persist to Firestore; guests/demo stay in browser cache.
 */
export async function saveApplicationKit(
  scopeKey: string,
  kit: PreparedApplicationKit
): Promise<{ kit: PreparedApplicationKit; savedToCloud: boolean }> {
  const sanitized = buildSanitizedPayload(kit);

  const localMap = readLocalApplicationKits(scopeKey);
  localMap[String(sanitized.jobId)] = sanitized;
  writeLocalApplicationKits(scopeKey, localMap);

  if (!isSignedInPersistentUser(sanitized.userId)) {
    return { kit: sanitized, savedToCloud: false };
  }

  const docPath = `${COLLECTION_NAME}/${sanitized.id}`;
  try {
    await setDoc(doc(db, COLLECTION_NAME, sanitized.id), sanitized);
    return { kit: sanitized, savedToCloud: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
    return { kit: sanitized, savedToCloud: false };
  }
}

/**
 * Lightweight partial update for edits inside the Apply Kit Drawer (cover letter, CV edits, Q&A, appliedAt).
 */
export async function patchApplicationKit(
  scopeKey: string,
  kit: PreparedApplicationKit,
  updates: Partial<Pick<PreparedApplicationKit, 'tailoredResume' | 'coverLetter' | 'qaItems' | 'appliedAt'>>
): Promise<{ kit: PreparedApplicationKit; savedToCloud: boolean }> {
  const merged = buildSanitizedPayload({
    ...kit,
    ...updates,
    updatedAt: Date.now(),
  });

  const localMap = readLocalApplicationKits(scopeKey);
  localMap[String(merged.jobId)] = merged;
  writeLocalApplicationKits(scopeKey, localMap);

  if (!isSignedInPersistentUser(merged.userId)) {
    return { kit: merged, savedToCloud: false };
  }

  const docPath = `${COLLECTION_NAME}/${merged.id}`;
  const patchPayload: Record<string, any> = {
    updatedAt: merged.updatedAt,
  };
  if (updates.tailoredResume !== undefined) patchPayload.tailoredResume = merged.tailoredResume;
  if (updates.coverLetter !== undefined) patchPayload.coverLetter = merged.coverLetter;
  if (updates.qaItems !== undefined) patchPayload.qaItems = merged.qaItems;
  if (updates.appliedAt !== undefined) patchPayload.appliedAt = merged.appliedAt;

  try {
    await updateDoc(doc(db, COLLECTION_NAME, merged.id), patchPayload);
    return { kit: merged, savedToCloud: true };
  } catch (err) {
    // If document didn't exist in Firestore yet (e.g., created offline), fall back to full setDoc
    try {
      await setDoc(doc(db, COLLECTION_NAME, merged.id), merged);
      return { kit: merged, savedToCloud: true };
    } catch (writeErr) {
      handleFirestoreError(writeErr, OperationType.UPDATE, docPath);
      return { kit: merged, savedToCloud: false };
    }
  }
}

export async function deleteApplicationKit(
  scopeKey: string,
  kitId: string,
  jobId: string,
  userId?: string
): Promise<void> {
  const localMap = readLocalApplicationKits(scopeKey);
  delete localMap[String(jobId)];
  writeLocalApplicationKits(scopeKey, localMap);

  if (!isSignedInPersistentUser(userId)) return;

  try {
    await deleteDoc(doc(db, COLLECTION_NAME, kitId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${COLLECTION_NAME}/${kitId}`);
  }
}

export async function clearAllApplicationKits(
  scopeKey: string,
  userId?: string
): Promise<void> {
  if (typeof window !== 'undefined') {
    const keys = new Set<string>();
    if (scopeKey) keys.add(`${LOCAL_CACHE_PREFIX}${scopeKey}`);
    if (userId) {
      keys.add(`${LOCAL_CACHE_PREFIX}${userId}`);
      keys.add(`${LOCAL_CACHE_PREFIX}usr_${userId}`);
    }
    keys.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {}
    });
  }

  if (!isSignedInPersistentUser(userId)) return;

  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      limit(50)
    );
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      await Promise.all(snapshot.docs.map((d) => deleteDoc(d.ref)));
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, COLLECTION_NAME);
  }
}

