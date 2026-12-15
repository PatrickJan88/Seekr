import { getRoleLabel } from '../data/roles';

export type ReviewCadence = '' | 'weekdays' | 'weekends' | 'daily' | 'custom';
export type DatePostedPreference = '' | '24h' | '7d' | '15d' | '30d';

export interface LocationSelection {
  continent: string;
  country: string;
  city: string;
}

export interface MarketPreferences {
  enabled: boolean;
  targetRole: string;
  targetRoles: string[];
  newGradOnly: boolean;
  visaSponsorship: boolean;
  customFocusNote: string;
  continent: string;
  country: string;
  city: string;
  locations: LocationSelection[];
  datePosted: DatePostedPreference;
  reviewCadence: ReviewCadence;
  reviewDays: number[]; // 0 (Sun) - 6 (Sat)
  reviewTime: string;   // HH:MM 24h local time
  updatedAt: number;
}

export interface TailoredJobInsight {
  jobId: string;
  fitScore: number;
  extractedWorkModel: string;
  extractedCompensation: string;
  extractedRequirements: string[];
  tailoredReason: string;
}

export interface StoredMarketJobSnapshot {
  id: string | number;
  url: string;
  title: string;
  company_name: string;
  company_logo: string;
  category: string;
  tags: string[];
  job_type: string;
  publication_date: string;
  candidate_required_location: string;
  parsed_location?: { continent: string; country: string; city: string };
  salary: string;
  description: string;
  employer_reply_rate?: string;
  employer_reply_speed?: string;
  auto_apply?: boolean;
  auto_apply_url?: string;
  source?: string;
}

export interface TailoredMarketDigest {
  digestSummary: string;
  tailoredJobs: TailoredJobInsight[];
  jobSnapshots?: Record<string, StoredMarketJobSnapshot>;
  modelUsed: string;
  generatedAt: number;
  windowKey: string;
  prefsSignature: string;
}

export interface ScheduleEvaluation {
  isActiveDay: boolean;
  isWindowOpen: boolean;
  windowKey: string;
  scheduleSummary: string;
  nextReviewLabel: string;
}

const WEEKDAY_NUMS = [1, 2, 3, 4, 5];
const WEEKEND_NUMS = [6, 0];
const DAILY_NUMS = [0, 1, 2, 3, 4, 5, 6];
const DAY_SHORT_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_FULL_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function createDefaultMarketPreferences(): MarketPreferences {
  return {
    enabled: false,
    targetRole: '',
    targetRoles: [],
    newGradOnly: false,
    visaSponsorship: false,
    customFocusNote: '',
    continent: '',
    country: '',
    city: '',
    locations: [],
    datePosted: '',
    reviewCadence: '',
    reviewDays: [],
    reviewTime: '',
    updatedAt: 0,
  };
}

export function getReviewDaysForCadence(cadence: ReviewCadence, customDays?: number[]): number[] {
  switch (cadence) {
    case 'weekdays':
      return [...WEEKDAY_NUMS];
    case 'weekends':
      return [...WEEKEND_NUMS];
    case 'daily':
      return [...DAILY_NUMS];
    case 'custom': {
      const valid = Array.isArray(customDays)
        ? Array.from(new Set(customDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))).sort((a, b) => a - b)
        : [];
      return valid;
    }
    default:
      return [];
  }
}

export function formatTimeDisplay(timeStr: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec((timeStr || '').trim());
  if (!match) return '08:00';
  const h = Math.min(23, Math.max(0, parseInt(match[1], 10)));
  const m = Math.min(59, Math.max(0, parseInt(match[2], 10)));
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatScheduleSummary(prefs: MarketPreferences): string {
  if (!prefs.reviewCadence || !prefs.reviewTime) {
    return 'Not scheduled';
  }
  const time = formatTimeDisplay(prefs.reviewTime);
  if (prefs.reviewCadence === 'weekdays') {
    return `Weekdays at ${time}`;
  }
  if (prefs.reviewCadence === 'weekends') {
    return `Weekends only at ${time}`;
  }
  if (prefs.reviewCadence === 'daily') {
    return `Every day at ${time}`;
  }
  const days = getReviewDaysForCadence('custom', prefs.reviewDays);
  if (days.length === 0) return `Custom at ${time}`;
  if (days.length === 7) return `Every day at ${time}`;
  if (days.length === 5 && days.every((d, i) => d === WEEKDAY_NUMS[i])) return `Weekdays at ${time}`;
  if (days.length === 2 && days.includes(0) && days.includes(6)) return `Weekends only at ${time}`;
  return `${days.map((d) => DAY_SHORT_NAMES[d]).join(', ')} at ${time}`;
}

export function getLocationSelectionKey(loc: Pick<LocationSelection, 'continent' | 'country' | 'city'>): string {
  return `${loc.continent || ''}::${loc.country || ''}::${loc.city || ''}`;
}

export function formatSingleLocation(loc: Pick<LocationSelection, 'continent' | 'country' | 'city'>): string {
  if (loc.continent === 'Remote') return 'Remote';
  if (loc.city && loc.country) return `${loc.city}, ${loc.country}`;
  if (loc.country) return loc.country;
  if (loc.continent) return loc.continent;
  return 'All Locations';
}

export function formatLocationPreference(
  prefs: Pick<MarketPreferences, 'continent' | 'country' | 'city'> & { locations?: LocationSelection[] }
): string {
  if (Array.isArray(prefs.locations) && prefs.locations.length > 0) {
    return prefs.locations.map((loc) => formatSingleLocation(loc)).join(', ');
  }
  return formatSingleLocation(prefs);
}

export function formatDatePreference(datePosted: DatePostedPreference): string {
  switch (datePosted) {
    case '24h':
      return 'Past 24 hours';
    case '7d':
      return 'Past week';
    case '15d':
      return 'Past 15 days';
    case '30d':
      return 'Past month';
    default:
      return 'Any time';
  }
}

export function evaluateReviewSchedule(prefs: MarketPreferences, now: Date = new Date()): ScheduleEvaluation {
  const activeDays = getReviewDaysForCadence(prefs.reviewCadence, prefs.reviewDays);
  const timeFormatted = formatTimeDisplay(prefs.reviewTime);
  const [targetHour, targetMinute] = timeFormatted.split(':').map((n) => parseInt(n, 10));
  const targetMinutes = targetHour * 60 + targetMinute;

  const currentDay = now.getDay();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const windowKey = `${yyyy}-${mm}-${dd}`;

  const isActiveDay = activeDays.includes(currentDay);
  const isWindowOpen = isActiveDay && currentMinutes >= targetMinutes;
  const scheduleSummary = formatScheduleSummary(prefs);

  let nextReviewLabel = activeDays.length === 0 ? 'Not scheduled' : 'Ready now';
  if (activeDays.length > 0 && !isWindowOpen) {
    if (isActiveDay && currentMinutes < targetMinutes) {
      nextReviewLabel = `Today at ${timeFormatted}`;
    } else {
      let daysAhead = 1;
      while (daysAhead <= 7) {
        const candidateDay = (currentDay + daysAhead) % 7;
        if (activeDays.includes(candidateDay)) {
          nextReviewLabel = `${daysAhead === 1 ? 'Tomorrow' : DAY_FULL_NAMES[candidateDay]} at ${timeFormatted}`;
          break;
        }
        daysAhead++;
      }
    }
  }

  return {
    isActiveDay,
    isWindowOpen,
    windowKey,
    scheduleSummary,
    nextReviewLabel,
  };
}

export function getPreferencesSignature(
  prefs: MarketPreferences,
  trackingSystem: 'industry' | 'academic',
  cvHash?: string
): string {
  const roles = Array.isArray(prefs.targetRoles) && prefs.targetRoles.length > 0
    ? [...prefs.targetRoles].sort()
    : prefs.targetRole
      ? [prefs.targetRole]
      : [];
  const locations = Array.isArray(prefs.locations) && prefs.locations.length > 0
    ? prefs.locations.map((loc) => getLocationSelectionKey(loc)).sort()
    : (prefs.continent || prefs.country || prefs.city)
      ? [getLocationSelectionKey(prefs)]
      : [];
  return JSON.stringify({
    trackingSystem,
    targetRole: prefs.targetRole,
    targetRoles: roles,
    newGradOnly: prefs.newGradOnly,
    visaSponsorship: Boolean(prefs.visaSponsorship),
    customFocusNote: (prefs.customFocusNote || '').trim(),
    continent: prefs.continent,
    country: prefs.country,
    city: prefs.city,
    locations,
    datePosted: prefs.datePosted,
    reviewCadence: prefs.reviewCadence,
    reviewDays: prefs.reviewDays,
    reviewTime: prefs.reviewTime,
    cvHash: cvHash || '',
  });
}

function getPrefsStorageKey(accountScope: string, trackingSystem: 'industry' | 'academic'): string {
  return `seekr_job_alerts_prefs_v2_${accountScope}_${trackingSystem}`;
}

function getDigestStorageKey(accountScope: string, trackingSystem: 'industry' | 'academic'): string {
  return `seekr_job_alerts_digest_v2_${accountScope}_${trackingSystem}`;
}

function getNotifiedWindowKey(accountScope: string, trackingSystem: 'industry' | 'academic'): string {
  return `seekr_job_alerts_notified_v2_${accountScope}_${trackingSystem}`;
}

export function normalizeStoredMarketPreferences(
  parsed: any,
  trackingSystem: 'industry' | 'academic'
): MarketPreferences {
  const defaults = createDefaultMarketPreferences();
  if (!parsed || typeof parsed !== 'object') return defaults;
  try {
    const legacyRole = typeof parsed?.targetRole === 'string' ? parsed.targetRole.trim() : '';
    const parsedRoles = Array.isArray(parsed?.targetRoles)
      ? Array.from(
          new Set(
            parsed.targetRoles.filter((r: unknown): r is string => typeof r === 'string' && r.trim().length > 0)
          )
        )
      : legacyRole
        ? [legacyRole]
        : [];
    const validCadence: ReviewCadence = ['weekdays', 'weekends', 'daily', 'custom'].includes(parsed?.reviewCadence)
      ? parsed.reviewCadence
      : '';
    const hasConfiguredFields =
      Boolean(validCadence) ||
      parsedRoles.length > 0 ||
      Boolean(parsed?.enabled) ||
      (Array.isArray(parsed?.locations) && parsed.locations.length > 0);
    const updatedAt =
      typeof parsed?.updatedAt === 'number' && parsed.updatedAt > 0
        ? parsed.updatedAt
        : hasConfiguredFields
          ? Date.now()
          : 0;
    if (updatedAt === 0) {
      return defaults;
    }
    const legacyLocation: LocationSelection | null =
      parsed?.continent || parsed?.country || parsed?.city
        ? {
            continent: typeof parsed?.continent === 'string' ? parsed.continent : '',
            country: typeof parsed?.country === 'string' ? parsed.country : '',
            city: typeof parsed?.city === 'string' ? parsed.city : '',
          }
        : null;
    const rawLocations: LocationSelection[] = Array.isArray(parsed?.locations)
      ? parsed.locations
          .filter(
            (loc: unknown): loc is LocationSelection =>
              Boolean(loc && typeof loc === 'object') &&
              (Boolean((loc as LocationSelection).continent) ||
                Boolean((loc as LocationSelection).country) ||
                Boolean((loc as LocationSelection).city))
          )
          .map((loc: LocationSelection) => ({
            continent: typeof loc.continent === 'string' ? loc.continent : '',
            country: typeof loc.country === 'string' ? loc.country : '',
            city: typeof loc.city === 'string' ? loc.city : '',
          }))
      : legacyLocation
        ? [legacyLocation]
        : [];
    const seenLocKeys = new Set<string>();
    const dedupedLocations = rawLocations.filter((loc) => {
      const k = getLocationSelectionKey(loc);
      if (seenLocKeys.has(k)) return false;
      seenLocKeys.add(k);
      return true;
    });
    const firstLoc = dedupedLocations[0];
    return {
      ...defaults,
      ...parsed,
      enabled: Boolean(parsed?.enabled),
      targetRole: parsedRoles[0] || '',
      targetRoles: parsedRoles,
      newGradOnly: trackingSystem === 'industry' ? Boolean(parsed?.newGradOnly) : false,
      visaSponsorship: Boolean(parsed?.visaSponsorship),
      customFocusNote: typeof parsed?.customFocusNote === 'string' ? parsed.customFocusNote : '',
      continent: firstLoc?.continent || '',
      country: firstLoc?.country || '',
      city: firstLoc?.city || '',
      locations: dedupedLocations,
      datePosted: ['24h', '7d', '15d', '30d'].includes(parsed?.datePosted) ? parsed.datePosted : '',
      reviewCadence: validCadence,
      reviewDays: getReviewDaysForCadence(validCadence, parsed?.reviewDays),
      reviewTime: parsed?.reviewTime ? formatTimeDisplay(parsed.reviewTime) : '',
      updatedAt,
    };
  } catch {
    return defaults;
  }
}

export function loadMarketPreferences(
  accountScope: string,
  trackingSystem: 'industry' | 'academic'
): MarketPreferences {
  const defaults = createDefaultMarketPreferences();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(getPrefsStorageKey(accountScope, trackingSystem));
    if (!raw) return defaults;
    return normalizeStoredMarketPreferences(JSON.parse(raw), trackingSystem);
  } catch {
    return defaults;
  }
}

export function saveMarketPreferences(
  accountScope: string,
  trackingSystem: 'industry' | 'academic',
  prefs: MarketPreferences
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getPrefsStorageKey(accountScope, trackingSystem), JSON.stringify(prefs));
  } catch {}
}

export function loadCachedDigest(
  accountScope: string,
  trackingSystem: 'industry' | 'academic'
): TailoredMarketDigest | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(getDigestStorageKey(accountScope, trackingSystem));
    if (!raw) return null;
    return JSON.parse(raw) as TailoredMarketDigest;
  } catch {
    return null;
  }
}

export function saveCachedDigest(
  accountScope: string,
  trackingSystem: 'industry' | 'academic',
  digest: TailoredMarketDigest | null
): void {
  if (typeof window === 'undefined') return;
  try {
    const key = getDigestStorageKey(accountScope, trackingSystem);
    if (!digest) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(digest));
    }
  } catch {}
}

export function hasNotifiedWindow(
  accountScope: string,
  trackingSystem: 'industry' | 'academic',
  windowSignature: string
): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(getNotifiedWindowKey(accountScope, trackingSystem)) === windowSignature;
  } catch {
    return true;
  }
}

export function markWindowNotified(
  accountScope: string,
  trackingSystem: 'industry' | 'academic',
  windowSignature: string
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getNotifiedWindowKey(accountScope, trackingSystem), windowSignature);
  } catch {}
}

export function describeTargetRolePreference(
  prefs: Pick<MarketPreferences, 'targetRole' | 'targetRoles' | 'newGradOnly'>,
  trackingSystem: 'industry' | 'academic'
): string {
  const roles =
    Array.isArray(prefs.targetRoles) && prefs.targetRoles.length > 0
      ? prefs.targetRoles
      : prefs.targetRole
        ? [prefs.targetRole]
        : [];
  const roleLabel =
    roles.length > 0
      ? roles.map((r) => getRoleLabel(r, trackingSystem)).join(', ')
      : 'All Roles';
  if (trackingSystem === 'industry' && prefs.newGradOnly) {
    return roles.length > 0 ? `${roleLabel} (New Grad)` : 'New Grad (All Roles)';
  }
  return roleLabel;
}

export function isJobAlertNotification(n: { type?: string; title?: string } | null | undefined): boolean {
  if (!n) return false;
  const titleLower = (n.title || '').toLowerCase();
  if (titleLower.includes('import successful')) return false;
  return (
    titleLower.includes('job alert') ||
    titleLower.includes('job automation') ||
    titleLower.includes('job market digest') ||
    n.type === 'job'
  );
}

export function resolveJobAlertTargetSystem(
  notification: {
    trackingSystem?: 'industry' | 'academic';
    message?: string;
  } | null | undefined,
  accountScope: string,
  currentSystem: 'industry' | 'academic'
): 'industry' | 'academic' {
  if (notification?.trackingSystem === 'academic' || notification?.trackingSystem === 'industry') {
    return notification.trackingSystem;
  }
  const msgLower = (notification?.message || '').toLowerCase();
  if (/\bacademic\b/.test(msgLower)) return 'academic';
  if (/\bindustry\b/.test(msgLower)) return 'industry';

  const currentPrefs = loadMarketPreferences(accountScope, currentSystem);
  if (currentPrefs.updatedAt === 0) {
    const otherSystem: 'industry' | 'academic' = currentSystem === 'academic' ? 'industry' : 'academic';
    const otherPrefs = loadMarketPreferences(accountScope, otherSystem);
    if (otherPrefs.updatedAt > 0) {
      return otherSystem;
    }
  }
  return currentSystem;
}

export function hydrateJobAlertFromNotification(
  notification: {
    trackingSystem?: 'industry' | 'academic';
    message?: string;
    jobAlertPrefs?: unknown;
  } | null | undefined,
  accountScope: string,
  targetSystem: 'industry' | 'academic'
): void {
  if (!notification?.jobAlertPrefs) return;
  const existing = loadMarketPreferences(accountScope, targetSystem);
  if (existing.updatedAt > 0 && existing.enabled) return;

  const normalized = normalizeStoredMarketPreferences(notification.jobAlertPrefs, targetSystem);
  if (normalized.updatedAt > 0) {
    saveMarketPreferences(accountScope, targetSystem, {
      ...normalized,
      enabled: existing.updatedAt > 0 ? existing.enabled : normalized.enabled,
    });
  }
}

