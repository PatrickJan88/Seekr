/**
 * Haystack Public MCP Integration
 * Connects to https://haystackapp.io/mcp via Streamable HTTP JSON-RPC 2.0
 * Provides search_jobs ingestion, bounded-concurrency get_job hydration with TTL cache,
 * and employer_facts responsiveness enrichment.
 */

import {
  AggregatedJob,
  normalizeIndustryCategory,
  parseDateSafe,
  runWithConcurrency,
} from './jobAggregator';

const HAYSTACK_MCP_ENDPOINT = 'https://haystackapp.io/mcp';
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_JOB_CACHE_SIZE = 450;
const MAX_FEED_ITEMS = 65;
const MAX_COLD_HYDRATIONS_PER_RUN = 65;

export interface HaystackEmployerFacts {
  name?: string;
  industry?: string;
  live_jobs?: number;
  page?: string;
  replied_share?: string;
  median_time_to_first_reply?: string;
  median_form_fields?: number;
  common_questions?: string[];
}

export interface HaystackSearchJob {
  id: string;
  title: string;
  company: string;
  location?: string | null;
  work_mode?: string | null;
  pay?: string | null;
  posted?: string | null;
  no_experience_needed?: boolean;
  no_degree_needed?: boolean;
  visa_sponsorship?: boolean;
  url?: string;
  auto_apply?: boolean;
  auto_apply_url?: string | null;
}

export interface HaystackJobDetail extends HaystackSearchJob {
  active?: boolean;
  job_type?: string | null;
  seniority?: string | null;
  skills?: string[];
  description?: string | null;
  employer_facts?: HaystackEmployerFacts | null;
}

export interface HaystackNormalizedJob extends AggregatedJob {
  employer_reply_rate?: string;
  employer_reply_speed?: string;
  auto_apply?: boolean;
  auto_apply_url?: string;
  source?: string;
}

interface CachedJobDetailEntry {
  fetchedAt: number;
  detail: HaystackJobDetail;
}

const jobDetailCache = new Map<string, CachedJobDetailEntry>();
const employerFactsByCompany = new Map<string, { fetchedAt: number; facts: HaystackEmployerFacts }>();
let employerDirectoryLastFetch = 0;
let rpcRequestCounter = 1;

const KNOWN_COMPANY_DOMAINS: Record<string, string> = {
  stripe: 'stripe.com',
  figma: 'figma.com',
  airbnb: 'airbnb.com',
  cloudflare: 'cloudflare.com',
  anthropic: 'anthropic.com',
  databricks: 'databricks.com',
  pinterest: 'pinterest.com',
  discord: 'discord.com',
  gitlab: 'gitlab.com',
  coinbase: 'coinbase.com',
  mongodb: 'mongodb.com',
  elastic: 'elastic.co',
  reddit: 'reddit.com',
  datadog: 'datadoghq.com',
  'scale ai': 'scale.com',
  openai: 'openai.com',
  linear: 'linear.app',
  notion: 'notion.so',
  'perplexity ai': 'perplexity.ai',
  ramp: 'ramp.com',
  posthog: 'posthog.com',
  spotify: 'spotify.com',
  'palantir technologies': 'palantir.com',
  palantir: 'palantir.com',
  amplemarket: 'amplemarket.com',
  deel: 'deel.com',
  wise: 'wise.com',
  klarna: 'klarna.com',
  revolut: 'revolut.com',
  monzo: 'monzo.com',
  vercel: 'vercel.com',
  supabase: 'supabase.com',
  grafana: 'grafana.com',
  'grafana labs': 'grafana.com',
  canonical: 'canonical.com',
  huggingface: 'huggingface.co',
  'hugging face': 'huggingface.co',
  mistral: 'mistral.ai',
  'mistral ai': 'mistral.ai',
  shopify: 'shopify.com',
  atlassian: 'atlassian.com',
  brex: 'brex.com',
  plaid: 'plaid.com',
  rippling: 'rippling.com',
  gusto: 'gusto.com',
};

function normalizeCompanyKey(name?: string | null): string {
  return (name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function resolveCompanyLogo(companyName?: string | null): string {
  const key = normalizeCompanyKey(companyName);
  if (!key) return '';
  const domain = KNOWN_COMPANY_DOMAINS[key];
  if (!domain) return '';
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
}

function isValidHttpUrl(rawUrl?: string | null): rawUrl is string {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeJobType(rawJobType?: string | null): string {
  const lower = (rawJobType || '').toLowerCase();
  if (lower.includes('part')) return 'part_time';
  if (lower.includes('contract') || lower.includes('freelance')) return 'contract';
  if (lower.includes('intern')) return 'internship';
  return 'full_time';
}

function parseMcpResponseBody(rawText: string, contentType: string): any {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  if (contentType.includes('text/event-stream') || trimmed.startsWith('event:') || trimmed.startsWith('data:')) {
    const lines = trimmed.split(/\r?\n/);
    let lastJson: any = null;
    for (const line of lines) {
      if (line.startsWith('data:')) {
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          lastJson = JSON.parse(payload);
        } catch {
          // Ignore malformed SSE chunk
        }
      }
    }
    if (lastJson) return lastJson;
  }

  return JSON.parse(trimmed);
}

async function callHaystackMcpTool<T = any>(
  toolName: 'search_jobs' | 'get_job' | 'employer_facts',
  args: Record<string, any>,
  timeoutMs = 10000
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(HAYSTACK_MCP_ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'User-Agent': 'SeekrJobMarket/1.0',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: rpcRequestCounter++,
        method: 'tools/call',
        params: {
          name: toolName,
          arguments: args,
        },
      }),
    });

    if (!response.ok) return null;
    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();
    const rpcPayload = parseMcpResponseBody(text, contentType);
    if (!rpcPayload || rpcPayload.error) return null;

    const result = rpcPayload.result;
    if (!result || result.isError) return null;
    if (result.structuredContent) {
      return result.structuredContent as T;
    }

    const firstText = Array.isArray(result.content)
      ? result.content.find((c: any) => c?.type === 'text' && typeof c.text === 'string')?.text
      : undefined;
    if (firstText) {
      try {
        return JSON.parse(firstText) as T;
      } catch {
        return null;
      }
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function pruneJobCacheIfNeeded() {
  if (jobDetailCache.size <= MAX_JOB_CACHE_SIZE) return;
  const entries = Array.from(jobDetailCache.entries()).sort((a, b) => a[1].fetchedAt - b[1].fetchedAt);
  const removeCount = jobDetailCache.size - MAX_JOB_CACHE_SIZE;
  for (let i = 0; i < removeCount; i++) {
    jobDetailCache.delete(entries[i][0]);
  }
}

function cacheEmployerFacts(companyName?: string | null, facts?: HaystackEmployerFacts | null) {
  const key = normalizeCompanyKey(companyName || facts?.name);
  if (!key || !facts) return;
  if (!facts.replied_share && !facts.median_time_to_first_reply) return;
  employerFactsByCompany.set(key, {
    fetchedAt: Date.now(),
    facts,
  });
}

async function refreshEmployerFactsDirectory(): Promise<void> {
  const now = Date.now();
  if (employerDirectoryLastFetch > 0 && now - employerDirectoryLastFetch < CACHE_TTL_MS && employerFactsByCompany.size > 0) {
    return;
  }

  const res = await callHaystackMcpTool<{ employers?: HaystackEmployerFacts[] }>('employer_facts', {}, 10000);
  const employers = Array.isArray(res?.employers) ? res.employers : [];
  if (employers.length > 0) {
    employerDirectoryLastFetch = now;
    for (const emp of employers) {
      cacheEmployerFacts(emp.name, emp);
    }
  }
}

export async function fetchHaystackJobDetail(jobId: string): Promise<HaystackJobDetail | null> {
  const cleanId = jobId.replace(/^haystack-/, '').trim();
  if (!cleanId) return null;

  const now = Date.now();
  const cached = jobDetailCache.get(cleanId);
  if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.detail;
  }

  const res = await callHaystackMcpTool<{ job?: HaystackJobDetail }>('get_job', { job_id: cleanId }, 8000);
  const detail = res?.job;
  if (!detail || !detail.id) return null;

  jobDetailCache.set(cleanId, { fetchedAt: now, detail });
  pruneJobCacheIfNeeded();
  if (detail.employer_facts) {
    cacheEmployerFacts(detail.company, detail.employer_facts);
  }
  return detail;
}

function buildHaystackDescription(summary: HaystackSearchJob, detail?: HaystackJobDetail | null): string {
  if (detail?.description && detail.description.trim().length > 0) {
    return detail.description.trim();
  }
  const parts = [
    `${summary.title} at ${summary.company}.`,
    summary.location ? `Location: ${summary.location}.` : '',
    summary.work_mode ? `Work Mode: ${summary.work_mode}.` : '',
    detail?.skills && detail.skills.length > 0 ? `Skills: ${detail.skills.join(', ')}.` : '',
    summary.visa_sponsorship ? 'Visa sponsorship available.' : '',
  ].filter(Boolean);
  return parts.join(' ');
}

function normalizeHaystackJob(
  summary: HaystackSearchJob,
  detail?: HaystackJobDetail | null
): HaystackNormalizedJob | null {
  const activeFlag = detail?.active;
  if (activeFlag === false) return null;

  const title = (detail?.title || summary.title || '').trim();
  const company = (detail?.company || summary.company || '').trim();
  if (!title || !company || !summary.id) return null;

  const canonicalUrl = isValidHttpUrl(detail?.url)
    ? detail!.url!
    : isValidHttpUrl(summary.url)
    ? summary.url!
    : `https://haystackapp.io/jobs/${summary.id}`;

  const workMode = (detail?.work_mode || summary.work_mode || '').trim().toLowerCase();
  const rawLocation = (detail?.location || summary.location || '').trim();
  let formattedLocation = rawLocation || (workMode === 'remote' ? 'Remote' : 'Worldwide');
  if (workMode === 'remote' && !formattedLocation.toLowerCase().includes('remote')) {
    formattedLocation = rawLocation ? `${rawLocation} (Remote)` : 'Remote';
  }

  const skills = Array.isArray(detail?.skills) ? detail!.skills! : [];
  const tagsSet = new Set<string>(['haystack']);
  if (workMode) tagsSet.add(workMode);
  if (detail?.no_experience_needed || summary.no_experience_needed) {
    tagsSet.add('new-grad');
    tagsSet.add('early-career');
  }
  const seniorityLower = (detail?.seniority || '').toLowerCase();
  if (seniorityLower.includes('entry') || seniorityLower.includes('intern') || seniorityLower.includes('junior')) {
    tagsSet.add('new-grad');
    tagsSet.add('early-career');
  }
  if (detail?.visa_sponsorship || summary.visa_sponsorship) {
    tagsSet.add('offers sponsorship');
  }
  for (const skill of skills.slice(0, 6)) {
    const cleanSkill = skill.trim().toLowerCase();
    if (cleanSkill) tagsSet.add(cleanSkill);
  }

  const cachedEmployerFacts = employerFactsByCompany.get(normalizeCompanyKey(company))?.facts;
  const employerFacts = detail?.employer_facts || cachedEmployerFacts || null;
  const replyRate = employerFacts?.replied_share?.trim() || undefined;
  const replySpeed = employerFacts?.median_time_to_first_reply?.trim() || undefined;

  const autoApplyUrlRaw = detail?.auto_apply_url || summary.auto_apply_url;
  const hasAutoApply = Boolean((detail?.auto_apply ?? summary.auto_apply) && isValidHttpUrl(autoApplyUrlRaw));

  return {
    id: `haystack-${summary.id}`,
    url: canonicalUrl,
    title,
    company_name: company,
    company_logo: resolveCompanyLogo(company),
    category: normalizeIndustryCategory(title, workMode),
    tags: Array.from(tagsSet),
    job_type: normalizeJobType(detail?.job_type),
    publication_date: parseDateSafe(detail?.posted || summary.posted),
    candidate_required_location: formattedLocation,
    salary: (detail?.pay || summary.pay || '').trim(),
    description: buildHaystackDescription(summary, detail),
    source: 'haystack',
    ...(replyRate ? { employer_reply_rate: replyRate } : {}),
    ...(replySpeed ? { employer_reply_speed: replySpeed } : {}),
    ...(hasAutoApply && isValidHttpUrl(autoApplyUrlRaw)
      ? { auto_apply: true, auto_apply_url: autoApplyUrlRaw }
      : {}),
  };
}

export async function fetchHaystackJobs(): Promise<HaystackNormalizedJob[]> {
  const searchSlices: Array<Record<string, any>> = [
    { query: 'software engineer', posted_within_days: 14, limit: 20 },
    { query: 'machine learning OR ai engineer OR data scientist', posted_within_days: 21, limit: 20 },
    { query: 'product manager OR product designer OR ux', posted_within_days: 21, limit: 20 },
    { remote: true, posted_within_days: 14, limit: 20 },
    { country: 'United Kingdom', posted_within_days: 21, limit: 15 },
    { country: 'Germany', posted_within_days: 21, limit: 15 },
    { country: 'Sweden', posted_within_days: 30, limit: 15 },
    { auto_apply_only: true, posted_within_days: 7, limit: 20 },
  ];

  // Fetch employer responsiveness directory + search slices in parallel
  const [, sliceResults] = await Promise.all([
    refreshEmployerFactsDirectory().catch(() => {}),
    runWithConcurrency(
      searchSlices.map((args) => () =>
        callHaystackMcpTool<{ jobs?: HaystackSearchJob[] }>('search_jobs', args, 10000)
      ),
      4
    ),
  ]);

  const byId = new Map<string, HaystackSearchJob>();
  for (const res of sliceResults) {
    if (res.status !== 'fulfilled' || !res.value?.jobs) continue;
    for (const job of res.value.jobs) {
      if (!job?.id || !job.title || !job.company) continue;
      if (!byId.has(job.id)) {
        byId.set(job.id, job);
      }
    }
  }

  if (byId.size === 0) return [];

  // Prioritize newest postings, Auto Apply jobs, and employers with known responsiveness
  const candidates = Array.from(byId.values())
    .sort((a, b) => {
      const aKnownEmp = employerFactsByCompany.has(normalizeCompanyKey(a.company)) ? 1 : 0;
      const bKnownEmp = employerFactsByCompany.has(normalizeCompanyKey(b.company)) ? 1 : 0;
      if (aKnownEmp !== bKnownEmp) return bKnownEmp - aKnownEmp;

      const dateA = a.posted ? new Date(a.posted).getTime() || 0 : 0;
      const dateB = b.posted ? new Date(b.posted).getTime() || 0 : 0;
      if (dateA !== dateB) return dateB - dateA;

      return Number(Boolean(b.auto_apply)) - Number(Boolean(a.auto_apply));
    })
    .slice(0, MAX_FEED_ITEMS);

  // Hydrate full job details via get_job with TTL cache and bounded concurrency
  const now = Date.now();
  const detailById = new Map<string, HaystackJobDetail>();
  const uncachedIds: string[] = [];

  for (const item of candidates) {
    const cached = jobDetailCache.get(item.id);
    if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
      detailById.set(item.id, cached.detail);
    } else {
      uncachedIds.push(item.id);
    }
  }

  const idsToFetch = uncachedIds.slice(0, MAX_COLD_HYDRATIONS_PER_RUN);
  if (idsToFetch.length > 0) {
    await runWithConcurrency(
      idsToFetch.map((id) => async () => {
        const detail = await fetchHaystackJobDetail(id);
        if (detail) {
          detailById.set(id, detail);
        }
      }),
      6
    );
  }

  const normalized: HaystackNormalizedJob[] = [];
  for (const summary of candidates) {
    const detail = detailById.get(summary.id) || null;
    const item = normalizeHaystackJob(summary, detail);
    if (item) {
      normalized.push(item);
    }
  }

  return normalized;
}

export function getHaystackEmployerFacts(companyName?: string | null): HaystackEmployerFacts | null {
  if (!companyName || typeof companyName !== 'string') return null;
  const key = normalizeCompanyKey(companyName);
  if (!key) return null;
  const entry = employerFactsByCompany.get(key);
  return entry?.facts || null;
}
