import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, ExternalLink, MapPin, Briefcase, Clock, Sparkles, X, Share2, Check, Copy, Link2, MoreVertical, Zap, FileText, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import locationsData from '../data/locations.json';
import { UserResume, PreparedApplicationKit, predictWorkType } from '../types';
import { getUserResume, getStoredLocalResume, saveUserResume, RESUME_UPDATED_EVENT } from '../db/resumes';
import {
  buildApplicationKitId,
  computeCvFingerprint,
  loadApplicationKits,
  saveApplicationKit,
  patchApplicationKit,
  readLocalApplicationKits,
  clearAllApplicationKits,
} from '../db/applicationKits';
import { auth } from '../lib/firebase';
import { getAccountScopeId } from '../lib/accountStorage';
import { extractTextFromPDF, fileToBase64 } from '../lib/pdf';
import { extractCVProfile, scoreJobMatch, CVProfile, JobMatchScore } from '../lib/cvJobMatcher';
import { matchEvaluatorRole } from '../lib/evaluatorRoleMatcher';
import { addNotification } from '../lib/notifications';
import {
  MarketPreferences,
  LocationSelection,
  TailoredMarketDigest,
  loadMarketPreferences,
  saveMarketPreferences,
  evaluateReviewSchedule,
  getPreferencesSignature,
  loadCachedDigest,
  saveCachedDigest,
  hasNotifiedWindow,
  markWindowNotified,
  describeTargetRolePreference,
  formatLocationPreference,
  formatDatePreference,
} from '../lib/marketPreferences';
import { MarketPreferencesModal, MarketPreferenceStep } from './MarketPreferencesModal';
import { ApplyKitDrawer, ApplyKitJobContext } from './ApplyKitDrawer';
import {
  DEMO_APPLICATION_KITS,
  DEMO_CV_FINGERPRINT,
  DEMO_FOR_YOU_DIGEST,
  DEMO_MARKET_PREFERENCES,
  DEMO_PRODUCT_DESIGNER_RESUME,
} from '../data/demoForYouData';
import { CompanyLogo } from './ui/CompanyLogo';
import { SlidingTabs } from './ui/sliding-tabs';
import { CollapsibleTabsHeader } from './ui/collapsible-tabs-header';
import {
  SharedMarketRoute,
  buildSharedMarketUrl,
  buildJobShareBrief,
  buildMarketResultsShareBrief,
} from '../lib/marketShare';

const getContinent = (countryName: string) => {
    if (!countryName) return 'Other';
    const cLower = countryName.toLowerCase();
    
    const europe = ['united kingdom', 'germany', 'france', 'spain', 'italy', 'netherlands', 'sweden', 'norway', 'denmark', 'finland', 'ireland', 'switzerland', 'belgium', 'austria', 'poland', 'portugal', 'greece', 'czech republic', 'czechia', 'romania', 'hungary', 'ukraine', 'russia', 'bulgaria', 'serbia', 'slovakia', 'croatia', 'lithuania', 'slovenia', 'latvia', 'estonia', 'cyprus', 'luxembourg', 'malta', 'iceland', 'andorra', 'monaco', 'liechtenstein', 'san marino', 'albania', 'belarus', 'bosnia and herzegovina', 'kosovo', 'moldova', 'montenegro', 'north macedonia', 'macedonia', 'vatican city'];
    const americas = ['united states', 'canada', 'brazil', 'mexico', 'argentina', 'colombia', 'chile', 'peru', 'cuba', 'venezuela', 'ecuador', 'guatemala', 'bolivia', 'haiti', 'dominican republic', 'honduras', 'paraguay', 'nicaragua', 'el salvador', 'costa rica', 'panama', 'uruguay', 'jamaica', 'trinidad and tobago', 'bahamas', 'belize', 'barbados', 'saint lucia', 'grenada', 'saint vincent and the grenadines', 'antigua and barbuda', 'dominica', 'saint kitts and nevis'];
    const asia = ['china', 'india', 'japan', 'south korea', 'indonesia', 'pakistan', 'bangladesh', 'philippines', 'vietnam', 'turkey', 'iran', 'thailand', 'myanmar', 'iraq', 'afghanistan', 'saudi arabia', 'uzbekistan', 'malaysia', 'yemen', 'nepal', 'north korea', 'sri lanka', 'kazakhstan', 'syria', 'cambodia', 'jordan', 'azerbaijan', 'united arab emirates', 'tajikistan', 'israel', 'laos', 'lebanon', 'kyrgyzstan', 'turkmenistan', 'singapore', 'oman', 'state of palestine', 'kuwait', 'georgia', 'mongolia', 'armenia', 'qatar', 'bahrain', 'timor-leste', 'cyprus', 'bhutan', 'maldives', 'brunei', 'taiwan', 'hong kong', 'macau'];
    const oceania = ['australia', 'papua new guinea', 'new zealand', 'fiji', 'solomon islands', 'micronesia', 'vanuatu', 'samoa', 'kiribati', 'tonga', 'marshall islands', 'palau', 'tuvalu', 'nauru'];
    const africa = ['nigeria', 'ethiopia', 'egypt', 'democratic republic of the congo', 'tanzania', 'south africa', 'kenya', 'uganda', 'algeria', 'sudan', 'morocco', 'angola', 'mozambique', 'ghana', 'madagascar', 'cameroon', 'cote d\'ivoire', 'niger', 'burkina faso', 'mali', 'malawi', 'zambia', 'senegal', 'chad', 'somalia', 'zimbabwe', 'guinea', 'rwanda', 'benin', 'burundi', 'tunisia', 'south sudan', 'togo', 'sierra leone', 'libya', 'congo', 'liberia', 'central african republic', 'mauritania', 'eritrea', 'namibia', 'gambia', 'botswana', 'gabon', 'lesotho', 'guinea-bissau', 'equatorial guinea', 'mauritius', 'eswatini', 'djibouti', 'comoros', 'cabo verde', 'sao tome and principe', 'seychelles'];

    if (europe.includes(cLower) || ['europe', 'emea', 'eu', 'dach'].includes(cLower)) return 'Europe';
    if (asia.includes(cLower) || ['asia', 'apac'].includes(cLower)) return 'Asia';
    if (americas.includes(cLower) || ['americas', 'north america', 'south america', 'latam', 'na', 'usa'].includes(cLower)) return 'Americas';
    if (africa.includes(cLower) || ['africa'].includes(cLower)) return 'Africa';
    if (oceania.includes(cLower) || ['oceania', 'australasia'].includes(cLower)) return 'Oceania';
    if (cLower.includes('remote') || cLower.includes('global')) return 'Remote / Global';

    return 'Other';
};


import { NestedLocationMenu } from './NestedLocationMenu';
import { NestedRoleMenu } from './NestedRoleMenu';
import { DateFilterMenu } from './DateFilterMenu';
import { NoDataState } from './NoDataState';
import { ExpandableSearchInput } from './ui/ExpandableSearchInput';
import { 
  ROLE_CATEGORIES_ACADEMIC, 
  ROLE_CATEGORIES_INDUSTRY, 
  getRoleCategories,
  getRoleLabel,
  matchJobRole 
} from '../data/roles';

interface MarketJob {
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
  parsed_location?: { continent: string, country: string, city: string };
  salary: string;
  description: string;
  employer_reply_rate?: string;
  employer_reply_speed?: string;
  auto_apply?: boolean;
  auto_apply_url?: string;
  source?: string;
}

function formatReplySpeed(speed?: string): string {
  if (!speed) return '';
  const trimmed = speed.trim();
  const daysMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*days?$/i);
  if (daysMatch) return `${daysMatch[1]}d`;
  const hoursMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)$/i);
  if (hoursMatch) return `${hoursMatch[1]}h`;
  return trimmed;
}

interface GlobalMarketProps {
  trackingSystem?: 'industry' | 'academic';
  selectedRole?: string;
  isDemo: boolean;
  onAddToWishlist?: (app: any) => void;
  onSendToEvaluator?: (payload: {
    jobDescription: string;
    targetRole: string;
    jobTitle: string;
    companyName: string;
    jobUrl?: string;
  }) => void;
  initialSharedTarget?: SharedMarketRoute | null;
  onClearSharedTarget?: () => void;
  requestedTab?: { tab: 'market' | 'for-you'; seq: number } | null;
}

function JobCardNameWithTooltip({
  title,
  companyName,
  href,
  onClick,
  locationText,
}: {
  title: string;
  companyName: string;
  href: string;
  onClick?: () => void;
  locationText?: string;
}) {
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const [tooltipPos, setTooltipPos] = useState<{
    left: number;
    top?: number;
    bottom?: number;
    placeBelow: boolean;
    arrowOffsetLeft: number;
  } | null>(null);

  const showTooltip = () => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const maxTooltipWidth = 320;
    const padding = 12;
    const clampedLeft = Math.max(
      padding,
      Math.min(rect.left, window.innerWidth - maxTooltipWidth - padding)
    );
    const placeBelow = rect.top < 120;
    const arrowOffsetLeft = Math.max(
      14,
      Math.min(rect.left + Math.min(rect.width, 120) / 2 - clampedLeft, maxTooltipWidth - 20)
    );
    setTooltipPos({
      left: clampedLeft,
      ...(placeBelow
        ? { top: rect.bottom + 8 }
        : { bottom: window.innerHeight - rect.top + 8 }),
      placeBelow,
      arrowOffsetLeft,
    });
  };

  const hideTooltip = () => setTooltipPos(null);

  useEffect(() => {
    if (!tooltipPos) return;
    const handleScrollOrResize = () => setTooltipPos(null);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [tooltipPos]);

  return (
    <div className="min-w-0 flex-1 relative z-20">
      <a
        ref={triggerRef}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        className="group/joblink inline-block max-w-full min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0068f9] rounded-md"
      >
        <h3 className="font-bold text-[#121722] text-[15px] truncate group-hover/joblink:text-[#0068f9] group-hover/joblink:underline underline-offset-2 transition-colors">
          {title}
        </h3>
        <p className="text-sm text-[#777c86] font-medium truncate group-hover/joblink:text-[#0068f9] group-hover/joblink:underline underline-offset-2 transition-colors">
          {companyName}
        </p>
      </a>

      {tooltipPos && typeof document !== 'undefined' && createPortal(
        <div
          role="tooltip"
          style={{
            left: `${tooltipPos.left}px`,
            ...(tooltipPos.placeBelow
              ? { top: `${tooltipPos.top}px` }
              : { bottom: `${tooltipPos.bottom}px` }),
          }}
          className="fixed z-[150] max-w-[320px] w-max pointer-events-none px-3 py-2 bg-[#121722] text-white rounded-lg shadow-xl border border-zinc-700/50 animate-in fade-in duration-100"
        >
          <p className="text-xs font-semibold leading-snug text-white break-words">
            {title}
          </p>
          <p className="text-[11px] font-medium text-zinc-300 leading-snug mt-0.5 break-words">
            {companyName}
            {locationText ? ` · ${locationText}` : ''}
          </p>
          <div
            style={{ left: `${tooltipPos.arrowOffsetLeft}px` }}
            className={
              tooltipPos.placeBelow
                ? 'absolute bottom-full -mb-[1px] border-4 border-transparent border-b-[#121722]'
                : 'absolute top-full -mt-[1px] border-4 border-transparent border-t-[#121722]'
            }
          />
        </div>,
        document.body
      )}
    </div>
  );
}


export function GlobalMarket({
  isDemo,
  onAddToWishlist,
  onSendToEvaluator,
  trackingSystem = 'industry',
  selectedRole = '',
  initialSharedTarget = null,
  onClearSharedTarget,
  requestedTab = null,
}: GlobalMarketProps) {
  const [jobs, setJobs] = useState<MarketJob[]>([]);
  const [academicJobs, setAcademicJobs] = useState<MarketJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState(() => initialSharedTarget?.q || '');
  const [continentFilter, setContinentFilter] = useState(() => initialSharedTarget?.continent || '');
  const [countryFilter, setCountryFilter] = useState(() => initialSharedTarget?.country || '');
  const [cityFilter, setCityFilter] = useState(() => initialSharedTarget?.city || '');
  const [typeFilter, setTypeFilter] = useState(() =>
    initialSharedTarget ? (initialSharedTarget.role || '') : (selectedRole || '')
  );
  const [dateFilter, setDateFilter] = useState(() => initialSharedTarget?.date || '');
  const [newGradFilter, setNewGradFilter] = useState(() => Boolean(initialSharedTarget?.newGrad));
  const [showSearchHistory, setShowSearchHistory] = useState(false);
  const [shareModal, setShareModal] = useState<{
    mode: 'job' | 'results';
    title: string;
    url: string;
    message: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<'all' | 'link' | null>(null);
  const [openCardMenuId, setOpenCardMenuId] = useState<string | number | null>(null);
  const shareBackdropMouseDownRef = useRef(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const jobsScrollRef = useRef<HTMLDivElement>(null);
  const [isScrolledFromTop, setIsScrolledFromTop] = useState(false);
  const prevRoleSyncRef = useRef<{ selectedRole: string; trackingSystem: string }>({
    selectedRole,
    trackingSystem,
  });

  const accountScope = getAccountScopeId(auth.currentUser, isDemo);
  const searchHistoryStorageKey = `seekr_academic_market_search_history_${accountScope}`;

  const [marketPrefs, setMarketPrefs] = useState<MarketPreferences>(() =>
    isDemo ? DEMO_MARKET_PREFERENCES : loadMarketPreferences(accountScope, trackingSystem)
  );
  const [showMarketSettings, setShowMarketSettings] = useState(false);
  const [marketSettingsInitialStep, setMarketSettingsInitialStep] = useState<MarketPreferenceStep>(1);
  const [activeMarketTab, setActiveMarketTab] = useState<'market' | 'for-you'>(() =>
    initialSharedTarget ? 'market' : requestedTab?.tab || 'market'
  );
  const [tailoredDigest, setTailoredDigest] = useState<TailoredMarketDigest | null>(() =>
    isDemo ? DEMO_FOR_YOU_DIGEST : loadCachedDigest(accountScope, trackingSystem)
  );
  const [isTailoringDigest, setIsTailoringDigest] = useState(false);
  const [digestError, setDigestError] = useState<string | null>(null);
  const [forcePreviewDigest, setForcePreviewDigest] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [loadedSystemKey, setLoadedSystemKey] = useState(() => `${accountScope}:${trackingSystem}`);
  const tailoringInFlightRef = useRef<string | null>(null);
  const tailorAbortRef = useRef<AbortController | null>(null);
  const tailorRequestSeqRef = useRef<number>(0);

  const [academicSearchHistory, setAcademicSearchHistory] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(searchHistoryStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(searchHistoryStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      setAcademicSearchHistory(
        Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : []
      );
    } catch {
      setAcademicSearchHistory([]);
    }
  }, [searchHistoryStorageKey]);

  const recordAcademicSearch = (rawTerm: string, minLength = 2) => {
    if (trackingSystem !== 'academic') return;
    const cleaned = rawTerm.trim();
    if (cleaned.length < minLength) return;

    setAcademicSearchHistory((prev) => {
      const next = [cleaned, ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(0, 10);
      try {
        localStorage.setItem(searchHistoryStorageKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const removeAcademicSearchItem = (term: string) => {
    setAcademicSearchHistory((prev) => {
      const next = prev.filter((item) => item !== term);
      try {
        localStorage.setItem(searchHistoryStorageKey, JSON.stringify(next));
      } catch {}
      if (next.length === 0) {
        setShowSearchHistory(false);
      }
      return next;
    });
  };

  const clearAcademicSearchHistory = () => {
    setAcademicSearchHistory([]);
    setShowSearchHistory(false);
    try {
      localStorage.removeItem(searchHistoryStorageKey);
    } catch {}
  };

  // Record finished search terms after typing settles
  useEffect(() => {
    if (trackingSystem !== 'academic') return;
    const cleaned = searchTerm.trim();
    if (cleaned.length < 2) return;

    const timer = window.setTimeout(() => {
      recordAcademicSearch(cleaned);
    }, 900);

    return () => window.clearTimeout(timer);
  }, [searchTerm, trackingSystem, searchHistoryStorageKey]);

  // Close search history dropdown when clicking outside search container
  useEffect(() => {
    if (!showSearchHistory) return;
    const handleClickOutside = (e: PointerEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSearchHistory(false);
      }
    };
    document.addEventListener('pointerdown', handleClickOutside, true);
    return () => document.removeEventListener('pointerdown', handleClickOutside, true);
  }, [showSearchHistory]);

  // Close open job card action menu on outside click or Escape
  useEffect(() => {
    if (openCardMenuId === null) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest?.('[data-card-menu]')) {
        setOpenCardMenuId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenCardMenuId(null);
      }
    };
    document.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openCardMenuId]);

  // Filter saved search history when typing
  const filteredSearchHistory = useMemo(() => {
    if (trackingSystem !== 'academic' || academicSearchHistory.length === 0) return [];
    const q = searchTerm.toLowerCase().trim();
    if (!q) return academicSearchHistory;
    return academicSearchHistory.filter((item) => item.toLowerCase().includes(q));
  }, [academicSearchHistory, searchTerm, trackingSystem]);

  // Sync role filter when selectedRole or trackingSystem changes after mount
  useEffect(() => {
    const prev = prevRoleSyncRef.current;
    if (prev.selectedRole !== selectedRole || prev.trackingSystem !== trackingSystem) {
      prevRoleSyncRef.current = { selectedRole, trackingSystem };
      setTypeFilter(selectedRole || '');
    }
  }, [selectedRole, trackingSystem]);

  // CV & Matched Up state (isolated Product Designer persona in Demo Mode only)
  const [storedResume, setStoredResume] = useState<UserResume | null>(() =>
    isDemo ? DEMO_PRODUCT_DESIGNER_RESUME : getStoredLocalResume(auth.currentUser?.uid)
  );
  const [resumeChecked, setResumeChecked] = useState<boolean>(isDemo);
  const [isMatchedUpActive, setIsMatchedUpActive] = useState<boolean>(false);
  const [isUploadingCv, setIsUploadingCv] = useState<boolean>(false);

  useEffect(() => {
    if (isDemo) {
      setStoredResume(DEMO_PRODUCT_DESIGNER_RESUME);
      setResumeChecked(true);
      return;
    }

    let cancelled = false;
    setResumeChecked(false);

    const fetchResume = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        if (!cancelled) {
          setStoredResume(null);
          setResumeChecked(true);
        }
        return;
      }
      const resume = await getUserResume(uid);
      if (cancelled) return;
      if (resume) {
        setStoredResume(resume);
      } else {
        setStoredResume(null);
      }
      setResumeChecked(true);
    };
    fetchResume();

    const handleResumeUpdated = (e: any) => {
      const updated = e.detail as UserResume | null;
      setStoredResume(updated);
      setResumeChecked(true);
      if (!updated?.cvText?.trim() && !updated?.fileName) {
        setIsMatchedUpActive(false);
        setKitsByJobId({});
        setKitStatusByJobId({});
        setKitErrorByJobId({});
        setKitsSyncedToCloud(false);
        autoPrepAttemptedKeysRef.current.clear();
        clearAllApplicationKits(accountScope, auth.currentUser?.uid);
        saveCachedDigest(accountScope, 'industry', null);
        saveCachedDigest(accountScope, 'academic', null);
        setTailoredDigest(null);
      }
    };

    window.addEventListener(RESUME_UPDATED_EVENT, handleResumeUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener(RESUME_UPDATED_EVENT, handleResumeUpdated);
    };
  }, [auth.currentUser?.uid, accountScope, isDemo]);

  // Determine effective CV profile from uploaded CV only (no default UI/UX designer fallback)
  const effectiveProfile = React.useMemo<CVProfile | null>(() => {
    if (storedResume?.cvText?.trim()) {
      return extractCVProfile(storedResume.cvText);
    }
    return null;
  }, [storedResume?.cvText]);

  // Direct CV upload handler from the Matched Up notice popover
  const handleDirectCvUpload = async (file: File) => {
    if (isDemo) {
      toast.info('Demo Mode: Uploading a CV is disabled in this preview.');
      return;
    }
    const uid = auth.currentUser?.uid;
    if (!uid) {
      toast.error('Please sign in to upload your CV.');
      return;
    }

    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      toast.error('Please upload a PDF format CV.');
      return;
    }

    setIsUploadingCv(true);
    toast.loading('Reading & extracting CV text...', { id: 'market-cv-upload' });

    try {
      let extractedText = '';
      let base64 = '';
      try {
        extractedText = await extractTextFromPDF(file);
      } catch (err) {
        console.warn('PDF text extraction error:', err);
      }

      try {
        base64 = await fileToBase64(file);
      } catch (err) {
        console.warn('PDF base64 conversion error:', err);
      }

      const saved = await saveUserResume(uid, {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || 'application/pdf',
        cvText: extractedText,
        pdfBase64: base64,
      });

      setStoredResume(saved);

      if (extractedText?.trim()) {
        toast.success('CV uploaded and saved to My Resume.', { id: 'market-cv-upload' });
      } else {
        toast.success('CV uploaded and saved to My Resume.', { id: 'market-cv-upload' });
      }
    } catch (err: any) {
      console.error('Failed to upload CV in GlobalMarket:', err);
      toast.error('Failed to upload CV: ' + (err.message || 'unknown error'), { id: 'market-cv-upload' });
    } finally {
      setIsUploadingCv(false);
    }
  };

  useEffect(() => {
    let isCancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    const MAX_STARTUP_RETRIES = 8;

    const fetchJobs = async (attempt = 0, isSilentSync = false, syncRound = 0) => {
      try {
        if (!isSilentSync) setLoading(true);
        const response = await fetch('/api/market-jobs?t=' + Date.now());
        const text = await response.text();
        const trimmed = text.trimStart();
        const isHtmlStartingResponse =
          trimmed.startsWith('<!doctype') ||
          trimmed.startsWith('<!DOCTYPE') ||
          trimmed.startsWith('<html') ||
          text.includes('Starting Server...');

        if (isHtmlStartingResponse || (!response.ok && response.status >= 500)) {
          if (!isSilentSync && attempt < MAX_STARTUP_RETRIES && !isCancelled) {
            retryTimer = setTimeout(() => fetchJobs(attempt + 1), 1500);
            return;
          }
          if (isSilentSync) return;
          throw new Error('Market server is starting up. Please try again in a moment.');
        }

        if (!response.ok) {
          if (isSilentSync) return;
          throw new Error('Failed to fetch global market jobs.');
        }

        let data: any;
        try {
          data = JSON.parse(text);
        } catch {
          if (!isSilentSync && attempt < MAX_STARTUP_RETRIES && !isCancelled) {
            retryTimer = setTimeout(() => fetchJobs(attempt + 1), 1500);
            return;
          }
          if (isSilentSync) return;
          throw new Error('Unable to load market jobs right now. Please try refreshing.');
        }

        if (isCancelled) return;
        setError(null);

        if (Array.isArray(data.jobs) && data.jobs.length > 0) {
          setJobs(data.jobs);
        }
        if (Array.isArray(data.academicJobs) && data.academicJobs.length > 0) {
          setAcademicJobs(data.academicJobs);
        }
        if ((!data.jobs || data.jobs.length === 0) && (!data.academicJobs || data.academicJobs.length === 0)) {
          if (!isSilentSync && attempt < MAX_STARTUP_RETRIES) {
            retryTimer = setTimeout(() => fetchJobs(attempt + 1), 2000);
            return;
          }
        }
        if (!isSilentSync) setLoading(false);

        if (data.refreshing && syncRound < 3 && !isCancelled) {
          retryTimer = setTimeout(() => fetchJobs(0, true, syncRound + 1), 10000);
        }
      } catch (err: any) {
        if (isCancelled || isSilentSync) return;
        if (attempt < 2) {
          retryTimer = setTimeout(() => fetchJobs(attempt + 1), 1500);
          return;
        }
        console.error(err);
        setError(err.message || 'An error occurred while fetching jobs.');
        setLoading(false);
      }
    };

    fetchJobs(0, false, 0);
    return () => {
      isCancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  // Location Parsing Logic
  const stripHtml = (html: string, maxLength = 1000) => {
    if (!html) return 'No description available.';
    // First pass: decodes HTML entities (e.g. &lt;div&gt; to <div>)
    const doc1 = new DOMParser().parseFromString(html, 'text/html');
    const decodedHtml = doc1.body.textContent || "";
    
    // Second pass: parses the actual HTML tags and extracts pure text content
    const doc2 = new DOMParser().parseFromString(decodedHtml, 'text/html');
    const finalString = (doc2.body.textContent || doc2.body.innerText || 'No description available.').trim();
    
    if (finalString.length <= maxLength) return finalString;
    return finalString.substring(0, maxLength) + '...';
  };

  const locationTree = React.useMemo(() => {
    const tree = new Map<string, Map<string, Set<string>>>();

    for (const [country, cities] of Object.entries(locationsData)) {
        if (!country) continue;
        const cLower = country.toLowerCase();
        if (cLower === 'other' || cLower.includes('other') || cLower.includes('remote')) continue;

        const continent = getContinent(country);
        if (!continent) continue;
        const contLower = String(continent).toLowerCase();
        if (contLower === 'other' || contLower.includes('other') || contLower.includes('remote')) continue;

        if (!tree.has(continent)) tree.set(continent, new Map());
        const continentMap = tree.get(continent)!;
        if (!continentMap.has(country)) continentMap.set(country, new Set());
        for (const city of (cities as string[])) {
            if (!city) continue;
            const cityLower = city.toLowerCase();
            if (cityLower === 'other' || cityLower.includes('other') || cityLower.includes('remote')) continue;
            continentMap.get(country)!.add(city);
        }
    }
    return tree;
  }, []);

  const cityMatchesFilter = (jobCity: string | undefined, filterCity: string) => {
    if (!filterCity) return true;
    const norm = (val: string) =>
      val
        .toLowerCase()
        .replace(/\([^)]*\)/g, '')
        .replace(/\barhus\b/g, 'aarhus')
        .replace(/\bkobenhavn\b|\bkøbenhavn\b/g, 'copenhagen')
        .replace(/\bgöteborg\b/g, 'gothenburg')
        .replace(/\bmünchen\b/g, 'munich')
        .replace(/\bwien\b/g, 'vienna')
        .replace(/\bgenève\b/g, 'geneva')
        .trim();
    const normJob = norm(jobCity || '');
    const normFilter = norm(filterCity);
    return normJob === normFilter || normJob.includes(normFilter) || normFilter.includes(normJob);
  };

  // Search matching logic aligned with whole site
  const scoreMatch = (text: string | undefined, q: string) => {
    if (!text || !q) return 0;
    const lowerText = text.toLowerCase().trim();
    const lowerQ = q.trim();
    if (!lowerQ) return 0;
    
    if (lowerText === lowerQ) return 4;
    if (lowerText.startsWith(lowerQ)) return 3;
    if (lowerText.includes(` ${lowerQ}`)) return 2;
    if (lowerText.includes(lowerQ)) return 1;
    
    // Check if all words match
    const words = lowerQ.split(/\s+/);
    if (words.length > 1 && words.every(w => lowerText.includes(w))) return 0.5;
    
    return 0;
  };

  // Helper to parse dates reliably across formats (ISO, timestamps, DD/MM/YYYY)
  const parseJobDate = (dateStr: string | number | undefined): number => {
    if (!dateStr) return NaN;
    if (typeof dateStr === 'number') {
      return dateStr < 10000000000 ? dateStr * 1000 : dateStr;
    }
    const str = String(dateStr).trim();
    // Check for UK/European DD/MM/YYYY or DD/MM/YYYY HH:mm:ss
    const ddmmyyyy = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/);
    if (ddmmyyyy) {
      const [_, day, month, year, hours = '0', minutes = '0', seconds = '0'] = ddmmyyyy;
      return Date.UTC(
        parseInt(year, 10),
        parseInt(month, 10) - 1,
        parseInt(day, 10),
        parseInt(hours, 10),
        parseInt(minutes, 10),
        parseInt(seconds, 10)
      );
    }
    const parsed = new Date(str).getTime();
    return isNaN(parsed) ? NaN : parsed;
  };

  // Map of scores for all jobs computed against user's CV profile
  const jobScoresMap = React.useMemo(() => {
    const map = new Map<string | number, JobMatchScore>();
    if (!effectiveProfile || !isMatchedUpActive) return map;

    const baseJobs = trackingSystem === 'academic' ? academicJobs : jobs;
    for (const job of baseJobs) {
      const score = scoreJobMatch(job, effectiveProfile);
      map.set(job.id, score);
    }
    return map;
  }, [jobs, academicJobs, effectiveProfile, trackingSystem, isMatchedUpActive]);

  const processedJobs = React.useMemo(() => {
    let baseJobs = trackingSystem === 'academic' ? academicJobs : jobs;
    let result = baseJobs.filter((job) => {
      // 1. Location match
      const { continent, country, city } = job.parsed_location || { continent: "Other", country: "Other", city: "" };
      let matchesLocation = true;
      if (continentFilter === 'Remote') {
        const isRemoteJob =
          continent === 'Remote' ||
          country === 'Remote' ||
          (job.candidate_required_location || '').toLowerCase().includes('remote') ||
          (job.candidate_required_location || '').toLowerCase().includes('anywhere') ||
          (job.candidate_required_location || '').toLowerCase().includes('worldwide') ||
          (job.title || '').toLowerCase().includes('remote') ||
          (job.tags && job.tags.includes('remote'));

        if (!isRemoteJob) {
          matchesLocation = false;
        }
      } else {
        if (continentFilter && continentFilter !== continent) matchesLocation = false;
        if (countryFilter && countryFilter !== country) matchesLocation = false;
        if (cityFilter && !cityMatchesFilter(city, cityFilter)) matchesLocation = false;
      }
      
      // Date match
      let matchesDate = true;
      if (dateFilter) {
        if (!job.publication_date) {
          matchesDate = false;
        } else {
          const jobTimestamp = parseJobDate(job.publication_date);
          if (isNaN(jobTimestamp)) {
            matchesDate = false;
          } else {
            const now = Date.now();
            const diffHours = (now - jobTimestamp) / (1000 * 60 * 60);
            
            // Exclude erroneous future dates (> 24h into future)
            if (diffHours < -24) {
              matchesDate = false;
            } else if (dateFilter === '24h') {
              matchesDate = diffHours <= 24;
            } else if (dateFilter === '7d') {
              matchesDate = diffHours <= 24 * 7;
            } else if (dateFilter === '15d') {
              matchesDate = diffHours <= 24 * 15;
            } else if (dateFilter === '30d') {
              matchesDate = diffHours <= 24 * 30;
            }
          }
        }
      }

      // 2. Type match
      let matchesType = true;
      if (typeFilter) {
        matchesType = matchJobRole(job, typeFilter);
      }

      // 3. New Grad match
      let matchesNewGrad = true;
      if (newGradFilter) {
        matchesNewGrad =
          Boolean(job.tags && job.tags.some(t => t.includes('new-grad') || t.includes('early-career'))) ||
          Boolean(job.title && /\b(new grad|entry level|graduate|intern|associate|junior|university)\b/i.test(job.title));
      }

      return matchesLocation && matchesType && matchesDate && matchesNewGrad;
    });

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const scored = result.map(job => {
        const titleScore = scoreMatch(job.title, q);
        const companyScore = scoreMatch(job.company_name, q);
        const maxScore = Math.max(titleScore, companyScore);
        return { job, score: maxScore };
      });
      result = scored.filter(item => item.score > 0).sort((a, b) => b.score - a.score).map(item => item.job);
    }

    // Automatically sort by CV match score from most matched to least matched when Matched Up is active
    if (isMatchedUpActive && effectiveProfile) {
      result = [...result].sort((a, b) => {
        const scoreA = jobScoresMap.get(a.id)?.totalScore ?? 0;
        const scoreB = jobScoresMap.get(b.id)?.totalScore ?? 0;
        if (scoreB !== scoreA) {
          return scoreB - scoreA; // Highest match first
        }
        const timeA = parseJobDate(a.publication_date) || 0;
        const timeB = parseJobDate(b.publication_date) || 0;
        return timeB - timeA;
      });
    }

    // Pin shared single job to the top when arriving from a direct job share link
    if (
      initialSharedTarget?.jobId &&
      !searchTerm &&
      !continentFilter &&
      !countryFilter &&
      !cityFilter &&
      !typeFilter &&
      !dateFilter &&
      !newGradFilter &&
      !isMatchedUpActive
    ) {
      const targetIdx = result.findIndex(
        (j) =>
          String(j.id) === initialSharedTarget.jobId ||
          (initialSharedTarget.jobTitle &&
            initialSharedTarget.companyName &&
            j.title.toLowerCase() === initialSharedTarget.jobTitle.toLowerCase() &&
            j.company_name.toLowerCase() === initialSharedTarget.companyName.toLowerCase())
      );
      if (targetIdx > 0) {
        const [pinned] = result.splice(targetIdx, 1);
        result = [pinned, ...result];
      }
    }
    
    return result;
  }, [jobs, academicJobs, trackingSystem, continentFilter, countryFilter, cityFilter, typeFilter, dateFilter, newGradFilter, searchTerm, isMatchedUpActive, effectiveProfile, jobScoresMap, initialSharedTarget]);

  const matchedSharedJob = React.useMemo(() => {
    if (!initialSharedTarget?.jobId && !initialSharedTarget?.jobTitle) return null;
    return (
      processedJobs.find(
        (j) =>
          (initialSharedTarget.jobId && String(j.id) === initialSharedTarget.jobId) ||
          (initialSharedTarget.jobTitle &&
            initialSharedTarget.companyName &&
            j.title.toLowerCase() === initialSharedTarget.jobTitle.toLowerCase() &&
            j.company_name.toLowerCase() === initialSharedTarget.companyName.toLowerCase())
      ) || null
    );
  }, [processedJobs, initialSharedTarget]);

  const highlightedSharedJobId = matchedSharedJob?.id ?? null;

  useEffect(() => {
    return () => {
      tailorAbortRef.current?.abort();
    };
  }, []);

  // Reload per-account / per-system market preferences when accountScope or trackingSystem changes
  useEffect(() => {
    tailorAbortRef.current?.abort();
    tailorAbortRef.current = null;
    tailorRequestSeqRef.current += 1;
    tailoringInFlightRef.current = null;
    setIsTailoringDigest(false);

    if (isDemo) {
      setMarketPrefs(DEMO_MARKET_PREFERENCES);
      setTailoredDigest(DEMO_FOR_YOU_DIGEST);
      setDigestError(null);
      setForcePreviewDigest(false);
      setLoadedSystemKey(`${accountScope}:${trackingSystem}`);
      return;
    }

    const loaded = loadMarketPreferences(accountScope, trackingSystem);
    setMarketPrefs(loaded);
    setTailoredDigest(loadCachedDigest(accountScope, trackingSystem));
    setDigestError(null);
    setForcePreviewDigest(false);
    setLoadedSystemKey(`${accountScope}:${trackingSystem}`);
  }, [accountScope, trackingSystem, isDemo]);

  useEffect(() => {
    if (initialSharedTarget) {
      setActiveMarketTab('market');
    }
  }, [initialSharedTarget]);

  useEffect(() => {
    if (requestedTab) {
      setActiveMarketTab(requestedTab.tab);
      if (requestedTab.tab === 'for-you' && !isDemo) {
        const latest = loadMarketPreferences(accountScope, trackingSystem);
        if (latest.updatedAt > 0) {
          setMarketPrefs(latest);
        }
        const latestDigest = loadCachedDigest(accountScope, trackingSystem);
        if (latestDigest) {
          setTailoredDigest(latestDigest);
        }
      }
    }
  }, [requestedTab, accountScope, trackingSystem, isDemo]);

  useEffect(() => {
    const scrolled = (jobsScrollRef.current?.scrollTop ?? 0) > 2;
    setIsScrolledFromTop(scrolled);
  }, [activeMarketTab, loading, jobs.length, academicJobs.length, continentFilter, countryFilter, cityFilter, typeFilter, dateFilter, newGradFilter, searchTerm]);

  // Keep schedule clock fresh every 15s when scheduled AI tailoring is enabled
  useEffect(() => {
    if (!marketPrefs.enabled) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, [marketPrefs.enabled]);

  const scheduleEval = React.useMemo(
    () => evaluateReviewSchedule(marketPrefs, new Date(nowTick)),
    [marketPrefs, nowTick]
  );

  const hasUploadedCv = Boolean(storedResume?.cvText?.trim() || storedResume?.fileName);

  const cvHash = React.useMemo(() => {
    const text = storedResume?.cvText?.trim() || '';
    return text ? `${text.length}:${text.slice(0, 64)}` : '';
  }, [storedResume?.cvText]);

  const prefsSignature = React.useMemo(
    () => getPreferencesSignature(marketPrefs, trackingSystem, cvHash),
    [marketPrefs, trackingSystem, cvHash]
  );

  const selectCandidateJobsForPrefs = (prefs: MarketPreferences): MarketJob[] => {
    const baseJobs = trackingSystem === 'academic' ? academicJobs : jobs;
    if (baseJobs.length === 0) return [];

    const focusKeywords = prefs.customFocusNote
      .split(/[,;]+/)
      .map((k) => k.trim().toLowerCase())
      .filter((k) => k.length > 1);

    const filtered = baseJobs.filter((job) => {
      const { continent, country, city } = job.parsed_location || {
        continent: 'Other',
        country: 'Other',
        city: '',
      };

      const activeLocations: LocationSelection[] =
        Array.isArray(prefs.locations) && prefs.locations.length > 0
          ? prefs.locations
          : (prefs.continent || prefs.country || prefs.city)
            ? [{ continent: prefs.continent, country: prefs.country, city: prefs.city }]
            : [];

      if (activeLocations.length > 0) {
        const matchesAnyLocation = activeLocations.some((loc) => {
          if (loc.continent === 'Remote') {
            return (
              continent === 'Remote' ||
              country === 'Remote' ||
              (job.candidate_required_location || '').toLowerCase().includes('remote') ||
              (job.candidate_required_location || '').toLowerCase().includes('anywhere') ||
              (job.candidate_required_location || '').toLowerCase().includes('worldwide') ||
              (job.title || '').toLowerCase().includes('remote') ||
              (job.tags && job.tags.includes('remote'))
            );
          }
          if (loc.continent && loc.continent !== continent) return false;
          if (loc.country && loc.country !== country) return false;
          if (loc.city && !cityMatchesFilter(city, loc.city)) return false;
          return true;
        });
        if (!matchesAnyLocation) return false;
      }

      if (prefs.datePosted) {
        const jobTimestamp = parseJobDate(job.publication_date);
        if (isNaN(jobTimestamp)) return false;
        const diffHours = (Date.now() - jobTimestamp) / (1000 * 60 * 60);
        if (diffHours < -24) return false;
        if (prefs.datePosted === '24h' && diffHours > 24) return false;
        if (prefs.datePosted === '7d' && diffHours > 24 * 7) return false;
        if (prefs.datePosted === '15d' && diffHours > 24 * 15) return false;
        if (prefs.datePosted === '30d' && diffHours > 24 * 30) return false;
      }

      const selectedRoles =
        Array.isArray(prefs.targetRoles) && prefs.targetRoles.length > 0
          ? prefs.targetRoles
          : prefs.targetRole
            ? [prefs.targetRole]
            : [];
      if (selectedRoles.length > 0 && !selectedRoles.some((r) => matchJobRole(job, r))) {
        return false;
      }

      if (trackingSystem === 'industry' && prefs.newGradOnly) {
        const isNewGrad =
          Boolean(job.tags && job.tags.some((t) => t.includes('new-grad') || t.includes('early-career'))) ||
          Boolean(job.title && /\b(new grad|entry level|graduate|intern|associate|junior|university)\b/i.test(job.title));
        if (!isNewGrad) return false;
      }

      if (prefs.visaSponsorship) {
        const tagsLower = (job.tags || []).map((t) => t.toLowerCase());
        if (
          tagsLower.some(
            (t) =>
              t.includes('does not offer sponsorship') ||
              t.includes('no sponsorship') ||
              t.includes('citizen')
          )
        ) {
          return false;
        }
        const combinedText = `${job.title || ''} ${job.candidate_required_location || ''} ${stripHtml(job.description, 8000)}`;
        const requiresCitizenshipOrLocalPassport =
          /\b(eu\/eea\s+(?:citizenship|passport|national)|eu\s+citizenship\s+required|eea\s+citizenship\s+required|citizenship\s+(?:is\s+)?required|(?:us|u\.s\.|eu|eea|uk|british|swiss|german|french|dutch|canadian|australian|local)\s+citizens?\s+only|must\s+be\s+a[n]?\s+(?:us|u\.s\.|eu|eea|uk|british|swiss|german|french|dutch|canadian|australian)\s+citizen|hold\s+(?:an?\s+)?(?:eu\/eea|eu|local)\s+passport|active\s+(?:top\s+secret|secret|security)\s+clearance\s+required)\b/i.test(
            combinedText
          );
        const requiresExistingWorkAuth =
          /\b(must\s+already\s+(?:be\s+authorized|have\s+(?:the\s+)?right|have\s+permission)\s+to\s+work|must\s+be\s+(?:legally\s+)?authorized\s+to\s+work\b[^.]{0,60}\bwithout\s+(?:visa\s+)?sponsorship|must\s+have\s+(?:existing|valid)\s+(?:work\s+authorization|right\s+to\s+work|work\s+permit)|unrestricted\s+right\s+to\s+work|already\s+(?:hold|possess)\s+(?:valid\s+)?(?:work\s+authorization|a\s+work\s+permit))\b/i.test(
            combinedText
          );
        const rulesOutSponsorship =
          /\b(does\s+not\s+(?:offer|provide)\s+(?:visa\s+)?sponsorship|no\s+(?:visa\s+)?sponsorship(?:\s+(?:available|offered|provided|is\s+available))?|visa\s+sponsorship\s+(?:is\s+)?not\s+(?:available|offered|provided)|unable\s+to\s+sponsor|cannot\s+sponsor|will\s+not\s+sponsor|not\s+(?:able|eligible)\s+to\s+sponsor|no\s+work[- ]?permit\s+(?:support|sponsorship)|cannot\s+provide\s+(?:a\s+)?work\s+permit)\b/i.test(
            combinedText
          );
        if (requiresCitizenshipOrLocalPassport || requiresExistingWorkAuth || rulesOutSponsorship) {
          return false;
        }
      }

      return true;
    });

    const scored = filtered.map((job) => {
      const haystack = `${job.title} ${job.company_name} ${(job.tags || []).join(' ')} ${stripHtml(job.description, 500)}`.toLowerCase();
      let boost = 0;
      for (const kw of focusKeywords) {
        if (haystack.includes(kw)) boost += 25;
      }
      if (prefs.visaSponsorship) {
        const offersSponsorship =
          Boolean(job.tags && job.tags.some((t) => t.toLowerCase().includes('offers sponsorship'))) ||
          /\b(visa\s+sponsorship\s+(?:is\s+)?(?:available|offered|provided)|offers?\s+visa\s+sponsorship|work[- ]?permit\s+support)\b/i.test(
            haystack
          );
        if (offersSponsorship) boost += 18;
      }
      if (effectiveProfile) {
        boost += scoreJobMatch(job, effectiveProfile).totalScore;
      }
      const ts = parseJobDate(job.publication_date) || 0;
      return { job, boost, ts };
    });

    scored.sort((a, b) => {
      if (b.boost !== a.boost) return b.boost - a.boost;
      return b.ts - a.ts;
    });

    return scored.slice(0, 14).map((item) => item.job);
  };

  const formatDigestErrorMessage = (rawMsg?: string): string => {
    const text = String(rawMsg || '').trim();
    if (!text) return 'Unable to generate AI tailored picks right now.';
    const lower = text.toLowerCase();
    if (
      lower.includes('503') ||
      lower.includes('unavailable') ||
      lower.includes('high demand') ||
      lower.includes('overloaded') ||
      lower.includes('temporarily experiencing')
    ) {
      return 'The AI matching service is temporarily experiencing high demand. Please wait a moment and click Retry.';
    }
    if (lower.includes('429') || lower.includes('resource_exhausted')) {
      return 'AI matching rate limit reached. Please wait a moment and click Retry.';
    }
    if (text.startsWith('{')) {
      try {
        const parsed = JSON.parse(text);
        if (parsed?.error?.message) return String(parsed.error.message);
      } catch {}
    }
    return text;
  };

  const runMarketTailoring = async (
    prefs: MarketPreferences,
    options: { isAutoScheduled?: boolean; forceRefresh?: boolean } = {}
  ) => {
    const reqAccountScope = accountScope;
    const reqSystem = trackingSystem;
    const evalResult = evaluateReviewSchedule(prefs, new Date());
    const sig = getPreferencesSignature(prefs, reqSystem, cvHash);
    const runKey = `${reqAccountScope}:${reqSystem}:${evalResult.windowKey}:${sig}`;

    if (!options.forceRefresh && tailoringInFlightRef.current === runKey) {
      return;
    }

    const existingDigest = loadCachedDigest(reqAccountScope, reqSystem);
    const hasPreviousMatches = Boolean(existingDigest?.tailoredJobs?.length);

    const candidates = selectCandidateJobsForPrefs(prefs);
    if (candidates.length === 0) {
      if (hasPreviousMatches && existingDigest) {
        const baseJobs = reqSystem === 'academic' ? academicJobs : jobs;
        const byId = new Map<string, MarketJob>(baseJobs.map((j) => [String(j.id), j]));
        const mergedSnapshots: Record<string, MarketJob> = { ...(existingDigest.jobSnapshots || {}) };
        let addedSnapshot = false;
        for (const item of existingDigest.tailoredJobs) {
          const key = String(item.jobId);
          if (!mergedSnapshots[key]) {
            const matched = byId.get(key);
            if (matched) {
              mergedSnapshots[key] = {
                ...matched,
                description: matched.description ? matched.description.slice(0, 3000) : '',
              };
              addedSnapshot = true;
            }
          }
        }
        const preservedDigest: TailoredMarketDigest = addedSnapshot
          ? { ...existingDigest, jobSnapshots: mergedSnapshots }
          : existingDigest;
        if (addedSnapshot) {
          saveCachedDigest(reqAccountScope, reqSystem, preservedDigest);
          setTailoredDigest(preservedDigest);
        } else if (!tailoredDigest) {
          setTailoredDigest(preservedDigest);
        }
        setDigestError(null);
        return;
      }

      const emptyDigest: TailoredMarketDigest = {
        digestSummary: 'No current market openings matched your saved role, location, and posting window.',
        tailoredJobs: [],
        modelUsed: 'none',
        generatedAt: Date.now(),
        windowKey: evalResult.windowKey,
        prefsSignature: sig,
      };
      setTailoredDigest(emptyDigest);
      saveCachedDigest(reqAccountScope, reqSystem, emptyDigest);
      setDigestError(null);
      return;
    }

    tailorAbortRef.current?.abort();
    const controller = new AbortController();
    tailorAbortRef.current = controller;
    const reqSeq = ++tailorRequestSeqRef.current;

    tailoringInFlightRef.current = runKey;
    setIsTailoringDigest(true);
    setDigestError(null);

    const requestBody = JSON.stringify({
      preferences: {
        targetRoleLabel: describeTargetRolePreference(prefs, reqSystem),
        newGradOnly: reqSystem === 'industry' ? prefs.newGradOnly : false,
        visaSponsorship: Boolean(prefs.visaSponsorship),
        customFocusNote: prefs.customFocusNote,
        locationLabel: formatLocationPreference(prefs),
        datePostedLabel: formatDatePreference(prefs.datePosted),
        scheduleSummary: evalResult.scheduleSummary,
        trackingSystem: reqSystem,
      },
      cvText: storedResume?.cvText || '',
      jobs: candidates.map((job) => ({
        id: job.id,
        title: job.title,
        company_name: job.company_name,
        location: job.candidate_required_location || 'Remote',
        publication_date: job.publication_date,
        salary: job.salary || '',
        job_type: job.job_type || '',
        tags: job.tags || [],
        descriptionSnippet: stripHtml(job.description, 1000),
      })),
    });

    try {
      let data: any = null;
      const maxClientAttempts = 2;

      for (let attempt = 0; attempt < maxClientAttempts; attempt++) {
        if (attempt > 0) {
          await new Promise<void>((resolve, reject) => {
            const onAbort = () => {
              window.clearTimeout(timer);
              reject(new DOMException('Aborted', 'AbortError'));
            };
            const timer = window.setTimeout(() => {
              controller.signal.removeEventListener('abort', onAbort);
              resolve();
            }, 2200);
            if (controller.signal.aborted) {
              onAbort();
              return;
            }
            controller.signal.addEventListener('abort', onAbort, { once: true });
          });
        }

        const response = await fetch('/api/market-tailor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: requestBody,
        });

        data = await response.json().catch(() => ({}));
        if (response.ok) break;

        const isTransient =
          response.status === 503 ||
          response.status === 429 ||
          Boolean(data?.retryable) ||
          String(data?.error || '').includes('503') ||
          String(data?.error || '').includes('UNAVAILABLE');

        if (!isTransient || attempt === maxClientAttempts - 1) {
          throw new Error(data?.error || 'Failed to tailor Job Market results.');
        }
      }

      const tailoredItems: TailoredMarketDigest['tailoredJobs'] = Array.isArray(data?.tailoredJobs) ? data.tailoredJobs : [];
      if (tailoredItems.length === 0 && hasPreviousMatches && existingDigest) {
        const baseJobs = reqSystem === 'academic' ? academicJobs : jobs;
        const byId = new Map<string, MarketJob>(baseJobs.map((j) => [String(j.id), j]));
        const mergedSnapshots: Record<string, MarketJob> = { ...(existingDigest.jobSnapshots || {}) };
        for (const item of existingDigest.tailoredJobs) {
          const key = String(item.jobId);
          if (!mergedSnapshots[key]) {
            const matched = byId.get(key);
            if (matched) {
              mergedSnapshots[key] = {
                ...matched,
                description: matched.description ? matched.description.slice(0, 3000) : '',
              };
            }
          }
        }
        const keptDigest: TailoredMarketDigest = {
          ...existingDigest,
          jobSnapshots: mergedSnapshots,
          windowKey: evalResult.windowKey,
          prefsSignature: sig,
        };
        saveCachedDigest(reqAccountScope, reqSystem, keptDigest);
        if (reqSeq === tailorRequestSeqRef.current) {
          setTailoredDigest(keptDigest);
        }
        return;
      }

      const candidatesById = new Map(candidates.map((job) => [String(job.id), job]));
      const jobSnapshots: Record<string, MarketJob> = {};
      for (const item of tailoredItems) {
        const matchedJob = candidatesById.get(String(item.jobId));
        if (matchedJob) {
          jobSnapshots[String(item.jobId)] = {
            ...matchedJob,
            description: matchedJob.description ? matchedJob.description.slice(0, 3000) : '',
          };
        }
      }

      const nextDigest: TailoredMarketDigest = {
        digestSummary: String(data?.digestSummary || ''),
        tailoredJobs: tailoredItems,
        jobSnapshots,
        modelUsed: String(data?.modelUsed || ''),
        generatedAt: Date.now(),
        windowKey: evalResult.windowKey,
        prefsSignature: sig,
      };

      saveCachedDigest(reqAccountScope, reqSystem, nextDigest);
      if (reqSeq === tailorRequestSeqRef.current) {
        setTailoredDigest(nextDigest);
      }

      // Deliver scheduled notification once per active window for signed-in personal users
      const uid = auth.currentUser?.uid;
      const windowNotifySig = `${evalResult.windowKey}:${sig}`;
      if (
        options.isAutoScheduled &&
        !isDemo &&
        uid &&
        !auth.currentUser?.isAnonymous &&
        nextDigest.tailoredJobs.length > 0 &&
        !hasNotifiedWindow(reqAccountScope, reqSystem, windowNotifySig)
      ) {
        markWindowNotified(reqAccountScope, reqSystem, windowNotifySig);
        addNotification(
          uid,
          'job',
          'AI Job Alert Results ready for review',
          `${nextDigest.tailoredJobs.length} tailored ${reqSystem === 'academic' ? 'academic' : 'industry'} opportunities ready for your ${evalResult.scheduleSummary} review.`,
          undefined,
          undefined,
          {
            trackingSystem: reqSystem,
            jobAlertPrefs: prefs,
          }
        ).catch(() => {});
      }
    } catch (err: any) {
      if (err?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }
      if (reqSeq === tailorRequestSeqRef.current) {
        setDigestError(formatDigestErrorMessage(err?.message));
      }
    } finally {
      if (tailoringInFlightRef.current === runKey) {
        tailoringInFlightRef.current = null;
      }
      if (reqSeq === tailorRequestSeqRef.current) {
        setIsTailoringDigest(false);
      }
    }
  };

  // Auto-run AI tailoring when schedule window is open (or user clicked Preview Now)
  useEffect(() => {
    if (isDemo) return;
    if (!resumeChecked) return;
    if (loadedSystemKey !== `${accountScope}:${trackingSystem}`) return;
    if (!marketPrefs.enabled) return;
    if (loading && trackingSystem !== 'academic') return;
    const baseJobs = trackingSystem === 'academic' ? academicJobs : jobs;
    if (baseJobs.length === 0) return;

    // If the cached digest was generated using a CV that has since been deleted, purge it and refresh
    const digestHasStaleCvHash = (() => {
      if (!tailoredDigest?.prefsSignature || hasUploadedCv) return false;
      try {
        const parsed = JSON.parse(tailoredDigest.prefsSignature);
        return Boolean(parsed && typeof parsed.cvHash === 'string' && parsed.cvHash.trim().length > 0);
      } catch {
        return false;
      }
    })();

    if (digestHasStaleCvHash) {
      saveCachedDigest(accountScope, trackingSystem, null);
      setTailoredDigest(null);
      setForcePreviewDigest(true);
      if (!isTailoringDigest) {
        runMarketTailoring(marketPrefs, { isAutoScheduled: scheduleEval.isWindowOpen, forceRefresh: true });
      }
      return;
    }

    const shouldDisplayDigest = scheduleEval.isWindowOpen || forcePreviewDigest;
    if (!shouldDisplayDigest) return;

    const alreadyFresh =
      tailoredDigest &&
      tailoredDigest.windowKey === scheduleEval.windowKey &&
      tailoredDigest.prefsSignature === prefsSignature;

    if (!alreadyFresh && !isTailoringDigest) {
      runMarketTailoring(marketPrefs, { isAutoScheduled: scheduleEval.isWindowOpen });
    }
  }, [
    loadedSystemKey,
    accountScope,
    marketPrefs,
    trackingSystem,
    loading,
    jobs.length,
    academicJobs.length,
    scheduleEval.isWindowOpen,
    scheduleEval.windowKey,
    forcePreviewDigest,
    prefsSignature,
    resumeChecked,
    hasUploadedCv,
    tailoredDigest,
  ]);

  const tailoredJobCards = React.useMemo(() => {
    if (!tailoredDigest?.tailoredJobs?.length) return [];
    const baseJobs = trackingSystem === 'academic' ? academicJobs : jobs;
    const byId = new Map(baseJobs.map((j) => [String(j.id), j]));
    const snapshots = tailoredDigest.jobSnapshots || {};
    return tailoredDigest.tailoredJobs
      .map((insight) => {
        const job = byId.get(String(insight.jobId)) || snapshots[String(insight.jobId)];
        return job ? { job, insight } : null;
      })
      .filter((entry): entry is { job: MarketJob; insight: TailoredMarketDigest['tailoredJobs'][number] } => Boolean(entry));
  }, [tailoredDigest, academicJobs, jobs, trackingSystem]);

  const fallbackAlertJobs = React.useMemo(() => {
    if (!marketPrefs.enabled || !digestError || tailoredJobCards.length > 0) return [];
    return selectCandidateJobsForPrefs(marketPrefs).slice(0, 6);
  }, [marketPrefs, digestError, tailoredJobCards.length, trackingSystem, academicJobs, jobs, effectiveProfile]);

  // --- Application Kits State (Auto-prepared for Top 3 Jobs for You matches) ---
  const AUTO_PREP_TOP_COUNT = 3;
  const [kitsByJobId, setKitsByJobId] = useState<Record<string, PreparedApplicationKit>>(() =>
    isDemo
      ? DEMO_APPLICATION_KITS
      : getStoredLocalResume(auth.currentUser?.uid)
        ? readLocalApplicationKits(accountScope)
        : {}
  );
  const [kitStatusByJobId, setKitStatusByJobId] = useState<
    Record<string, 'idle' | 'generating' | 'ready' | 'error'>
  >(() =>
    isDemo
      ? Object.fromEntries(Object.keys(DEMO_APPLICATION_KITS).map((id) => [id, 'ready' as const]))
      : {}
  );
  const [kitErrorByJobId, setKitErrorByJobId] = useState<Record<string, string>>({});
  const [kitsSyncedToCloud, setKitsSyncedToCloud] = useState(false);
  const [activeDrawerJob, setActiveDrawerJob] = useState<ApplyKitJobContext | null>(null);
  const activeDrawerJobRef = useRef<ApplyKitJobContext | null>(null);
  activeDrawerJobRef.current = activeDrawerJob;
  const kitGenerationInFlightRef = useRef<Set<string>>(new Set());
  const autoPrepAttemptedKeysRef = useRef<Set<string>>(new Set());
  const kitsByJobIdRef = useRef(kitsByJobId);
  kitsByJobIdRef.current = kitsByJobId;

  const currentCvFingerprint = React.useMemo(
    () =>
      isDemo
        ? DEMO_CV_FINGERPRINT
        : computeCvFingerprint(storedResume?.cvText, storedResume?.updatedAt),
    [isDemo, storedResume?.cvText, storedResume?.updatedAt]
  );

  // Hydrate saved application kits from Firestore (for signed-in users) + local cache ONLY when a CV exists
  useEffect(() => {
    if (isDemo) {
      setKitsByJobId(DEMO_APPLICATION_KITS);
      setKitsSyncedToCloud(false);
      setKitStatusByJobId(
        Object.fromEntries(Object.keys(DEMO_APPLICATION_KITS).map((id) => [id, 'ready' as const]))
      );
      return;
    }

    if (!resumeChecked) return;

    const uid = auth.currentUser?.uid;
    if (!hasUploadedCv) {
      setKitsByJobId({});
      setKitStatusByJobId({});
      setKitErrorByJobId({});
      setKitsSyncedToCloud(false);
      autoPrepAttemptedKeysRef.current.clear();
      clearAllApplicationKits(accountScope, uid);
      return;
    }

    let cancelled = false;
    setKitsByJobId(readLocalApplicationKits(accountScope));
    loadApplicationKits(accountScope, uid).then(({ kitsByJobId: loaded, syncedToCloud }) => {
      if (cancelled) return;
      setKitsByJobId(loaded);
      setKitsSyncedToCloud(syncedToCloud);
      setKitStatusByJobId((prev) => {
        const next = { ...prev };
        for (const jobId of Object.keys(loaded)) {
          if (next[jobId] !== 'generating') {
            next[jobId] = 'ready';
          }
        }
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [accountScope, isDemo, auth.currentUser?.uid, resumeChecked, hasUploadedCv]);

  const generateKitForJob = React.useCallback(
    async (job: MarketJob, fitScore?: number, options?: { silent?: boolean }) => {
      if (isDemo) {
        if (!options?.silent) {
          toast.info('Demo Mode: Regenerating kits is disabled in this preview.');
        }
        return;
      }
      const jobIdStr = String(job.id);
      if (kitGenerationInFlightRef.current.has(jobIdStr)) return;

      const cvText = storedResume?.cvText?.trim() || '';
      const pdfBase64 = storedResume?.pdfBase64?.trim() || '';
      if (!cvText && !pdfBase64) {
        if (!options?.silent) {
          toast.info('Upload your CV first to prepare an Application Kit.');
        }
        return;
      }

      kitGenerationInFlightRef.current.add(jobIdStr);
      setKitStatusByJobId((prev) => ({ ...prev, [jobIdStr]: 'generating' }));
      setKitErrorByJobId((prev) => {
        const next = { ...prev };
        delete next[jobIdStr];
        return next;
      });

      const effectiveUserId = auth.currentUser?.uid || accountScope || 'guest';
      const kitId = buildApplicationKitId(effectiveUserId, jobIdStr);
      const existingKit = kitsByJobIdRef.current[jobIdStr];

      try {
        const response = await fetch('/api/application-kit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cvText,
            pdfBase64: !cvText ? pdfBase64 : undefined,
            jobTitle: job.title,
            companyName: job.company_name,
            jobLocation: job.candidate_required_location || '',
            jobUrl: job.url,
            jobDescription: stripHtml(job.description, 8000),
            trackingSystem,
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data?.tailoredResume || !data?.coverLetter) {
          throw new Error(data?.error || 'Could not generate Application Kit.');
        }

        const now = Date.now();
        const nextKit: PreparedApplicationKit = {
          id: existingKit?.id || kitId,
          userId: effectiveUserId,
          jobId: jobIdStr,
          jobTitle: job.title,
          companyName: job.company_name,
          jobLocation: job.candidate_required_location || '',
          jobUrl: job.url,
          ...(job.auto_apply && job.auto_apply_url ? { autoApplyUrl: job.auto_apply_url } : {}),
          ...(job.source ? { source: job.source } : {}),
          ...(typeof fitScore === 'number' ? { fitScore } : {}),
          ...(job.employer_reply_rate ? { employerReplyRate: job.employer_reply_rate } : {}),
          ...(job.employer_reply_speed ? { employerReplySpeed: job.employer_reply_speed } : {}),
          ...(typeof data.medianFormFields === 'number' ? { medianFormFields: data.medianFormFields } : {}),
          cvFingerprint: currentCvFingerprint,
          trackingSystem,
          tailoredResume: data.tailoredResume,
          coverLetter: data.coverLetter,
          qaItems: Array.isArray(data.qaItems) ? data.qaItems : [],
          modelUsed: data.modelUsed || 'gemini-helium',
          ...(existingKit?.appliedAt ? { appliedAt: existingKit.appliedAt } : {}),
          createdAt: existingKit?.createdAt || now,
          updatedAt: now,
        };

        const { kit: savedKit, savedToCloud } = await saveApplicationKit(accountScope, nextKit);
        setKitsByJobId((prev) => ({ ...prev, [jobIdStr]: savedKit }));
        setKitsSyncedToCloud((prev) => prev || savedToCloud);
        setKitStatusByJobId((prev) => ({ ...prev, [jobIdStr]: 'ready' }));
        if (!options?.silent) {
          toast.success(`Apply Kit ready for ${job.company_name}`);
        }
      } catch (err: any) {
        const message = String(err?.message || 'Failed to prepare Application Kit.');
        setKitStatusByJobId((prev) => ({ ...prev, [jobIdStr]: 'error' }));
        setKitErrorByJobId((prev) => ({ ...prev, [jobIdStr]: message }));
        if (!options?.silent) {
          toast.error(message);
        }
      } finally {
        kitGenerationInFlightRef.current.delete(jobIdStr);
      }
    },
    [isDemo, storedResume?.cvText, storedResume?.pdfBase64, accountScope, trackingSystem, currentCvFingerprint]
  );

  // Auto-generate kits for top 3 matched jobs in Jobs for You with bounded concurrency (max 2)
  useEffect(() => {
    if (isDemo) return;
    if (activeMarketTab !== 'for-you') return;
    if (isTailoringDigest || loading) return;
    if (!hasUploadedCv || (!storedResume?.cvText?.trim() && !storedResume?.pdfBase64?.trim())) return;
    if (tailoredJobCards.length === 0) return;

    const topTargets = tailoredJobCards.slice(0, AUTO_PREP_TOP_COUNT);
    const pending = topTargets.filter(({ job }) => {
      const jobIdStr = String(job.id);
      const attemptKey = `${accountScope}:${jobIdStr}:${currentCvFingerprint}`;
      if (autoPrepAttemptedKeysRef.current.has(attemptKey)) return false;
      const existing = kitsByJobIdRef.current[jobIdStr];
      if (existing && existing.cvFingerprint === currentCvFingerprint) return false;
      if (kitGenerationInFlightRef.current.has(jobIdStr)) return false;
      return true;
    });

    if (pending.length === 0) return;

    let cancelled = false;
    pending.forEach(({ job }) => {
      autoPrepAttemptedKeysRef.current.add(`${accountScope}:${String(job.id)}:${currentCvFingerprint}`);
    });

    const runBounded = async () => {
      let cursor = 0;
      const workers = Array.from({ length: Math.min(2, pending.length) }, async () => {
        while (!cancelled && cursor < pending.length) {
          const item = pending[cursor++];
          if (!item) break;
          await generateKitForJob(item.job, item.insight.fitScore, { silent: true });
        }
      });
      await Promise.all(workers);
    };

    runBounded();
    return () => {
      cancelled = true;
    };
  }, [
    activeMarketTab,
    isTailoringDigest,
    loading,
    hasUploadedCv,
    storedResume?.cvText,
    storedResume?.pdfBase64,
    tailoredJobCards,
    accountScope,
    currentCvFingerprint,
    generateKitForJob,
  ]);

  const topKitsProgress = React.useMemo(() => {
    const topSlice = tailoredJobCards.slice(0, AUTO_PREP_TOP_COUNT);
    const total = topSlice.length;
    if (total === 0) return { total: 0, ready: 0, generating: 0, failed: 0 };
    let ready = 0;
    let generating = 0;
    let failed = 0;
    for (const { job } of topSlice) {
      const key = String(job.id);
      const status = kitStatusByJobId[key];
      if (status === 'generating') generating++;
      else if (kitsByJobId[key]) ready++;
      else if (status === 'error') failed++;
    }
    return { total, ready, generating, failed };
  }, [tailoredJobCards, kitStatusByJobId, kitsByJobId]);

  const openApplyKitForJob = (job: MarketJob, fitScore?: number, autoGenerateIfMissing = false) => {
    const ctx: ApplyKitJobContext = {
      id: job.id,
      title: job.title,
      company_name: job.company_name,
      candidate_required_location: job.candidate_required_location,
      url: job.url,
      auto_apply: job.auto_apply,
      auto_apply_url: job.auto_apply_url,
      employer_reply_rate: job.employer_reply_rate,
      employer_reply_speed: job.employer_reply_speed,
      fitScore,
    };
    setActiveDrawerJob(ctx);
    const jobIdStr = String(job.id);
    if (
      autoGenerateIfMissing &&
      hasUploadedCv &&
      !kitsByJobId[jobIdStr] &&
      !kitGenerationInFlightRef.current.has(jobIdStr)
    ) {
      generateKitForJob(job, fitScore, { silent: false });
    }
  };

  const handleUpdateActiveKit = async (
    updates: Partial<Pick<PreparedApplicationKit, 'tailoredResume' | 'coverLetter' | 'qaItems'>>
  ) => {
    if (isDemo) {
      toast.info('Demo Mode is read-only. Changes cannot be saved.');
      return;
    }
    const currentJob = activeDrawerJobRef.current;
    if (!currentJob) return;
    const jobIdStr = String(currentJob.id);
    const existing = kitsByJobIdRef.current[jobIdStr];
    if (!existing) return;
    const { kit: updatedKit, savedToCloud } = await patchApplicationKit(accountScope, existing, updates);
    setKitsByJobId((prev) => ({ ...prev, [jobIdStr]: updatedKit }));
    setKitsSyncedToCloud((prev) => prev || savedToCloud);
  };

  const handleMarkKitApplied = async (kit: PreparedApplicationKit | null, jobCtx: ApplyKitJobContext) => {
    if (isDemo) {
      toast.info('Demo Mode: Creating new applications is restricted in this preview.');
      return;
    }
    const jobIdStr = String(jobCtx.id);
    const matchingCard = tailoredJobCards.find((c) => String(c.job.id) === jobIdStr);
    const sourceJob = matchingCard?.job;
    const fallbackLocation = jobCtx.candidate_required_location || 'Remote';
    const predictedWorkType = sourceJob ? predictWorkType(sourceJob) : undefined;

    onAddToWishlist?.({
      company: jobCtx.company_name,
      position: jobCtx.title,
      location: fallbackLocation,
      ...(predictedWorkType ? { workType: predictedWorkType } : {}),
      status: 'Applied',
      appliedDate: new Date().toISOString().split('T')[0],
      notes: `${
        typeof jobCtx.fitScore === 'number' ? `Jobs for You (${jobCtx.fitScore}% fit)` : 'Jobs for You'
      }${kit ? ' · Apply Kit prepared' : ''}\nJob Link: ${jobCtx.url}`,
    });

    if (kit) {
      const { kit: updatedKit, savedToCloud } = await patchApplicationKit(accountScope, kit, {
        appliedAt: Date.now(),
      });
      setKitsByJobId((prev) => ({ ...prev, [jobIdStr]: updatedKit }));
      setKitsSyncedToCloud((prev) => prev || savedToCloud);
    }
    toast.success(`Marked ${jobCtx.company_name} as Applied`);
  };

  const retryFailedTopKits = () => {
    const topSlice = tailoredJobCards.slice(0, AUTO_PREP_TOP_COUNT);
    for (const { job, insight } of topSlice) {
      const key = String(job.id);
      if (kitStatusByJobId[key] === 'error' && !kitGenerationInFlightRef.current.has(key)) {
        generateKitForJob(job, insight.fitScore, { silent: false });
      }
    }
  };

  const handleRefreshForYou = () => {
    if (isDemo || isTailoringDigest) return;
    if (!hasUploadedCv) {
      setKitsByJobId({});
      setKitStatusByJobId({});
      setKitErrorByJobId({});
      setKitsSyncedToCloud(false);
      autoPrepAttemptedKeysRef.current.clear();
      clearAllApplicationKits(accountScope, auth.currentUser?.uid);
    }
    saveCachedDigest(accountScope, trackingSystem, null);
    setForcePreviewDigest(true);
    runMarketTailoring(marketPrefs, { isAutoScheduled: scheduleEval.isWindowOpen, forceRefresh: true });
  };

  const drawerCvInputRef = useRef<HTMLInputElement>(null);


  const openMarketPreferences = (step: MarketPreferenceStep = 1) => {
    setMarketSettingsInitialStep(step);
    setShowMarketSettings(true);
  };

  const handleDisableAutomation = () => {
    if (isDemo) {
      toast.info('Demo Mode: Changing Job Alert settings is disabled.');
      return;
    }
    const disabledPrefs: MarketPreferences = {
      ...marketPrefs,
      enabled: false,
      updatedAt: marketPrefs.updatedAt || Date.now(),
    };
    setMarketPrefs(disabledPrefs);
    saveMarketPreferences(accountScope, trackingSystem, disabledPrefs);
    setForcePreviewDigest(false);
    setDigestError(null);
    toast.info('Job Alert turned off.');
  };

  const handleToggleAutomationSwitch = () => {
    if (isDemo) {
      toast.info('Demo Mode: Changing Job Alert settings is disabled.');
      return;
    }
    if (marketPrefs.enabled) {
      handleDisableAutomation();
      return;
    }

    if (marketPrefs.updatedAt === 0) {
      openMarketPreferences(1);
      return;
    }

    const enabledPrefs: MarketPreferences = {
      ...marketPrefs,
      enabled: true,
    };
    setMarketPrefs(enabledPrefs);
    saveMarketPreferences(accountScope, trackingSystem, enabledPrefs);
    setDigestError(null);

    const nextSchedule = evaluateReviewSchedule(enabledPrefs, new Date());
    if (nextSchedule.isWindowOpen && (!tailoredDigest || tailoredDigest.tailoredJobs.length === 0)) {
      runMarketTailoring(enabledPrefs, { isAutoScheduled: true, forceRefresh: false });
    }
    toast.success(`Job Alert turned on (${nextSchedule.scheduleSummary}).`);
  };

  const handleSaveMarketPreferences = (
    nextPrefs: MarketPreferences,
    options: { syncToolbarFilters: boolean; previewImmediately: boolean }
  ) => {
    if (isDemo) {
      toast.info('Demo Mode: Saving preferences is disabled in this preview.');
      setShowMarketSettings(false);
      return;
    }
    setMarketPrefs(nextPrefs);
    saveMarketPreferences(accountScope, trackingSystem, nextPrefs);
    setShowMarketSettings(false);
    setDigestError(null);

    if (options.syncToolbarFilters) {
      setContinentFilter(nextPrefs.continent);
      setCountryFilter(nextPrefs.country);
      setCityFilter(nextPrefs.city);
      setTypeFilter(nextPrefs.targetRole);
      setDateFilter(nextPrefs.datePosted);
      setNewGradFilter(trackingSystem === 'industry' ? nextPrefs.newGradOnly : false);
    }

    const nextSchedule = evaluateReviewSchedule(nextPrefs, new Date());
    if (!nextPrefs.enabled) {
      setForcePreviewDigest(false);
      toast.info('Job Alert turned off.');
      return;
    }

    setActiveMarketTab('for-you');

    if (options.previewImmediately || nextSchedule.isWindowOpen) {
      setForcePreviewDigest(true);
      toast.success(`Job Alert active (${nextSchedule.scheduleSummary}).`);
      runMarketTailoring(nextPrefs, { isAutoScheduled: nextSchedule.isWindowOpen, forceRefresh: true });
    } else {
      setForcePreviewDigest(false);
      toast.success(`Job Alert scheduled for ${nextSchedule.scheduleSummary}.`);
    }
  };

  const copySharePayload = async (text: string, field: 'all' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast.success(field === 'all' ? 'Copied message and link!' : 'Link copied!');
      window.setTimeout(() => {
        setCopiedField((curr) => (curr === field ? null : curr));
      }, 2000);
    } catch {
      toast.error('Clipboard access denied. Please copy the text manually.');
    }
  };

  const handleOpenShareResults = () => {
    const locationLabel =
      cityFilter && countryFilter
        ? `${cityFilter}, ${countryFilter}`
        : countryFilter || (continentFilter === 'Remote' ? 'Remote' : continentFilter) || '';
    const roleLabel = typeFilter ? getRoleLabel(typeFilter, trackingSystem) : undefined;
    const url = buildSharedMarketUrl({
      system: trackingSystem,
      q: searchTerm,
      continent: continentFilter,
      country: countryFilter,
      city: cityFilter,
      role: typeFilter,
      date: dateFilter,
      newGrad: trackingSystem === 'industry' ? newGradFilter : false,
    });
    const message = buildMarketResultsShareBrief({
      resultCount: processedJobs.length,
      system: trackingSystem,
      roleLabel,
      q: searchTerm,
      locationLabel,
      url,
    });
    setCopiedField(null);
    setShareModal({
      mode: 'results',
      title: 'Share Jobs',
      url,
      message,
    });
  };

  const handleOpenShareJob = (job: MarketJob) => {
    const locationStr = job.candidate_required_location
      ? job.candidate_required_location
      : job.parsed_location?.city
      ? `${job.parsed_location.city}, ${job.parsed_location.country}`
      : '';
    const url = buildSharedMarketUrl({
      system: trackingSystem,
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.company_name,
    });
    const message = buildJobShareBrief({
      jobTitle: job.title,
      companyName: job.company_name,
      location: locationStr,
      url,
    });
    setCopiedField(null);
    setShareModal({
      mode: 'job',
      title: 'Share Opportunity',
      url,
      message,
    });
  };

  return (
    <div className="relative w-full flex-1 flex flex-col min-h-0">
      <div className="bg-white px-2.5 pt-2.5 pb-0 sm:px-3.5 sm:pt-3.5 sm:pb-0 rounded-xl border border-[#efefef] shadow-2xs w-full flex-1 min-h-0 flex flex-col relative overflow-hidden">
        <CollapsibleTabsHeader className="pb-2.5 relative z-40">
        <div className="shrink-0 @container">
          <div className="flex flex-wrap @[680px]:flex-nowrap items-center justify-between gap-2.5 @[680px]:gap-2 @[960px]:gap-3 w-full min-w-0">
            <SlidingTabs<'market' | 'for-you'>
              value={activeMarketTab}
              onChange={(tab) => setActiveMarketTab(tab)}
              useTabRoles
              ariaLabel="Job Market views"
              className="shrink-0"
              tabClassName="px-3 @[860px]:px-4"
              items={[
                { id: 'market', label: 'Job Market' },
                {
                  id: 'for-you',
                  label: 'Jobs for You',
                  badge:
                    marketPrefs.enabled && tailoredJobCards.length > 0 ? (
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-[4px] bg-[#e8f1ff] text-[#0068f9] leading-none">
                        {tailoredJobCards.length}
                      </span>
                    ) : undefined,
                },
              ]}
            />

            {activeMarketTab === 'market' ? (
              <div className="flex flex-wrap @[680px]:flex-nowrap items-center gap-2 @[680px]:gap-1.5 @[960px]:gap-2 @[1120px]:gap-2.5 w-full @[680px]:w-auto @[680px]:flex-1 @[680px]:justify-end min-w-0">
                {/* All Locations - auto-reduces width to fit */}
                <div className="min-w-[110px] flex-1 @[680px]:min-w-0 @[680px]:flex-initial @[680px]:shrink z-50">
                  <NestedLocationMenu
                    locationTree={locationTree}
                    continentFilter={continentFilter}
                    countryFilter={countryFilter}
                    cityFilter={cityFilter}
                    onSelectContinent={setContinentFilter}
                    onSelectCountry={setCountryFilter}
                    onSelectCity={setCityFilter}
                    onSelectLocation={(loc) => {
                      setContinentFilter(loc.continent);
                      setCountryFilter(loc.country);
                      setCityFilter(loc.city);
                    }}
                    compactToolbar
                  />
                </div>

                {/* All Roles (includes New Grad for Industry Seekr) */}
                <div className="min-w-[110px] flex-1 @[680px]:min-w-0 @[680px]:flex-initial @[680px]:shrink z-50">
                  <NestedRoleMenu
                    roleCategories={getRoleCategories(trackingSystem)}
                    typeFilter={typeFilter}
                    onSelectType={setTypeFilter}
                    showNewGradOption={trackingSystem === 'industry'}
                    newGradFilter={newGradFilter}
                    onToggleNewGrad={() => setNewGradFilter(prev => !prev)}
                    onClearNewGrad={() => setNewGradFilter(false)}
                    compactToolbar
                  />
                </div>

                {/* Date Posted - auto-reduces width to fit */}
                <div className="min-w-[110px] flex-1 @[680px]:min-w-0 @[680px]:flex-initial @[680px]:shrink z-50">
                  <DateFilterMenu
                    dateFilter={dateFilter}
                    onSelectDate={setDateFilter}
                    compactToolbar
                  />
                </div>

                {/* Expandable Search Box - fluid width that auto-reduces on medium screens and expands on wider screens */}
                <div
                  className="flex items-center w-full @[680px]:w-auto @[680px]:flex-1 @[680px]:min-w-[84px] @[680px]:max-w-[260px] @[1180px]:max-w-[300px] shrink-0 @[680px]:shrink"
                  ref={searchContainerRef}
                >
                  <ExpandableSearchInput
                    fluid
                    value={searchTerm}
                    onChange={(val) => {
                      setSearchTerm(val);
                      if (trackingSystem === 'academic') {
                        setShowSearchHistory(true);
                      }
                    }}
                    placeholder={trackingSystem === 'academic' ? 'Search university' : 'Search market'}
                    onFocus={() => {
                      if (trackingSystem === 'academic') {
                        setShowSearchHistory(true);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && trackingSystem === 'academic' && searchTerm.trim()) {
                        recordAcademicSearch(searchTerm, 1);
                        setShowSearchHistory(false);
                      }
                    }}
                    onCollapse={() => {
                      if (trackingSystem === 'academic' && searchTerm.trim().length >= 2) {
                        recordAcademicSearch(searchTerm);
                      }
                      setShowSearchHistory(false);
                    }}
                    onClear={() => {
                      if (trackingSystem === 'academic') {
                        setShowSearchHistory(true);
                      }
                    }}
                  >
                    {/* Search History Dropdown — rendered strictly when saved history matches exist */}
                    {showSearchHistory && trackingSystem === 'academic' && filteredSearchHistory.length > 0 && (
                      <div className="absolute right-0 top-full mt-1.5 w-[max(100%,280px)] max-w-[calc(100vw-32px)] bg-white border border-[#efefef] rounded-2xl shadow-xl z-[100] overflow-hidden origin-top-right animate-in fade-in-80 zoom-in-95 duration-150">
                        <div className="flex items-center justify-between px-3 py-2 border-b border-[#f0f0f0] bg-slate-50/70">
                          <span className="text-xs font-semibold text-[#777c86]">
                            Search History
                          </span>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              clearAcademicSearchHistory();
                            }}
                            className="text-[11px] font-medium text-[#777c86] hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>

                        <div className="max-h-[220px] overflow-y-auto p-1.5 flex flex-col gap-0.5 custom-scrollbar">
                          {filteredSearchHistory.map((term) => (
                            <div
                              key={term}
                              className="w-full flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-[10px] hover:bg-[#faf9f7] transition-colors group"
                            >
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  setSearchTerm(term);
                                  recordAcademicSearch(term, 1);
                                  setShowSearchHistory(false);
                                }}
                                className="flex-1 min-w-0 flex items-center text-left text-[13px] cursor-pointer"
                              >
                                <span className="text-[#121722] font-medium truncate group-hover:text-[#0068f9] transition-colors">
                                  {term}
                                </span>
                              </button>
                              <button
                                type="button"
                                aria-label={`Remove ${term} from search history`}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeAcademicSearchItem(term);
                                }}
                                className="p-1 rounded-[6px] text-[#a5a5a5] hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-[opacity,color,background-color] duration-150 cursor-pointer shrink-0"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </ExpandableSearchInput>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 text-xs ml-auto shrink-0">
                <button
                  type="button"
                  id="job-market-settings-btn"
                  onClick={() => openMarketPreferences(1)}
                  className="h-[38px] px-3.5 rounded-lg border border-[#efefef] bg-white hover:bg-[#faf9f7] text-[13px] font-medium text-[#121722] shadow-2xs transition-colors cursor-pointer"
                >
                  Job Alert
                </button>
                {marketPrefs.updatedAt > 0 && (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={marketPrefs.enabled}
                    aria-label="Toggle Job Alert"
                    title={marketPrefs.enabled ? 'Turn off Job Alert' : 'Turn on Job Alert'}
                    onClick={handleToggleAutomationSwitch}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      marketPrefs.enabled ? 'bg-[#0068f9]' : 'bg-[#d9dce3]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        marketPrefs.enabled ? 'translate-x-4.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Shared Link Context Banner */}
          {initialSharedTarget && (
            <div className="mt-3.5 px-4 py-2.5 bg-[#f5f9ff] border border-[#0068f9]/20 rounded-xl flex items-center justify-between gap-2 text-xs text-[#121722] animate-in fade-in duration-200">
              <div className="flex items-center gap-2 min-w-0">
                <Link2 size={14} className="text-[#0068f9] shrink-0" />
                <span className="truncate font-medium">
                  {matchedSharedJob
                    ? `${matchedSharedJob.title} at ${matchedSharedJob.company_name}`
                    : initialSharedTarget.jobTitle && initialSharedTarget.companyName
                    ? `${initialSharedTarget.jobTitle} at ${initialSharedTarget.companyName}`
                    : 'Showing shared Job Market selection'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {matchedSharedJob?.url && (
                  <a
                    href={matchedSharedJob.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0068f9] hover:bg-[#024bb1] text-white text-[11px] font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Open Position</span>
                    <ExternalLink size={11} />
                  </a>
                )}
                <button
                  type="button"
                  aria-label="Close shared banner"
                  title="Close"
                  onClick={() => {
                    setSearchTerm('');
                    setContinentFilter('');
                    setCountryFilter('');
                    setCityFilter('');
                    setTypeFilter('');
                    setDateFilter('');
                    setNewGradFilter(false);
                    onClearSharedTarget?.();
                  }}
                  className="p-1 rounded-md text-[#0068f9]/70 hover:text-[#0068f9] hover:bg-[#0068f9]/10 transition-colors cursor-pointer shrink-0"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
        </CollapsibleTabsHeader>

        <div className="relative flex-1 min-h-0 flex flex-col">
        <div
          ref={jobsScrollRef}
          onScroll={(e) => {
            const scrolled = e.currentTarget.scrollTop > 2;
            setIsScrolledFromTop((prev) => (prev === scrolled ? prev : scrolled));
          }}
          className="flex-1 min-h-0 overflow-y-auto bg-transparent relative z-0 isolate custom-scrollbar"
        >
        {loading && !(isDemo && activeMarketTab === 'for-you') ? (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-[#777c86]">
            <Loader2 className="animate-spin mb-3 text-[#0068f9]" size={32} />
            <p className="text-sm font-medium">Fetching live market data...</p>
          </div>
        ) : error && !(isDemo && activeMarketTab === 'for-you') ? (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-red-500">
            <p className="text-sm font-medium bg-red-50 border border-red-100 p-4 rounded-lg">{error}</p>
          </div>
        ) : activeMarketTab === 'for-you' ? (
          /* Dedicated Automated "Jobs for You" Workspace (separate from Main Job Market) */
          <div className="h-full space-y-4">
            {!marketPrefs.enabled ? (
              <div className="h-full min-h-[260px] flex items-center justify-center">
                <NoDataState
                  icon="/icons/crunch.svg"
                  title={marketPrefs.updatedAt > 0 ? 'Job Alert is off' : 'Job Alert is not set'}
                  description={
                    marketPrefs.updatedAt > 0
                      ? 'Turn on Job Alert to receive tailored matches'
                      : 'Set up Job Alert to receive tailored matches'
                  }
                />
              </div>
            ) : (
              <>
                <div className="px-3.5 py-2 rounded-lg bg-[#f5f9ff] border border-[#0068f9]/15 flex flex-col gap-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#121722] truncate min-w-0">
                      {isDemo
                        ? 'Demo preview · Product Designer persona'
                        : `Job Alert scheduled for ${scheduleEval.scheduleSummary}`}
                    </span>
                    <div className="flex items-center gap-2.5 text-[11px] tabular-nums whitespace-nowrap shrink-0">
                      {!isTailoringDigest && topKitsProgress.total > 0 && hasUploadedCv && (
                        <>
                          {topKitsProgress.generating > 0 ? (
                            <span className="inline-flex items-center gap-1.5 text-[#0068f9] font-medium">
                              <Loader2 size={11} className="animate-spin" />
                              <span>
                                Preparing {topKitsProgress.ready + 1} of {topKitsProgress.total} top kits…
                              </span>
                            </span>
                          ) : null}
                          {topKitsProgress.failed > 0 && topKitsProgress.generating === 0 && (
                            <button
                              type="button"
                              onClick={retryFailedTopKits}
                              className="font-semibold text-rose-700 hover:underline cursor-pointer"
                            >
                              Retry {topKitsProgress.failed} failed
                            </button>
                          )}
                        </>
                      )}
                      {!isDemo && (
                        <button
                          type="button"
                          disabled={isTailoringDigest}
                          onClick={handleRefreshForYou}
                          className="h-7 px-2.5 rounded-md border border-[#0068f9]/25 bg-white hover:bg-[#e8f1ff] text-[#0068f9] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-50"
                        >
                          <RefreshCw size={11} className={isTailoringDigest ? 'animate-spin' : ''} />
                          <span>Refresh</span>
                        </button>
                      )}
                    </div>
                  </div>
                  {digestError && (
                    <div className="pt-1.5 border-t border-[#0068f9]/15 flex flex-wrap items-center justify-between gap-2 text-rose-700">
                      <span>{digestError}</span>
                      <button
                        type="button"
                        disabled={isTailoringDigest}
                        onClick={() => runMarketTailoring(marketPrefs, { isAutoScheduled: scheduleEval.isWindowOpen, forceRefresh: true })}
                        className="font-semibold text-rose-800 hover:underline cursor-pointer shrink-0 disabled:opacity-50"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                </div>

                {isTailoringDigest ? (
                  <div className="min-h-[220px] flex flex-col items-center justify-center gap-2.5 text-xs text-[#777c86] py-8">
                    <Loader2 size={24} className="animate-spin text-[#0068f9]" />
                    <span>AI is matching with your preferences...</span>
                  </div>
                ) : tailoredJobCards.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3 pb-14 sm:pb-16">
                  {tailoredJobCards.map(({ job, insight }) => {
                    const tailoredMenuId = `tailored-${job.id}`;
                    const isCardMenuOpen = openCardMenuId === tailoredMenuId;
                    const isSharedHighlight = highlightedSharedJobId === job.id;
                    const displaySalary =
                      (job.salary && job.salary.trim()) ||
                      (insight.extractedCompensation &&
                      insight.extractedCompensation.toLowerCase() !== 'not specified'
                        ? insight.extractedCompensation
                        : '');

                    const jobKey = String(job.id);
                    const kit = hasUploadedCv ? kitsByJobId[jobKey] : undefined;
                    const kitState = hasUploadedCv
                      ? kitStatusByJobId[jobKey] || (kit ? 'ready' : 'idle')
                      : 'idle';
                    const isKitReady = Boolean(kit);
                    const isKitGenerating = kitState === 'generating';
                    const isKitApplied = Boolean(kit?.appliedAt);

                    return (
                      <div
                        key={tailoredMenuId}
                        onClick={() => openApplyKitForJob(job, hasUploadedCv ? insight.fitScore : undefined, !isKitReady && hasUploadedCv)}
                        className={`bg-[#faf9f7] rounded-xl p-5 hover:border-[#0068f9]/30 hover:shadow-md transition-[border-color,box-shadow] duration-150 flex flex-col h-full group relative w-full border cursor-pointer ${
                          isCardMenuOpen ? 'z-40' : 'hover:z-30 focus-within:z-30'
                        } ${
                          isSharedHighlight ? 'border-[#0068f9]/50 ring-1 ring-[#0068f9]/25 bg-[#f5f9ff]/40' : 'border-[#efefef]'
                        }`}
                      >
                        <div className="flex items-start justify-between w-full mb-3 gap-3">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <CompanyLogo
                              src={job.company_logo}
                              alt={`${job.company_name} logo`}
                              wrapperClassName="w-11 h-11 rounded-lg overflow-hidden border border-[#efefef] shrink-0 bg-white flex items-center justify-center shadow-xs"
                              fallbackClassName="w-11 h-11 rounded-lg border border-[#efefef] bg-[#faf9f7] shrink-0 flex items-center justify-center text-[#a5a5a5] shadow-xs"
                              iconSize={20}
                            />
                            <JobCardNameWithTooltip
                              title={job.title}
                              companyName={job.company_name}
                              href={job.url}
                              locationText={
                                job.candidate_required_location ||
                                (job.parsed_location?.city
                                  ? `${job.parsed_location.city}, ${job.parsed_location.country}`
                                  : job.parsed_location?.country || '')
                              }
                              onClick={() => {
                                if (trackingSystem === 'academic' && searchTerm.trim()) {
                                  recordAcademicSearch(searchTerm, 1);
                                }
                              }}
                            />
                          </div>

                          <div className="shrink-0 z-20 flex items-center gap-1.5">
                            {hasUploadedCv && (
                              <div className={`px-2.5 py-1 rounded-[4px] text-xs font-bold border flex items-center gap-1 shadow-2xs shrink-0 ${
                                insight.fitScore >= 85
                                  ? 'bg-[#e8f1ff] text-[#0068f9] border-[#0068f9]/25'
                                  : insight.fitScore >= 70
                                  ? 'bg-blue-50 text-[#0068f9] border-blue-200'
                                  : 'bg-neutral-50 text-[#777c86] border-[#efefef]'
                              }`}>
                                <Sparkles size={11} className={insight.fitScore >= 70 ? 'text-current' : 'text-[#a5a5a5]'} />
                                <span>{insight.fitScore}%</span>
                              </div>
                            )}

                            <div data-card-menu className="relative">
                              <button
                                type="button"
                                aria-label={`Actions for ${job.title}`}
                                aria-haspopup="menu"
                                aria-expanded={isCardMenuOpen}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setOpenCardMenuId((prev) => (prev === tailoredMenuId ? null : tailoredMenuId));
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068f9]"
                              >
                                <MoreVertical size={16} />
                              </button>

                              {isCardMenuOpen && (
                                <div
                                  role="menu"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }}
                                  className="absolute right-0 top-full mt-1.5 w-max bg-white border border-[#efefef] rounded-2xl shadow-xl z-50 p-1.5 space-y-0.5 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150"
                                >
                                  {onSendToEvaluator && (
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setOpenCardMenuId(null);
                                        const cleanDescription = stripHtml(job.description, 12000);
                                        const locationStr = job.candidate_required_location
                                          ? job.candidate_required_location
                                          : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : '');
                                        const formattedJd = [
                                          `Job Title: ${job.title}`,
                                          `Company: ${job.company_name}`,
                                          locationStr ? `Location: ${locationStr}` : '',
                                          job.job_type ? `Job Type: ${job.job_type}` : '',
                                          job.url ? `Job Link: ${job.url}` : '',
                                          '',
                                          'Job Description:',
                                          cleanDescription,
                                        ]
                                          .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
                                          .join('\n');

                                        const matchedRole = matchEvaluatorRole(
                                          {
                                            title: job.title,
                                            category: job.category,
                                            tags: job.tags,
                                            description: cleanDescription,
                                          },
                                          trackingSystem
                                        );

                                        onSendToEvaluator({
                                          jobDescription: formattedJd,
                                          targetRole: matchedRole,
                                          jobTitle: job.title,
                                          companyName: job.company_name,
                                          jobUrl: job.url,
                                        });
                                      }}
                                      className="seekr-evaluate-match-item w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                                    >
                                      <span className="seekr-evaluate-match-text">Evaluate Match</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      if (isDemo) {
                                        toast.info('Demo Mode: Creating new applications is restricted in this preview.');
                                        return;
                                      }
                                      const predictedWorkType = predictWorkType(job);
                                      const fallbackLocation = job.candidate_required_location
                                        ? job.candidate_required_location
                                        : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : 'Remote');

                                      onAddToWishlist?.({
                                        company: job.company_name,
                                        position: job.title,
                                        location: fallbackLocation,
                                        ...(predictedWorkType ? { workType: predictedWorkType } : {}),
                                        ...(displaySalary ? { salary: displaySalary } : {}),
                                        status: 'Applied',
                                        appliedDate: new Date().toISOString().split('T')[0],
                                        notes: `${hasUploadedCv ? `Jobs for You (${insight.fitScore}% fit)` : 'Jobs for You'}${insight.tailoredReason ? `\nWhy match: ${insight.tailoredReason}` : ''}\nJob Link: ${job.url}\n\nDescription:\n${stripHtml(job.description)}`
                                      });
                                    }}
                                    className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                                  >
                                    <span>Add to Applied</span>
                                  </button>

                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      if (isDemo) {
                                        toast.info('Demo Mode: Creating new applications is restricted in this preview.');
                                        return;
                                      }
                                      const predictedWorkType = predictWorkType(job);
                                      const fallbackLocation = job.candidate_required_location
                                        ? job.candidate_required_location
                                        : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : 'Remote');

                                      onAddToWishlist?.({
                                        company: job.company_name,
                                        position: job.title,
                                        location: fallbackLocation,
                                        ...(predictedWorkType ? { workType: predictedWorkType } : {}),
                                        ...(displaySalary ? { salary: displaySalary } : {}),
                                        status: 'Wishlist',
                                        notes: `${hasUploadedCv ? `Jobs for You (${insight.fitScore}% fit)` : 'Jobs for You'}${insight.tailoredReason ? `\nWhy match: ${insight.tailoredReason}` : ''}\nJob Link: ${job.url}\n\nDescription:\n${stripHtml(job.description)}`
                                      });
                                    }}
                                    className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                                  >
                                    <span>Add to Wishlist</span>
                                  </button>

                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleOpenShareJob(job);
                                    }}
                                    className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                                  >
                                    <span>Share</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Why match? insight */}
                        {insight.tailoredReason && (
                          <div className="mb-3 z-10 relative">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0068f9] mb-1">
                              Why match?
                            </span>
                            <p className="text-xs text-[#525866] leading-relaxed">
                              {insight.tailoredReason}
                            </p>
                          </div>
                        )}

                        {insight.extractedRequirements.length > 0 && (
                          <div className="mb-3 flex flex-wrap items-center gap-1.5 z-10 relative">
                            {insight.extractedRequirements.slice(0, 3).map((req) => (
                              <span
                                key={req}
                                className="text-[10px] font-semibold bg-[#e8f1ff] text-[#0068f9] px-2 py-0.5 rounded-[4px] border border-[#0068f9]/15"
                              >
                                {req}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Job metadata tags (New Grad, Sponsorship) */}
                        {job.tags && (job.tags.includes('new-grad') || job.tags.some(t => t.includes('sponsorship') || t.includes('citizen'))) && (
                          <div className="mb-3 flex flex-wrap items-center gap-1.5 z-10 relative">
                            {job.tags.includes('new-grad') && (
                              <span className="text-[10px] font-semibold bg-[#f4f5f6] text-[#525866] px-2 py-0.5 rounded-[4px] border border-[#efefef]">
                                New Grad
                              </span>
                            )}
                            {job.tags.some(t => t.includes('offers sponsorship')) && (
                              <span className="text-[10px] font-semibold bg-[#e8f1ff] text-[#0068f9] px-2 py-0.5 rounded-[4px] border border-[#0068f9]/20">
                                Sponsorship Available
                              </span>
                            )}
                            {job.tags.some(t => t.includes('does not offer sponsorship')) && (
                              <span className="text-[10px] font-medium bg-[#f4f5f6] text-[#777c86] px-2 py-0.5 rounded-[4px] border border-[#efefef]">
                                No Sponsorship
                              </span>
                            )}
                            {job.tags.some(t => t.includes('citizen')) && (
                              <span className="text-[10px] font-medium bg-[#fffae6] text-[#172b4d] px-2 py-0.5 rounded-[4px] border border-[#ffe380]">
                                US Citizen Only
                              </span>
                            )}
                          </div>
                        )}

                        <div className="mt-auto space-y-2">
                          <div className="flex items-center gap-2 text-xs text-[#777c86]">
                            <MapPin size={14} className="shrink-0" />
                            <span className="truncate">{job.candidate_required_location || insight.extractedWorkModel || 'Remote'}</span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                            <div className="flex items-center gap-2 text-xs text-[#777c86] shrink-0">
                              <Clock size={14} className="shrink-0" />
                              <span>{(() => {
                                const ts = parseJobDate(job.publication_date);
                                return isNaN(ts) ? 'Recently' : new Date(ts).toLocaleDateString();
                              })()}</span>
                            </div>
                            {displaySalary && (
                              <span className="text-xs font-semibold text-[#0068f9] bg-[#e8f1ff] px-2 py-0.5 rounded-[4px] break-words">
                                {displaySalary}
                              </span>
                            )}
                          </div>
                          {(job.employer_reply_rate || job.employer_reply_speed || (job.auto_apply && job.auto_apply_url)) && (
                            <div className="pt-2 border-t border-[#efefef] flex items-center justify-between gap-2 text-[11px]">
                              {(job.employer_reply_rate || job.employer_reply_speed) ? (
                                <div className="flex items-center gap-1.5 min-w-0 text-[#525866] font-medium tabular-nums truncate">
                                  {job.employer_reply_rate && (
                                    <span className="text-[#0068f9] font-semibold">
                                      {job.employer_reply_rate} reply
                                    </span>
                                  )}
                                  {job.employer_reply_rate && job.employer_reply_speed && (
                                    <span aria-hidden="true" className="text-[#c4c8d0]">·</span>
                                  )}
                                  {job.employer_reply_speed && (
                                    <span className="truncate">~{formatReplySpeed(job.employer_reply_speed)} avg</span>
                                  )}
                                </div>
                              ) : (
                                <span />
                              )}
                              {job.auto_apply && job.auto_apply_url && (
                                <a
                                  href={job.auto_apply_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`Auto Apply to ${job.title} at ${job.company_name} on Haystack`}
                                  className="relative z-20 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0068f9] hover:text-[#0052cc] hover:underline whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068f9] rounded-sm"
                                >
                                  <Zap size={11} className="shrink-0" />
                                  <span>Auto Apply</span>
                                  <ExternalLink size={10} className="shrink-0 opacity-80" />
                                </a>
                              )}
                            </div>
                          )}

                          {/* Application Kit Readiness & Drawer Trigger */}
                          <div className="pt-2.5 border-t border-[#efefef] flex items-center justify-between gap-2 relative z-20">
                            <div className="min-w-0 text-[11px] tabular-nums truncate">
                              {isKitGenerating ? (
                                <span className="inline-flex items-center gap-1 text-[#0068f9] font-medium">
                                  <Loader2 size={11} className="animate-spin shrink-0" />
                                  <span>Preparing...</span>
                                </span>
                              ) : isKitApplied ? (
                                <span className="text-[#0068f9] font-semibold">
                                  Applied
                                </span>
                              ) : kitState === 'error' ? (
                                <span className="text-rose-700 font-medium">Failed</span>
                              ) : (
                                <span className="text-[#121722] font-semibold">
                                  Ready for Review
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                openApplyKitForJob(job, hasUploadedCv ? insight.fitScore : undefined, !isKitReady && hasUploadedCv);
                              }}
                              className="h-7 px-2.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.97] bg-[#0068f9] hover:bg-[#024bb1] text-white"
                            >
                              <FileText size={11} className="shrink-0" />
                              <span>View CV & Letter</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : digestError && fallbackAlertJobs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3 pb-14 sm:pb-16">
                  {fallbackAlertJobs.map((job) => {
                    const fallbackMenuId = `for-you-fallback-${job.id}`;
                    const isCardMenuOpen = openCardMenuId === fallbackMenuId;
                    const isSharedHighlight = highlightedSharedJobId === job.id;

                    return (
                      <div
                        key={fallbackMenuId}
                        onClick={() => openApplyKitForJob(job, undefined, !kitsByJobId[String(job.id)] && hasUploadedCv)}
                        className={`bg-[#faf9f7] rounded-xl p-5 hover:border-[#0068f9]/30 hover:shadow-md transition-[border-color,box-shadow] duration-150 flex flex-col h-full group relative w-full border cursor-pointer ${
                          isCardMenuOpen ? 'z-40' : 'hover:z-30 focus-within:z-30'
                        } ${
                          isSharedHighlight ? 'border-[#0068f9]/50 ring-1 ring-[#0068f9]/25 bg-[#f5f9ff]/40' : 'border-[#efefef]'
                        }`}
                      >

                        <div className="flex items-start justify-between w-full mb-3 gap-3">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <CompanyLogo
                              src={job.company_logo}
                              alt={`${job.company_name} logo`}
                              wrapperClassName="w-11 h-11 rounded-lg overflow-hidden border border-[#efefef] shrink-0 bg-white flex items-center justify-center shadow-xs"
                              fallbackClassName="w-11 h-11 rounded-lg border border-[#efefef] bg-[#faf9f7] shrink-0 flex items-center justify-center text-[#a5a5a5] shadow-xs"
                              iconSize={20}
                            />
                            <JobCardNameWithTooltip
                              title={job.title}
                              companyName={job.company_name}
                              href={job.url}
                              locationText={
                                job.candidate_required_location ||
                                (job.parsed_location?.city
                                  ? `${job.parsed_location.city}, ${job.parsed_location.country}`
                                  : job.parsed_location?.country || '')
                              }
                              onClick={() => {
                                if (trackingSystem === 'academic' && searchTerm.trim()) {
                                  recordAcademicSearch(searchTerm, 1);
                                }
                              }}
                            />
                          </div>

                          <div className="shrink-0 z-20 flex items-center gap-1.5">
                            <div data-card-menu className="relative">
                              <button
                                type="button"
                                aria-label={`Actions for ${job.title}`}
                                aria-haspopup="menu"
                                aria-expanded={isCardMenuOpen}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setOpenCardMenuId((prev) => (prev === fallbackMenuId ? null : fallbackMenuId));
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068f9]"
                              >
                                <MoreVertical size={16} />
                              </button>

                              {isCardMenuOpen && (
                                <div
                                  role="menu"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                  }}
                                  className="absolute right-0 top-full mt-1.5 w-max bg-white border border-[#efefef] rounded-2xl shadow-xl z-50 p-1.5 space-y-0.5 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150"
                                >
                                  {onSendToEvaluator && (
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setOpenCardMenuId(null);
                                        const cleanDescription = stripHtml(job.description, 12000);
                                        const locationStr = job.candidate_required_location
                                          ? job.candidate_required_location
                                          : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : '');
                                        const formattedJd = [
                                          `Job Title: ${job.title}`,
                                          `Company: ${job.company_name}`,
                                          locationStr ? `Location: ${locationStr}` : '',
                                          job.job_type ? `Job Type: ${job.job_type}` : '',
                                          job.url ? `Job Link: ${job.url}` : '',
                                          '',
                                          'Job Description:',
                                          cleanDescription,
                                        ]
                                          .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
                                          .join('\n');

                                        const matchedRole = matchEvaluatorRole(
                                          {
                                            title: job.title,
                                            category: job.category,
                                            tags: job.tags,
                                            description: cleanDescription,
                                          },
                                          trackingSystem
                                        );

                                        onSendToEvaluator({
                                          jobDescription: formattedJd,
                                          targetRole: matchedRole,
                                          jobTitle: job.title,
                                          companyName: job.company_name,
                                          jobUrl: job.url,
                                        });
                                      }}
                                      className="seekr-evaluate-match-item w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                                    >
                                      <span className="seekr-evaluate-match-text">Evaluate Match</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      if (isDemo) {
                                        toast.info('Demo Mode: Creating new applications is restricted in this preview.');
                                        return;
                                      }
                                      const predictedWorkType = predictWorkType(job);
                                      const fallbackLocation = job.candidate_required_location
                                        ? job.candidate_required_location
                                        : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : 'Remote');

                                      onAddToWishlist?.({
                                        company: job.company_name,
                                        position: job.title,
                                        location: fallbackLocation,
                                        ...(predictedWorkType ? { workType: predictedWorkType } : {}),
                                        ...(job.salary ? { salary: job.salary } : {}),
                                        status: 'Applied',
                                        appliedDate: new Date().toISOString().split('T')[0],
                                        notes: `Jobs for You\nJob Link: ${job.url}\n\nDescription:\n${stripHtml(job.description)}`
                                      });
                                    }}
                                    className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                                  >
                                    <span>Add to Applied</span>
                                  </button>

                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      if (isDemo) {
                                        toast.info('Demo Mode: Creating new applications is restricted in this preview.');
                                        return;
                                      }
                                      const predictedWorkType = predictWorkType(job);
                                      const fallbackLocation = job.candidate_required_location
                                        ? job.candidate_required_location
                                        : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : 'Remote');

                                      onAddToWishlist?.({
                                        company: job.company_name,
                                        position: job.title,
                                        location: fallbackLocation,
                                        ...(predictedWorkType ? { workType: predictedWorkType } : {}),
                                        ...(job.salary ? { salary: job.salary } : {}),
                                        status: 'Wishlist',
                                        notes: `Jobs for You\nJob Link: ${job.url}\n\nDescription:\n${stripHtml(job.description)}`
                                      });
                                    }}
                                    className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                                  >
                                    <span>Add to Wishlist</span>
                                  </button>

                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenCardMenuId(null);
                                      handleOpenShareJob(job);
                                    }}
                                    className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                                  >
                                    <span>Share</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {job.tags && (job.tags.includes('new-grad') || job.tags.some(t => t.includes('sponsorship') || t.includes('citizen'))) && (
                          <div className="mb-3 flex flex-wrap items-center gap-1.5 z-10 relative">
                            {job.tags.includes('new-grad') && (
                              <span className="text-[10px] font-semibold bg-[#f4f5f6] text-[#525866] px-2 py-0.5 rounded-[4px] border border-[#efefef]">
                                New Grad
                              </span>
                            )}
                            {job.tags.some(t => t.includes('offers sponsorship')) && (
                              <span className="text-[10px] font-semibold bg-[#e8f1ff] text-[#0068f9] px-2 py-0.5 rounded-[4px] border border-[#0068f9]/20">
                                Sponsorship Available
                              </span>
                            )}
                            {job.tags.some(t => t.includes('does not offer sponsorship')) && (
                              <span className="text-[10px] font-medium bg-[#f4f5f6] text-[#777c86] px-2 py-0.5 rounded-[4px] border border-[#efefef]">
                                No Sponsorship
                              </span>
                            )}
                            {job.tags.some(t => t.includes('citizen')) && (
                              <span className="text-[10px] font-medium bg-[#fffae6] text-[#172b4d] px-2 py-0.5 rounded-[4px] border border-[#ffe380]">
                                US Citizen Only
                              </span>
                            )}
                          </div>
                        )}

                        <div className="mt-auto space-y-2">
                          <div className="flex items-center gap-2 text-xs text-[#777c86]">
                            <MapPin size={14} className="shrink-0" />
                            <span className="truncate">{job.candidate_required_location || 'Remote'}</span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                            <div className="flex items-center gap-2 text-xs text-[#777c86] shrink-0">
                              <Clock size={14} className="shrink-0" />
                              <span>{(() => {
                                const ts = parseJobDate(job.publication_date);
                                return isNaN(ts) ? 'Recently' : new Date(ts).toLocaleDateString();
                              })()}</span>
                            </div>
                            {job.salary && (
                              <span className="text-xs font-semibold text-[#0068f9] bg-[#e8f1ff] px-2 py-0.5 rounded-[4px] break-words">
                                {job.salary}
                              </span>
                            )}
                          </div>
                          {(job.employer_reply_rate || job.employer_reply_speed || (job.auto_apply && job.auto_apply_url)) && (
                            <div className="pt-2 border-t border-[#efefef] flex items-center justify-between gap-2 text-[11px]">
                              {(job.employer_reply_rate || job.employer_reply_speed) ? (
                                <div className="flex items-center gap-1.5 min-w-0 text-[#525866] font-medium tabular-nums truncate">
                                  {job.employer_reply_rate && (
                                    <span className="text-[#0068f9] font-semibold">
                                      {job.employer_reply_rate} reply
                                    </span>
                                  )}
                                  {job.employer_reply_rate && job.employer_reply_speed && (
                                    <span aria-hidden="true" className="text-[#c4c8d0]">·</span>
                                  )}
                                  {job.employer_reply_speed && (
                                    <span className="truncate">~{formatReplySpeed(job.employer_reply_speed)} avg</span>
                                  )}
                                </div>
                              ) : (
                                <span />
                              )}
                              {job.auto_apply && job.auto_apply_url && (
                                <a
                                  href={job.auto_apply_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`Auto Apply to ${job.title} at ${job.company_name} on Haystack`}
                                  className="relative z-20 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0068f9] hover:text-[#0052cc] hover:underline whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068f9] rounded-sm"
                                >
                                  <Zap size={11} className="shrink-0" />
                                  <span>Auto Apply</span>
                                  <ExternalLink size={10} className="shrink-0 opacity-80" />
                                </a>
                              )}
                            </div>
                          )}

                          {/* Consistent Application Kit Footer on fallback cards */}
                          {(() => {
                            const fallbackKey = String(job.id);
                            const fallbackKit = hasUploadedCv ? kitsByJobId[fallbackKey] : undefined;
                            const fallbackKitState = hasUploadedCv
                              ? kitStatusByJobId[fallbackKey] || (fallbackKit ? 'ready' : 'idle')
                              : 'idle';
                            const isFallbackGenerating = fallbackKitState === 'generating';
                            const isFallbackApplied = Boolean(fallbackKit?.appliedAt);
                            return (
                              <div className="pt-2.5 border-t border-[#efefef] flex items-center justify-between gap-2 relative z-20">
                                <div className="min-w-0 text-[11px] tabular-nums truncate">
                                  {isFallbackGenerating ? (
                                    <span className="inline-flex items-center gap-1 text-[#0068f9] font-medium">
                                      <Loader2 size={11} className="animate-spin shrink-0" />
                                      <span>Preparing...</span>
                                    </span>
                                  ) : isFallbackApplied ? (
                                    <span className="text-[#0068f9] font-semibold">
                                      Applied
                                    </span>
                                  ) : fallbackKitState === 'error' ? (
                                    <span className="text-rose-700 font-medium">Failed</span>
                                  ) : (
                                    <span className="text-[#121722] font-semibold">
                                      Ready for Review
                                    </span>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    openApplyKitForJob(job, undefined, !fallbackKit && hasUploadedCv);
                                  }}
                                  className="h-7 px-2.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.97] bg-[#0068f9] hover:bg-[#024bb1] text-white"
                                >
                                  <FileText size={11} className="shrink-0" />
                                  <span>View CV & Letter</span>
                                </button>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (tailoredDigest || digestError) && (scheduleEval.isWindowOpen || forcePreviewDigest) ? (
                <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center gap-2 py-8">
                  <NoDataState icon="/icons/crunch.svg" title="No openings matched your Job Alert filters" />
                </div>
              ) : null}
              </>
            )}
          </div>
        ) : processedJobs.length === 0 ? (
          <div className="h-full min-h-[260px] flex items-center justify-center">
            <NoDataState icon="/icons/crunch.svg" title="No data available" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3 pb-14 sm:pb-16">
            {processedJobs.map((job) => {
              const matchScore = isMatchedUpActive ? jobScoresMap.get(job.id) : null;
              const isSharedHighlight = highlightedSharedJobId === job.id;
              const isCardMenuOpen = openCardMenuId === job.id;
              return (
              <div
                key={job.id}
                className={`bg-[#faf9f7] rounded-xl p-5 hover:border-[#0068f9]/30 hover:shadow-md transition-[border-color,box-shadow] duration-150 flex flex-col h-full group relative w-full border ${
                  isCardMenuOpen ? 'z-40' : 'hover:z-30 focus-within:z-30'
                } ${
                  isSharedHighlight ? 'border-[#0068f9]/50 ring-1 ring-[#0068f9]/25 bg-[#f5f9ff]/40' : 'border-[#efefef]'
                }`}
              >
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (trackingSystem === 'academic' && searchTerm.trim()) {
                      recordAcademicSearch(searchTerm, 1);
                    }
                  }}
                  className="absolute inset-0 z-10 rounded-xl"
                  aria-label={`View ${job.title} job at ${job.company_name}`}
                />
                <div className="flex items-start justify-between w-full mb-3 gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <CompanyLogo
                      src={job.company_logo}
                      alt={`${job.company_name} logo`}
                      wrapperClassName="w-11 h-11 rounded-lg overflow-hidden border border-[#efefef] shrink-0 bg-white flex items-center justify-center shadow-xs"
                      fallbackClassName="w-11 h-11 rounded-lg border border-[#efefef] bg-[#faf9f7] shrink-0 flex items-center justify-center text-[#a5a5a5] shadow-xs"
                      iconSize={20}
                    />
                    <JobCardNameWithTooltip
                      title={job.title}
                      companyName={job.company_name}
                      href={job.url}
                      locationText={
                        job.candidate_required_location ||
                        (job.parsed_location?.city
                          ? `${job.parsed_location.city}, ${job.parsed_location.country}`
                          : job.parsed_location?.country || '')
                      }
                      onClick={() => {
                        if (trackingSystem === 'academic' && searchTerm.trim()) {
                          recordAcademicSearch(searchTerm, 1);
                        }
                      }}
                    />
                  </div>
                  <div className="shrink-0 z-20 flex items-center gap-1.5">
                    {hasUploadedCv && isMatchedUpActive && matchScore && (
                      <div className={`px-2.5 py-1 rounded-[4px] text-xs font-bold border flex items-center gap-1 shadow-2xs shrink-0 ${
                        matchScore.totalScore >= 85
                          ? 'bg-[#e8f1ff] text-[#0068f9] border-[#0068f9]/25'
                          : matchScore.totalScore >= 70
                          ? 'bg-blue-50 text-[#0068f9] border-blue-200'
                          : 'bg-neutral-50 text-[#777c86] border-[#efefef]'
                      }`}>
                        <Sparkles size={11} className={matchScore.totalScore >= 70 ? 'text-current' : 'text-[#a5a5a5]'} />
                        <span>{matchScore.totalScore}%</span>
                      </div>
                    )}
                    <div data-card-menu className="relative">
                      <button
                        type="button"
                        aria-label={`Actions for ${job.title}`}
                        aria-haspopup="menu"
                        aria-expanded={isCardMenuOpen}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setOpenCardMenuId((prev) => (prev === job.id ? null : job.id));
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068f9]"
                      >
                        <MoreVertical size={16} />
                      </button>

                      {isCardMenuOpen && (
                        <div
                          role="menu"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          className="absolute right-0 top-full mt-1.5 w-max bg-white border border-[#efefef] rounded-2xl shadow-xl z-50 p-1.5 space-y-0.5 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150"
                        >
                          {onSendToEvaluator && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setOpenCardMenuId(null);
                                const cleanDescription = stripHtml(job.description, 12000);
                                const locationStr = job.candidate_required_location
                                  ? job.candidate_required_location
                                  : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : '');
                                const formattedJd = [
                                  `Job Title: ${job.title}`,
                                  `Company: ${job.company_name}`,
                                  locationStr ? `Location: ${locationStr}` : '',
                                  job.job_type ? `Job Type: ${job.job_type}` : '',
                                  job.url ? `Job Link: ${job.url}` : '',
                                  '',
                                  'Job Description:',
                                  cleanDescription,
                                ]
                                  .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
                                  .join('\n');

                                const matchedRole = matchEvaluatorRole(
                                  {
                                    title: job.title,
                                    category: job.category,
                                    tags: job.tags,
                                    description: cleanDescription,
                                  },
                                  trackingSystem
                                );

                                onSendToEvaluator({
                                  jobDescription: formattedJd,
                                  targetRole: matchedRole,
                                  jobTitle: job.title,
                                  companyName: job.company_name,
                                  jobUrl: job.url,
                                });
                              }}
                              className="seekr-evaluate-match-item w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                            >
                              <span className="seekr-evaluate-match-text">Evaluate Match</span>
                            </button>
                          )}

                          <button
                            type="button"
                            role="menuitem"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setOpenCardMenuId(null);
                              const predictedWorkType = predictWorkType(job);
                              const fallbackLocation = job.candidate_required_location
                                ? job.candidate_required_location
                                : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : '');

                              onAddToWishlist?.({
                                company: job.company_name,
                                position: job.title,
                                location: fallbackLocation,
                                ...(predictedWorkType ? { workType: predictedWorkType } : {}),
                                ...(job.salary ? { salary: job.salary } : {}),
                                status: 'Applied',
                                appliedDate: new Date().toISOString().split('T')[0],
                                notes: `Added from Job Market.\nJob Link: ${job.url}\n\nDescription:\n${stripHtml(job.description)}`
                              });
                            }}
                            className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                          >
                            <span>Add to Applied</span>
                          </button>

                          <button
                            type="button"
                            role="menuitem"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setOpenCardMenuId(null);
                              const predictedWorkType = predictWorkType(job);
                              const fallbackLocation = job.candidate_required_location
                                ? job.candidate_required_location
                                : (job.parsed_location?.city ? `${job.parsed_location.city}, ${job.parsed_location.country}` : '');

                              onAddToWishlist?.({
                                company: job.company_name,
                                position: job.title,
                                location: fallbackLocation,
                                ...(predictedWorkType ? { workType: predictedWorkType } : {}),
                                status: 'Wishlist',
                                notes: `Added from Job Market.\nJob Link: ${job.url}\n\nDescription:\n${stripHtml(job.description)}`
                              });
                            }}
                            className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                          >
                            <span>Add to Wishlist</span>
                          </button>

                          <button
                            type="button"
                            role="menuitem"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setOpenCardMenuId(null);
                              handleOpenShareJob(job);
                            }}
                            className="w-full flex items-center px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
                          >
                            <span>Share</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Match signals chips when Matched Up is active */}
                {isMatchedUpActive && matchScore && matchScore.matchedKeywords.length > 0 && (
                  <div className="mb-3 flex flex-wrap items-center gap-1.5 z-10 relative">
                    <span className="text-[10px] text-[#777c86] font-medium">Matched:</span>
                    {matchScore.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="text-[10px] font-semibold bg-[#e8f1ff] text-[#0068f9] px-2 py-0.5 rounded-[4px] border border-[#0068f9]/15"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}

                {/* Job metadata tags (New Grad, Sponsorship) */}
                {job.tags && (job.tags.includes('new-grad') || job.tags.some(t => t.includes('sponsorship') || t.includes('citizen'))) && (
                  <div className="mb-3 flex flex-wrap items-center gap-1.5 z-10 relative">
                    {job.tags.includes('new-grad') && (
                      <span className="text-[10px] font-semibold bg-[#f4f5f6] text-[#525866] px-2 py-0.5 rounded-[4px] border border-[#efefef]">
                        New Grad
                      </span>
                    )}
                    {job.tags.some(t => t.includes('offers sponsorship')) && (
                      <span className="text-[10px] font-semibold bg-[#e8f1ff] text-[#0068f9] px-2 py-0.5 rounded-[4px] border border-[#0068f9]/20">
                        Sponsorship Available
                      </span>
                    )}
                    {job.tags.some(t => t.includes('does not offer sponsorship')) && (
                      <span className="text-[10px] font-medium bg-[#f4f5f6] text-[#777c86] px-2 py-0.5 rounded-[4px] border border-[#efefef]">
                        No Sponsorship
                      </span>
                    )}
                    {job.tags.some(t => t.includes('citizen')) && (
                      <span className="text-[10px] font-medium bg-[#fffae6] text-[#172b4d] px-2 py-0.5 rounded-[4px] border border-[#ffe380]">
                        US Citizen Only
                      </span>
                    )}
                  </div>
                )}
                
                <div className="mt-auto space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#777c86]">
                    <MapPin size={14} className="shrink-0" />
                    <span className="truncate">{job.candidate_required_location || 'Remote'}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#777c86] shrink-0">
                      <Clock size={14} className="shrink-0" />
                      <span>{(() => {
                        const ts = parseJobDate(job.publication_date);
                        return isNaN(ts) ? 'Recently' : new Date(ts).toLocaleDateString();
                      })()}</span>
                    </div>
                    {job.salary && (
                      <span className="text-xs font-semibold text-[#0068f9] bg-[#e8f1ff] px-2 py-0.5 rounded-[4px] break-words">
                        {job.salary}
                      </span>
                    )}
                  </div>
                  {(job.employer_reply_rate || job.employer_reply_speed || (job.auto_apply && job.auto_apply_url)) && (
                    <div className="pt-2 border-t border-[#efefef] flex items-center justify-between gap-2 text-[11px]">
                      {(job.employer_reply_rate || job.employer_reply_speed) ? (
                        <div className="flex items-center gap-1.5 min-w-0 text-[#525866] font-medium tabular-nums truncate">
                          {job.employer_reply_rate && (
                            <span className="text-[#0068f9] font-semibold">
                              {job.employer_reply_rate} reply
                            </span>
                          )}
                          {job.employer_reply_rate && job.employer_reply_speed && (
                            <span aria-hidden="true" className="text-[#c4c8d0]">·</span>
                          )}
                          {job.employer_reply_speed && (
                            <span className="truncate">~{formatReplySpeed(job.employer_reply_speed)} avg</span>
                          )}
                        </div>
                      ) : (
                        <span />
                      )}
                      {job.auto_apply && job.auto_apply_url && (
                        <a
                          href={job.auto_apply_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Auto Apply to ${job.title} at ${job.company_name} on Haystack`}
                          className="relative z-20 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0068f9] hover:text-[#0052cc] hover:underline whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0068f9] rounded-sm"
                        >
                          <Zap size={11} className="shrink-0" />
                          <span>Auto Apply</span>
                          <ExternalLink size={10} className="shrink-0 opacity-80" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
            </div>
        )}
        </div>

        {!loading && !error && (
          (activeMarketTab === 'for-you' && marketPrefs.enabled && !isTailoringDigest && (tailoredJobCards.length > 0 || (Boolean(digestError) && fallbackAlertJobs.length > 0))) ||
          (activeMarketTab !== 'for-you' && processedJobs.length > 0)
        ) && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-12 sm:h-14 z-20 transition-opacity duration-200 ease-out ${
              isScrolledFromTop ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="absolute inset-0 seekr-progressive-blur-top-1" />
            <div className="absolute inset-0 seekr-progressive-blur-top-2" />
            <div className="absolute inset-0 seekr-progressive-blur-top-3" />
            <div className="absolute inset-0 bg-gradient-to-t from-white/0 via-white/70 via-55% to-white/95" />
          </div>
        )}
      </div>

      {!loading && !error && (
        (activeMarketTab === 'for-you' && marketPrefs.enabled && !isTailoringDigest && (tailoredJobCards.length > 0 || (Boolean(digestError) && fallbackAlertJobs.length > 0))) ||
        (activeMarketTab !== 'for-you' && processedJobs.length > 0)
      ) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-[72px] z-20">
          <div aria-hidden="true" className="absolute inset-0 seekr-progressive-blur-1" />
          <div aria-hidden="true" className="absolute inset-0 seekr-progressive-blur-2" />
          <div aria-hidden="true" className="absolute inset-0 seekr-progressive-blur-3" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-white/0 via-white/70 via-55% to-white/95" />

          {activeMarketTab !== 'for-you' && processedJobs.length > 0 && (
            <div
              onWheel={(e) => {
                if (jobsScrollRef.current) {
                  jobsScrollRef.current.scrollTop += e.deltaY;
                  jobsScrollRef.current.scrollLeft += e.deltaX;
                }
              }}
              className="pointer-events-none [@media(hover:hover)]:pointer-events-auto absolute inset-x-0 bottom-0 h-7 sm:h-8 z-10 flex items-end justify-end px-2.5 sm:px-3.5 pb-[2px] sm:pb-[6px]"
            >
              <div className="pointer-events-auto flex items-center justify-end gap-3">
                <div className="text-[#777c86] text-xs sm:text-sm font-medium select-none">
                  <span>{processedJobs.length > 99 ? '99+' : processedJobs.length}</span>
                  <span> results</span>
                </div>
                <button
                  type="button"
                  onClick={handleOpenShareResults}
                  title="Share filtered Job Market results"
                  aria-label="Share Jobs"
                  className="px-2 py-0.5 text-[13px] font-semibold text-[#0068f9] hover:text-[#024bb1] hover:underline rounded-md transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Share Jobs
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Unified Share Modal */}
      {shareModal && (
        <div
          className="fixed inset-0 z-[120] bg-[#121722]/40 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onMouseDown={(e) => {
            shareBackdropMouseDownRef.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            if (shareBackdropMouseDownRef.current && e.target === e.currentTarget) {
              setShareModal(null);
            }
            shareBackdropMouseDownRef.current = false;
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-market-modal-title"
            className="bg-white border border-[#efefef] rounded-2xl shadow-2xl w-full max-w-lg p-5 sm:p-6 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 id="share-market-modal-title" className="text-base font-bold text-[#121722]">
                {shareModal.title}
              </h3>
              <button
                type="button"
                aria-label="Close share modal"
                onClick={() => setShareModal(null)}
                className="p-1.5 rounded-lg text-[#a5a5a5] hover:text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#121722] mb-1.5">
                  Message & Link
                </label>
                <textarea
                  rows={4}
                  value={shareModal.message}
                  onChange={(e) =>
                    setShareModal((prev) => (prev ? { ...prev, message: e.target.value } : null))
                  }
                  className="w-full rounded-xl border border-[#efefef] bg-[#faf9f7] px-3.5 py-2.5 text-sm text-[#121722] leading-relaxed focus:outline-none focus:border-[#0068f9]/40 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121722] mb-1.5">
                  Quick Link
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareModal.url}
                    onFocus={(e) => e.target.select()}
                    className="flex-1 min-w-0 h-9 rounded-lg border border-[#efefef] bg-[#faf9f7] px-3 text-xs text-[#777c86] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => copySharePayload(shareModal.url, 'link')}
                    className="h-9 px-3 rounded-lg border border-[#efefef] bg-white hover:bg-[#faf9f7] text-xs font-medium text-[#121722] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    {copiedField === 'link' ? (
                      <>
                        <Check size={13} className="text-[#0068f9]" />
                        <span className="text-[#0068f9]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Link2 size={13} className="text-[#777c86]" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#efefef] flex flex-wrap items-center justify-end gap-2">
              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    navigator
                      .share({
                        title: shareModal.title,
                        text: shareModal.message,
                        url: shareModal.url,
                      })
                      .catch(() => {});
                  }}
                  className="h-9 px-3.5 rounded-lg border border-[#efefef] bg-white hover:bg-[#faf9f7] text-xs font-semibold text-[#121722] inline-flex items-center gap-1.5 transition-colors cursor-pointer mr-auto"
                >
                  <Share2 size={13} className="text-[#777c86]" />
                  <span>Share via...</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => copySharePayload(shareModal.message, 'all')}
                className="h-9 px-4 rounded-lg bg-[#0068f9] hover:bg-[#024bb1] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                {copiedField === 'all' ? (
                  <>
                    <Check size={14} />
                    <span>Copied Message & Link</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy Message & Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {showMarketSettings && (
        <MarketPreferencesModal
          isOpen={showMarketSettings}
          trackingSystem={trackingSystem}
          locationTree={locationTree}
          initialPreferences={marketPrefs}
          initialStep={marketSettingsInitialStep}
          hasResume={hasUploadedCv}
          cvFileName={storedResume?.fileName}
          isUploadingCv={isUploadingCv}
          onUploadCv={handleDirectCvUpload}
          onClose={() => setShowMarketSettings(false)}
          onSave={handleSaveMarketPreferences}
        />
      )}
      <input
        ref={drawerCvInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) {
            await handleDirectCvUpload(file);
          }
        }}
      />
      <ApplyKitDrawer
        isOpen={Boolean(activeDrawerJob)}
        job={activeDrawerJob}
        kit={activeDrawerJob && hasUploadedCv ? kitsByJobId[String(activeDrawerJob.id)] || null : null}
        status={
          activeDrawerJob && hasUploadedCv
            ? kitStatusByJobId[String(activeDrawerJob.id)] ||
              (kitsByJobId[String(activeDrawerJob.id)] ? 'ready' : 'idle')
            : 'idle'
        }
        errorMessage={activeDrawerJob && hasUploadedCv ? kitErrorByJobId[String(activeDrawerJob.id)] : undefined}
        hasUploadedCv={hasUploadedCv}
        isCvOutdated={Boolean(
          activeDrawerJob &&
            hasUploadedCv &&
            kitsByJobId[String(activeDrawerJob.id)] &&
            kitsByJobId[String(activeDrawerJob.id)].cvFingerprint !== currentCvFingerprint
        )}
        savedToCloud={kitsSyncedToCloud}
        isDemo={isDemo}
        onClose={() => setActiveDrawerJob(null)}
        onGenerate={() => {
          if (!activeDrawerJob) return;
          const targetId = String(activeDrawerJob.id);
          const matchedCard = tailoredJobCards.find((c) => String(c.job.id) === targetId);
          const sourceJob =
            matchedCard?.job ||
            fallbackAlertJobs.find((j) => String(j.id) === targetId) ||
            (trackingSystem === 'academic' ? academicJobs : jobs).find((j) => String(j.id) === targetId);
          if (sourceJob) {
            generateKitForJob(sourceJob, activeDrawerJob.fitScore, { silent: false });
          }
        }}
        onUpdateKit={handleUpdateActiveKit}
        onMarkApplied={handleMarkKitApplied}
        onTriggerCvUpload={() => {
          if (isDemo) {
            toast.info('Demo Mode: Uploading a CV is disabled in this preview.');
            return;
          }
          drawerCvInputRef.current?.click();
        }}
      />
      </div>
    </div>
  );
}
