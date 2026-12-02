export interface SharedMarketRoute {
  view: 'global-market';
  system?: 'industry' | 'academic';
  q?: string;
  continent?: string;
  country?: string;
  city?: string;
  role?: string;
  date?: string;
  newGrad?: boolean;
  jobId?: string;
  jobTitle?: string;
  companyName?: string;
}

const PENDING_SHARE_STORAGE_KEY = 'seekr_pending_shared_market';

function parseParams(params: URLSearchParams): SharedMarketRoute | null {
  if (params.get('view') !== 'global-market') return null;

  const rawSystem = params.get('system');
  const system: 'industry' | 'academic' | undefined =
    rawSystem === 'academic' ? 'academic' : rawSystem === 'industry' ? 'industry' : undefined;

  return {
    view: 'global-market',
    ...(system ? { system } : {}),
    ...(params.get('q') ? { q: params.get('q')! } : {}),
    ...(params.get('continent') ? { continent: params.get('continent')! } : {}),
    ...(params.get('country') ? { country: params.get('country')! } : {}),
    ...(params.get('city') ? { city: params.get('city')! } : {}),
    ...(params.get('role') ? { role: params.get('role')! } : {}),
    ...(params.get('date') ? { date: params.get('date')! } : {}),
    ...(params.get('newGrad') === '1' ? { newGrad: true } : {}),
    ...(params.get('job') ? { jobId: params.get('job')! } : {}),
    ...(params.get('jobTitle') ? { jobTitle: params.get('jobTitle')! } : {}),
    ...(params.get('company') ? { companyName: params.get('company')! } : {}),
  };
}

export function persistPendingSharedMarket(search?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const rawSearch = search ?? window.location.search;
    if (!rawSearch) return;
    const params = new URLSearchParams(rawSearch);
    const parsed = parseParams(params);
    if (parsed) {
      sessionStorage.setItem(PENDING_SHARE_STORAGE_KEY, JSON.stringify(parsed));
    }
  } catch {
    // ignore storage errors
  }
}

export function parseSharedMarketFromUrl(search?: string): SharedMarketRoute | null {
  if (typeof window === 'undefined') return null;
  try {
    const rawSearch = search ?? window.location.search;
    if (rawSearch) {
      const fromUrl = parseParams(new URLSearchParams(rawSearch));
      if (fromUrl) {
        sessionStorage.setItem(PENDING_SHARE_STORAGE_KEY, JSON.stringify(fromUrl));
        return fromUrl;
      }
    }
    const rawStored = sessionStorage.getItem(PENDING_SHARE_STORAGE_KEY);
    if (rawStored) {
      const parsed = JSON.parse(rawStored) as SharedMarketRoute;
      if (parsed && parsed.view === 'global-market') {
        return parsed;
      }
    }
  } catch {
    // ignore parse errors
  }
  return null;
}

export function clearPendingSharedMarket(cleanUrl = true): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(PENDING_SHARE_STORAGE_KEY);
    if (cleanUrl && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'global-market') {
        const cleanKeys = [
          'view',
          'system',
          'q',
          'continent',
          'country',
          'city',
          'role',
          'date',
          'newGrad',
          'job',
          'jobTitle',
          'company',
        ];
        cleanKeys.forEach((k) => params.delete(k));
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    }
  } catch {
    // ignore history/storage errors
  }
}

export function buildSharedMarketUrl(options: {
  system: 'industry' | 'academic';
  q?: string;
  continent?: string;
  country?: string;
  city?: string;
  role?: string;
  date?: string;
  newGrad?: boolean;
  jobId?: string | number;
  jobTitle?: string;
  companyName?: string;
}): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://seekr.app';

  const params = new URLSearchParams();
  params.set('view', 'global-market');
  params.set('system', options.system);

  if (options.jobId !== undefined && options.jobId !== null && String(options.jobId).trim()) {
    params.set('job', String(options.jobId).trim());
  }
  if (options.jobTitle?.trim()) {
    params.set('jobTitle', options.jobTitle.trim().slice(0, 120));
  }
  if (options.companyName?.trim()) {
    params.set('company', options.companyName.trim().slice(0, 100));
  }
  if (options.q?.trim()) {
    params.set('q', options.q.trim());
  }
  if (options.continent?.trim()) {
    params.set('continent', options.continent.trim());
  }
  if (options.country?.trim()) {
    params.set('country', options.country.trim());
  }
  if (options.city?.trim()) {
    params.set('city', options.city.trim());
  }
  if (options.role?.trim()) {
    params.set('role', options.role.trim());
  }
  if (options.date?.trim()) {
    params.set('date', options.date.trim());
  }
  if (options.newGrad) {
    params.set('newGrad', '1');
  }

  return `${origin}/?${params.toString()}`;
}

export function buildJobShareBrief(options: {
  jobTitle: string;
  companyName: string;
  location?: string;
  url: string;
}): string {
  const locPart = options.location?.trim() ? ` in ${options.location.trim()}` : '';
  return `Hi! I found this ${options.jobTitle} position at ${options.companyName}${locPart} on Seekr. Click the link below to view more details and check how well your profile matches:\n${options.url}`;
}

export function buildMarketResultsShareBrief(options: {
  resultCount: number;
  system: 'industry' | 'academic';
  roleLabel?: string;
  q?: string;
  locationLabel?: string;
  url: string;
}): string {
  const domainWord = options.system === 'academic' ? 'academic' : 'tech';
  const rolePart =
    options.roleLabel && options.roleLabel !== 'All Roles'
      ? ` ${options.roleLabel}`
      : ` ${domainWord}`;
  const locPart = options.locationLabel ? ` in ${options.locationLabel}` : '';
  const queryPart = options.q?.trim() ? ` matching "${options.q.trim()}"` : '';
  const noun = options.resultCount === 1 ? 'opportunity' : 'opportunities';

  return `Hi! I found ${options.resultCount}${rolePart} ${noun}${locPart}${queryPart} on Seekr. Click the link below to view more details and explore the listings:\n${options.url}`;
}
