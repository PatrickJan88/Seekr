import type { JobApplication } from '../types';

const LEGAL_COMPANY_SUFFIXES = new Set([
  'inc',
  'incorporated',
  'llc',
  'ltd',
  'limited',
  'corp',
  'corporation',
  'co',
  'company',
  'gmbh',
  'ab',
  'ag',
  'sa',
  'sas',
  'bv',
  'nv',
  'plc',
  'oy',
  'as',
  'aps',
  'srl',
  'spa',
  'pty',
]);

const TRACKING_QUERY_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
  'referer',
  'source',
  'src',
  'gh_src',
  'lever-source',
  'lever-origin',
  'ashby_jid',
];

export function normalizeMatchText(value?: string | null): string {
  if (!value) return '';
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function normalizeCompanyForMatch(value?: string | null): string {
  const base = normalizeMatchText(value);
  if (!base) return '';
  const tokens = base.split(' ').filter(Boolean);
  while (tokens.length > 1 && LEGAL_COMPANY_SUFFIXES.has(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  return tokens.join(' ');
}

export function normalizeUrlForMatch(value?: string | null): string {
  if (!value) return '';
  const raw = String(value).trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`);
    parsed.hash = '';
    for (const key of TRACKING_QUERY_PARAMS) {
      parsed.searchParams.delete(key);
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (!cleanPath || cleanPath === '/') return '';
    const sortedParams = Array.from(parsed.searchParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('&');
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    return `${host}${cleanPath.toLowerCase()}${sortedParams ? `?${sortedParams}` : ''}`;
  } catch {
    return '';
  }
}

export function extractJobLinkFromNotes(notes?: string | null): string {
  if (!notes) return '';
  const match = String(notes).match(/Job Link:\s*(https?:\/\/\S+)/i);
  return match ? match[1].trim() : '';
}

export function getApplicationRoleKey(company?: string | null, position?: string | null): string {
  const normCompany = normalizeCompanyForMatch(company);
  const normPosition = normalizeMatchText(position);
  if (!normCompany || !normPosition) return '';
  return `${normCompany}::${normPosition}`;
}

export interface ApplicationMatchCandidate {
  company?: string | null;
  position?: string | null;
  url?: string | null;
}

export function findMatchingApplication(
  applications: JobApplication[],
  candidate: ApplicationMatchCandidate
): JobApplication | null {
  if (!Array.isArray(applications) || applications.length === 0) return null;

  const candidateRoleKey = getApplicationRoleKey(candidate.company, candidate.position);
  const candidateUrl = normalizeUrlForMatch(candidate.url);

  if (!candidateRoleKey && !candidateUrl) return null;

  for (const app of applications) {
    if (!app) continue;

    if (candidateRoleKey) {
      const appRoleKey = getApplicationRoleKey(app.company, app.position);
      if (appRoleKey && appRoleKey === candidateRoleKey) {
        return app;
      }
    }

    if (candidateUrl) {
      const urlsToCheck: Array<string | undefined> = [
        app.linkUrl,
        extractJobLinkFromNotes(app.notes),
        ...(Array.isArray(app.links) ? app.links.map((l) => l?.url) : []),
      ];
      for (const u of urlsToCheck) {
        const normUrl = normalizeUrlForMatch(u);
        if (normUrl && normUrl === candidateUrl) {
          return app;
        }
      }
    }
  }

  return null;
}
