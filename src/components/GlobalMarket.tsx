import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Loader2, ExternalLink, MapPin, Briefcase, Clock, Building2, Plus, Sparkles, Info, Upload, X, GraduationCap, History, Share2, Check, Copy, Link2, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import locationsData from '../data/locations.json';
import { UserResume, predictWorkType } from '../types';
import { getUserResume, getStoredLocalResume, saveUserResume, RESUME_UPDATED_EVENT } from '../db/resumes';
import { auth } from '../lib/firebase';
import { getAccountScopeId } from '../lib/accountStorage';
import { extractTextFromPDF, fileToBase64 } from '../lib/pdf';
import { extractCVProfile, scoreJobMatch, CVProfile, JobMatchScore } from '../lib/cvJobMatcher';
import { computeDropdownAlign, DropdownAlign } from '../lib/utils';
import { matchEvaluatorRole } from '../lib/evaluatorRoleMatcher';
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
}


export function GlobalMarket({
  isDemo,
  onAddToWishlist,
  onSendToEvaluator,
  trackingSystem = 'industry',
  selectedRole = '',
  initialSharedTarget = null,
  onClearSharedTarget,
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
  const [noticeAlign, setNoticeAlign] = useState<DropdownAlign>('start');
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
  const matchedUpRef = useRef<HTMLDivElement>(null);
  const prevRoleSyncRef = useRef<{ selectedRole: string; trackingSystem: string }>({
    selectedRole,
    trackingSystem,
  });
  const prevContinentRef = useRef(continentFilter);
  const prevCountryRef = useRef(countryFilter);

  const accountScope = getAccountScopeId(auth.currentUser, isDemo);
  const searchHistoryStorageKey = `seekr_academic_market_search_history_${accountScope}`;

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
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSearchHistory(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close open job card action menu on outside click or Escape
  useEffect(() => {
    if (openCardMenuId === null) return;
    const handleOutside = (e: MouseEvent) => {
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
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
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

  // CV & Matched Up state
  const [storedResume, setStoredResume] = useState<UserResume | null>(() => getStoredLocalResume(auth.currentUser?.uid));
  const [isMatchedUpActive, setIsMatchedUpActive] = useState<boolean>(false);
  const [isCalculatingMatches, setIsCalculatingMatches] = useState<boolean>(false);
  const [showCVProfileInfo, setShowCVProfileInfo] = useState<boolean>(false);
  const [showNoCvNotice, setShowNoCvNotice] = useState<boolean>(false);
  const [isUploadingCv, setIsUploadingCv] = useState<boolean>(false);

  useEffect(() => {
    const fetchResume = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        setStoredResume(null);
        return;
      }
      const resume = await getUserResume(uid);
      if (resume) {
        setStoredResume(resume);
      } else {
        setStoredResume(null);
      }
    };
    fetchResume();

    const handleResumeUpdated = (e: any) => {
      const updated = e.detail as UserResume | null;
      setStoredResume(updated);
      if (!updated?.cvText?.trim()) {
        setIsMatchedUpActive(false);
      }
    };

    window.addEventListener(RESUME_UPDATED_EVENT, handleResumeUpdated);
    return () => {
      window.removeEventListener(RESUME_UPDATED_EVENT, handleResumeUpdated);
    };
  }, [auth.currentUser?.uid]);

  // Determine effective CV profile from uploaded CV only (no default UI/UX designer fallback)
  const effectiveProfile = React.useMemo<CVProfile | null>(() => {
    if (storedResume?.cvText?.trim()) {
      return extractCVProfile(storedResume.cvText);
    }
    return null;
  }, [storedResume?.cvText]);

  // Direct CV upload handler from the Matched Up notice popover
  const handleDirectCvUpload = async (file: File) => {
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
      setShowNoCvNotice(false);

      if (extractedText?.trim()) {
        const profile = extractCVProfile(extractedText);
        setIsMatchedUpActive(true);
        toast.success(`CV uploaded! Matched Up active, ranked by your ${profile.detectedRole} background.`, { id: 'market-cv-upload' });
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
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/market-jobs?t=' + Date.now());
        if (!response.ok) {
          throw new Error('Failed to fetch global market jobs.');
        }
                const text = await response.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch (e) {
          console.error("Failed to parse market jobs. Server returned:", text.substring(0, 500));
          throw new Error(`Failed to parse server response: ${text.substring(0, 50)}`);
        }
        if (Array.isArray(data.jobs) && data.jobs.length > 0) {
          setJobs(data.jobs);
        }
        if (Array.isArray(data.academicJobs) && data.academicJobs.length > 0) {
          setAcademicJobs(data.academicJobs);
        }
        if ((!data.jobs || data.jobs.length === 0) && (!data.academicJobs || data.academicJobs.length === 0)) {
          setTimeout(fetchJobs, 2000);
          return;
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'An error occurred while fetching jobs.');
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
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

  // Reset child filters only when parent actually changes (preserves shared URL filters on mount)
  useEffect(() => {
    if (prevContinentRef.current !== continentFilter) {
      prevContinentRef.current = continentFilter;
      setCountryFilter('');
      setCityFilter('');
    }
  }, [continentFilter]);

  useEffect(() => {
    if (prevCountryRef.current !== countryFilter) {
      prevCountryRef.current = countryFilter;
      setCityFilter('');
    }
  }, [countryFilter]);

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

  const handleToggleMatchedUp = async () => {
    if (isMatchedUpActive) {
      setIsMatchedUpActive(false);
      setShowNoCvNotice(false);
      toast.info('Standard chronological sorting restored.');
      return;
    }

    setIsCalculatingMatches(true);

    // Read the user's CV text freshly from Firestore or local storage first
    let currentResume = storedResume;
    const uid = auth.currentUser?.uid;
    if (uid) {
      try {
        const latest = await getUserResume(uid);
        if (latest) {
          currentResume = latest;
          setStoredResume(latest);
        }
      } catch {
        // fallback to current storedResume in memory
      }
    }

    if (!currentResume?.cvText?.trim()) {
      setIsCalculatingMatches(false);
      setShowNoCvNotice(true);
      toast.info('Please upload your CV first to enable Matched Up sorting.');
      return;
    }

    // Parse the candidate's real CV profile (supporting any tech or academic role)
    const profile = extractCVProfile(currentResume.cvText);

    setTimeout(() => {
      setIsCalculatingMatches(false);
      setShowNoCvNotice(false);
      setIsMatchedUpActive(true);
      toast.success(`Matched Up active! Ranked by your CV (${profile.detectedRole}) background & skills.`);
    }, 150);
  };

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
        if (cityFilter && city !== cityFilter) matchesLocation = false;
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

  const highlightedSharedJobId = React.useMemo(() => {
    if (!initialSharedTarget?.jobId) return null;
    const match = processedJobs.find(
      (j) =>
        String(j.id) === initialSharedTarget.jobId ||
        (initialSharedTarget.jobTitle &&
          initialSharedTarget.companyName &&
          j.title.toLowerCase() === initialSharedTarget.jobTitle.toLowerCase() &&
          j.company_name.toLowerCase() === initialSharedTarget.companyName.toLowerCase())
    );
    return match ? match.id : null;
  }, [processedJobs, initialSharedTarget]);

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
    <div className="relative w-full flex-1 flex flex-col min-h-[500px]">
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-[#efefef] shadow-2xs w-full flex-1 min-h-[500px] flex flex-col relative">
        <div className="pb-4 sm:pb-6 border-b border-[#efefef] shrink-0">
        
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 xl:gap-3 w-full min-w-0">
          {/* Matched Up Button - arranged before all locations */}
          <div ref={matchedUpRef} className="relative shrink-0 w-full sm:w-auto z-50">
            <button
              type="button"
              id="matched-up-sort-btn"
              onClick={() => {
                setNoticeAlign(computeDropdownAlign(matchedUpRef.current, 380, { checkScrollParent: true }));
                handleToggleMatchedUp();
              }}
              disabled={isCalculatingMatches}
              className={`flex items-center justify-center gap-2 h-[38px] px-4 rounded-lg text-[13px] font-medium transition-all shadow-2xs cursor-pointer select-none w-full sm:w-auto shrink-0 ${
                isMatchedUpActive
                  ? 'bg-[#0068f9] text-white hover:bg-[#024bb1] border border-[#0068f9] shadow-sm'
                  : 'bg-white text-[#121722] border border-[#efefef] hover:bg-[#faf9f7] hover:border-[#0068f9]/40'
              }`}
              title={
                isMatchedUpActive
                  ? 'Matched Up active: Click to restore standard chronological sorting'
                  : storedResume?.cvText?.trim()
                  ? `Matched Up: Auto-rank by your ${effectiveProfile?.detectedRole || 'CV'} background & skills`
                  : 'Upload your CV to activate tailored Matched Up ranking'
              }
            >
              {isCalculatingMatches ? (
                <Loader2 size={15} className="animate-spin text-current shrink-0" />
              ) : (
                <Sparkles size={15} className={`shrink-0 ${isMatchedUpActive ? 'text-amber-300' : 'text-[#0068f9]'}`} />
              )}
              <span className="font-semibold whitespace-nowrap">Matched Up</span>
              {isMatchedUpActive && (
                <span className="ml-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-[4px] bg-white/25 text-white leading-none">
                  ON
                </span>
              )}
            </button>

            {/* Encouraging Notice with the button if user has not uploaded a CV yet */}
            {showNoCvNotice && !storedResume?.cvText?.trim() && (
              <div 
                id="matched-up-upload-notice"
                className={`absolute ${noticeAlign === 'end' ? 'right-0' : 'left-0'} top-full mt-2.5 w-[320px] sm:w-[380px] max-w-[calc(100vw-32px)] bg-white border border-[#efefef] rounded-2xl shadow-xl p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-200`}
              >
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#0068f9]/10 text-[#0068f9] flex items-center justify-center shrink-0">
                      <Sparkles size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#121722]">Upload your CV to activate Matched Up</h4>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNoCvNotice(false)}
                    className="text-[#a5a5a5] hover:text-[#121722] p-1 rounded-lg transition-colors cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                </div>

                <p className="text-xs text-[#777c86] leading-relaxed mb-4">
                  Seekr reads your CV background, skills, previous experience, and sector (tech or academic) to automatically rank opportunities from most matched to least matched for you.
                </p>

                <label
                  htmlFor="market-cv-upload-input"
                  className={`border-2 border-dashed border-[#d0e1fd] hover:border-[#0068f9] bg-[#f5f9ff]/70 hover:bg-[#edf5ff] rounded-xl p-4 text-center transition-all cursor-pointer flex flex-col items-center justify-center block ${
                    isUploadingCv ? 'opacity-70 pointer-events-none' : ''
                  }`}
                >
                  <input
                    id="market-cv-upload-input"
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    disabled={isUploadingCv}
                    onChange={(e) => e.target.files?.[0] && handleDirectCvUpload(e.target.files[0])}
                  />
                  <div className="w-10 h-10 rounded-full bg-white border border-[#d0e1fd] text-[#0068f9] flex items-center justify-center mx-auto mb-2 shadow-2xs">
                    {isUploadingCv ? (
                      <Loader2 size={20} className="animate-spin text-[#0068f9]" />
                    ) : (
                      <Upload size={18} />
                    )}
                  </div>
                  <span className="text-xs font-semibold text-[#121722] block">
                    {isUploadingCv ? 'Reading & extracting CV text...' : 'Upload your CV (PDF)'}
                  </span>
                  <span className="text-[11px] text-[#777c86] mt-0.5 block">
                    PDF up to 10MB • Saved to My Resume
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* All Locations - auto-reduces width to fit */}
          <div className="min-w-[140px] sm:min-w-0 flex-1 sm:flex-initial sm:w-auto z-50">
            <NestedLocationMenu
              locationTree={locationTree}
              continentFilter={continentFilter}
              countryFilter={countryFilter}
              cityFilter={cityFilter}
              onSelectContinent={setContinentFilter}
              onSelectCountry={setCountryFilter}
              onSelectCity={setCityFilter}
            />
          </div>

          {/* All Roles - auto-reduces width to fit */}
          <div className="min-w-[140px] sm:min-w-0 flex-1 sm:flex-initial sm:w-auto z-50">
            <NestedRoleMenu
              roleCategories={getRoleCategories(trackingSystem)}
              typeFilter={typeFilter}
              onSelectType={setTypeFilter}
            />
          </div>

          {/* Date Posted - auto-reduces width to fit */}
          <div className="min-w-[140px] sm:min-w-0 flex-1 sm:flex-initial sm:w-auto z-50">
            <DateFilterMenu
              dateFilter={dateFilter}
              onSelectDate={setDateFilter}
            />
          </div>

          {/* New Grad Switch Toggle (Industry Seekr) */}
          {trackingSystem === 'industry' && (
            <div className="min-w-[140px] sm:min-w-0 flex-1 sm:flex-initial sm:w-auto z-50">
              <button
                type="button"
                role="switch"
                aria-checked={newGradFilter}
                onClick={() => setNewGradFilter(prev => !prev)}
                className="flex items-center justify-between gap-2.5 h-[38px] px-4 w-full sm:w-auto bg-white border border-[#efefef] hover:border-[#121722]/30 rounded-lg text-[13px] font-medium transition-all shadow-2xs hover:bg-[#faf9f7] cursor-pointer select-none shrink-0 group"
                title={newGradFilter ? 'New Grad filter is ON. Click to show all experience levels' : 'New Grad filter is OFF. Click to show New Grad & Early Career roles only'}
              >
                <div className="flex items-center gap-1.5">
                  <GraduationCap size={15} className={newGradFilter ? 'text-[#0068f9]' : 'text-[#777c86] group-hover:text-[#121722] transition-colors'} />
                  <span className="text-[13px] font-semibold text-[#121722] whitespace-nowrap">New Grad</span>
                </div>
                
                {/* Switch Track & Thumb */}
                <span
                  className={`relative inline-flex h-4 w-7.5 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out ${
                    newGradFilter ? 'bg-[#0068f9]' : 'bg-[#e2e4e9]'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition-transform duration-200 ease-in-out ${
                      newGradFilter ? 'translate-x-4' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>
            </div>
          )}

          {/* Expandable Search Box & Results Counter with Academic Search History */}
          <div className="flex items-center gap-3 ml-auto shrink-0" ref={searchContainerRef}>
            <ExpandableSearchInput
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
                <div className="absolute right-0 top-full mt-1.5 w-[max(100%,280px)] max-w-[calc(100vw-32px)] bg-white border border-[#efefef] rounded-2xl shadow-xl z-[100] overflow-hidden animate-in fade-in-80 zoom-in-95">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-[#f0f0f0] bg-slate-50/70">
                    <span className="text-xs font-semibold text-[#777c86] inline-flex items-center gap-1.5">
                      <History size={12} className="text-[#777c86]" />
                      <span>Search History</span>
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
                          className="flex-1 min-w-0 flex items-center gap-2 text-left text-[13px] cursor-pointer"
                        >
                          <Clock size={13} className="text-[#a5a5a5] group-hover:text-[#0068f9] shrink-0 transition-colors" />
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
                          className="p-1 rounded-[6px] text-[#a5a5a5] hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer shrink-0"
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

        {/* Shared Link Context Banner */}
        {initialSharedTarget && (
          <div className="mt-3.5 px-4 py-2.5 bg-[#f5f9ff] border border-[#0068f9]/20 rounded-xl flex items-center justify-between gap-2 text-xs text-[#121722] animate-in fade-in duration-200">
            <div className="flex items-center gap-2 min-w-0">
              <Link2 size={14} className="text-[#0068f9] shrink-0" />
              <span className="truncate font-medium">
                {initialSharedTarget.jobTitle && initialSharedTarget.companyName
                  ? `${initialSharedTarget.jobTitle} at ${initialSharedTarget.companyName}`
                  : 'Showing shared Job Market selection'}
              </span>
            </div>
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
        )}

        {/* Matched Up Information Banner */}
        {isMatchedUpActive && effectiveProfile && (
          <div className="mt-3.5 px-4 py-2.5 bg-[#e8f1ff]/60 border border-[#0068f9]/20 rounded-xl flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#121722] animate-in fade-in duration-200">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#0068f9]">
                <Sparkles size={14} className="text-[#0068f9]" />
                <span>Matched Up Active</span>
              </div>
              <span className="text-[#a5a5a5]">•</span>
              <span>
                Ranked by <strong className="font-semibold text-[#121722]">{effectiveProfile.detectedRole}</strong> ({effectiveProfile.seniority}) background, skills & experience
              </span>
              {storedResume?.fileName && (
                <span className="text-[#777c86] bg-white px-2 py-0.5 rounded-[4px] border border-[#efefef]">
                  CV: {storedResume.fileName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCVProfileInfo(!showCVProfileInfo)}
                className="text-[11px] font-semibold text-[#0068f9] hover:underline cursor-pointer flex items-center gap-1"
              >
                <Info size={12} />
                <span>{showCVProfileInfo ? 'Hide Signals' : 'View Matching Signals'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMatchedUpActive(false);
                  toast.info('Standard chronological sorting restored');
                }}
                className="text-[11px] text-[#777c86] hover:text-[#121722] hover:underline cursor-pointer ml-2"
              >
                Reset
              </button>
            </div>

            {showCVProfileInfo && (
              <div className="w-full pt-2 border-t border-[#0068f9]/10 mt-1 flex flex-wrap gap-1.5 items-center">
                <span className="text-[#777c86] text-[11px]">Match Signals:</span>
                {effectiveProfile.skills.slice(0, 10).map((skill) => (
                  <span key={skill} className="px-2 py-0.5 rounded-[4px] bg-white border border-[#0068f9]/20 text-[11px] font-medium text-[#0068f9]">
                    {skill}
                  </span>
                ))}
                {effectiveProfile.softSkills.slice(0, 4).map((soft) => (
                  <span key={soft} className="px-2 py-0.5 rounded-[4px] bg-white border border-[#efefef] text-[11px] text-[#777c86]">
                    {soft}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto bg-transparent relative pt-3.5 sm:pt-4 custom-scrollbar">
        {(loading && trackingSystem !== 'academic') ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-[#777c86]">
            <Loader2 className="animate-spin mb-3 text-[#0068f9]" size={32} />
            <p className="text-sm font-medium">Fetching live market data...</p>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-red-500">
            <p className="text-sm font-medium bg-red-50 border border-red-100 p-4 rounded-lg">{error}</p>
          </div>
        ) : processedJobs.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <NoDataState icon="/icons/crunch.svg" title="No data available" />
          </div>
        ) : (
          <div className="flex flex-col w-full min-h-max pb-8">
            <div className="flex items-center justify-end gap-3 pb-3.5 sm:pb-4">
              <div className="text-[#777c86] text-xs sm:text-sm font-medium">
                <span>{processedJobs.length > 99 ? '99+' : processedJobs.length}</span>
                <span> results</span>
              </div>
              <button
                type="button"
                onClick={handleOpenShareResults}
                title="Share filtered Job Market results"
                aria-label="Share Jobs"
                className="px-2 py-1 text-[13px] font-semibold text-[#0068f9] hover:text-[#024bb1] hover:underline rounded-md transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                Share Jobs
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {processedJobs.map((job) => {
              const matchScore = isMatchedUpActive ? jobScoresMap.get(job.id) : null;
              const isSharedHighlight = highlightedSharedJobId === job.id;
              const isCardMenuOpen = openCardMenuId === job.id;
              return (
              <div
                key={job.id}
                className={`bg-[#faf9f7] rounded-xl p-5 hover:border-[#0068f9]/30 hover:shadow-md transition-all flex flex-col h-full group relative w-full border ${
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
                    {job.company_logo ? (
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#efefef] shrink-0 bg-white flex items-center justify-center shadow-xs">
                        <img src={job.company_logo} alt={`${job.company_name} logo`} className="w-full h-full object-contain" />
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-lg border border-[#efefef] bg-[#faf9f7] shrink-0 flex items-center justify-center text-[#a5a5a5] shadow-xs">
                        <Building2 size={20} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-[#121722] text-[15px] truncate group-hover:text-[#0068f9] transition-colors">{job.title}</h3>
                      <p className="text-sm text-[#777c86] font-medium truncate">{job.company_name}</p>
                    </div>
                  </div>
                  <div className="shrink-0 z-20 flex items-center gap-1.5">
                    {isMatchedUpActive && matchScore && (
                      <div className={`px-2.5 py-1 rounded-[4px] text-xs font-bold border flex items-center gap-1 shadow-2xs shrink-0 ${
                        matchScore.totalScore >= 85
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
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
                          className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-[#efefef] rounded-2xl shadow-xl z-50 p-1.5 space-y-0.5 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150"
                        >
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
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left"
                          >
                            <Plus size={14} className="text-[#777c86] shrink-0" />
                            <span>Add to Wishlist</span>
                          </button>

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
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left"
                            >
                              <Sparkles size={14} className="text-[#777c86] shrink-0" />
                              <span>Evaluate Match</span>
                            </button>
                          )}

                          <button
                            type="button"
                            role="menuitem"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setOpenCardMenuId(null);
                              handleOpenShareJob(job);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left"
                          >
                            <Share2 size={14} className="text-[#777c86] shrink-0" />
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
                      <span className="text-[10px] font-semibold bg-[#f4f5f6] text-[#525866] px-2 py-0.5 rounded-[4px] border border-[#efefef] inline-flex items-center gap-1">
                        <GraduationCap size={11} className="text-[#777c86]" />
                        <span>New Grad</span>
                      </span>
                    )}
                    {job.tags.some(t => t.includes('offers sponsorship')) && (
                      <span className="text-[10px] font-semibold bg-[#e3fcef] text-[#006644] px-2 py-0.5 rounded-[4px] border border-[#abf5d1]">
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
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-[#777c86]">
                      <Clock size={14} className="shrink-0" />
                      <span>{(() => {
                        const ts = parseJobDate(job.publication_date);
                        return isNaN(ts) ? 'Recently' : new Date(ts).toLocaleDateString();
                      })()}</span>
                    </div>
                    {job.salary && (
                      <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-[4px] truncate max-w-[120px]">
                        {job.salary}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
            </div>
            <div className="flex items-center justify-end gap-3 pt-8 pb-4 mt-8 border-t border-[#efefef]">
              <div className="text-[#777c86] text-xs sm:text-sm font-medium">
                <span>{processedJobs.length > 99 ? '99+' : processedJobs.length}</span>
                <span> results</span>
              </div>
              <button
                type="button"
                onClick={handleOpenShareResults}
                title="Share filtered Job Market results"
                aria-label="Share Jobs"
                className="px-2.5 py-1.5 text-[13px] font-semibold text-[#0068f9] hover:text-[#024bb1] hover:underline rounded-md transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                Share Jobs
              </button>
            </div>
          </div>
        )}
      </div>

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
                        <Check size={13} className="text-emerald-600" />
                        <span>Copied</span>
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
      </div>
    </div>
  );
}
