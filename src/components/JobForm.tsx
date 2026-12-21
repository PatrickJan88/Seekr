import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { JobApplication, JobStatus, ApplicationLink, getStatusLabel } from '../types';
import { Wand2, Loader2, X, ChevronDown, MapPin, Globe, Link2, ExternalLink, Plus, Trash2, Bookmark, Sparkles, Building2, Calendar } from 'lucide-react';
import { FileUpload, UploadedFile } from './FileUpload';
import { auth } from '../lib/firebase';
import { addNotification } from '../lib/notifications';
import { toast } from 'sonner';
import { LOCATION_DATA, parseLocationToGroup } from '../data/locationData';
import { SearchableSelect } from './ui/SearchableSelect';
import { findBestCompanyHomepageUrl, classifyLink, normalizeHttpUrl } from '../lib/linkUtils';

export const normalizeUrl = (url?: string): string => {
  return normalizeHttpUrl(url || '');
};

const STATUSES: JobStatus[] = ['Wishlist', 'Applied', 'Screening', 'Technical', 'Final', 'Offer', 'Rejected', 'Ghosted'];

interface JobFormProps {
  isOpen?: boolean;
  trackingSystem?: 'industry' | 'academic';
  initialData?: JobApplication;
  onSave: (data: Partial<JobApplication>) => Promise<void>;
  onCancel: () => void;
  onDelete?: (id: string) => Promise<void>;
  isDemo?: boolean;
}

const isDateInPast = (dateStr?: string): boolean => {
  if (!dateStr) return false;
  const time = new Date(dateStr).getTime();
  return !isNaN(time) && time < Date.now();
};

const getInitialFormData = (
  initialData?: JobApplication,
  trackingSystem: 'industry' | 'academic' = 'industry'
): Partial<JobApplication> => {
  if (!initialData) {
    return {
      status: 'Applied',
      company: '',
      position: '',
      appliedDate: new Date().toISOString().split('T')[0],
      trackingSystem,
    };
  }

  // When re-opening the popup, if the previously set Next Interview time has already passed,
  // clear the Next Interview value (and any associated reminder) so the user can set a new time.
  const isPast = isDateInPast(initialData.nextInterviewDate);

  if (isPast) {
    return {
      ...initialData,
      nextInterviewDate: '',
      reminder: 'none',
      customReminderDate: '',
      customReminderEndDate: '',
    };
  }

  return { ...initialData };
};

export function JobForm({ isOpen = true, initialData, onSave, onCancel, onDelete, isDemo = false, trackingSystem = 'industry' }: JobFormProps) {
  const [cachedInitialData, setCachedInitialData] = useState<JobApplication | undefined>(initialData);
  const effectiveInitialData = isOpen ? initialData : (initialData ?? cachedInitialData);
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [openSessionKey, setOpenSessionKey] = useState(0);
  const exitTimerRef = useRef<number | null>(null);

  const [formData, setFormData] = useState<Partial<JobApplication>>(() =>
    getInitialFormData(initialData, trackingSystem)
  );
  const [links, setLinks] = useState<ApplicationLink[]>(() => {
    if (initialData?.links && Array.isArray(initialData.links) && initialData.links.length > 0) {
      return initialData.links;
    }
    if (initialData?.linkUrl && initialData.linkUrl.trim()) {
      return [{ title: 'Company / Portal', url: initialData.linkUrl }];
    }
    return [{ title: '', url: '' }];
  });
  const [isSaving, setIsSaving] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Two-Level Location Selection State
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [customCityText, setCustomCityText] = useState<string>('');

  const syncLocationState = (locString?: string) => {
    if (!locString) {
      setSelectedCountry('');
      setSelectedCity('');
      setCustomCityText('');
      return;
    }
    const parsed = parseLocationToGroup(locString);
    setSelectedCountry(parsed.country);
    setSelectedCity(parsed.cityValue);
    setCustomCityText(parsed.customText || '');
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setCachedInitialData(initialData);
    }
  }, [isOpen, initialData]);

  // Interruptible mount/unmount with guaranteed initial offscreen paint before sliding in
  useEffect(() => {
    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (isOpen) {
      setRendered(true);
      return;
    }
    setVisible(false);
    exitTimerRef.current = window.setTimeout(
      () => {
        setRendered(false);
        setCachedInitialData(undefined);
      },
      prefersReducedMotion ? 160 : 280
    );
    return () => {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [isOpen, prefersReducedMotion]);

  // Double-rAF triggers CSS transition only after translateX(100%) has painted
  useEffect(() => {
    if (!rendered || !isOpen) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setVisible(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [rendered, isOpen]);

  // Escape key close handler
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  useEffect(() => {
    if (!isOpen) return;
    setOpenSessionKey((k) => k + 1);
    setFormData(getInitialFormData(initialData, trackingSystem));
    if (initialData?.links && Array.isArray(initialData.links) && initialData.links.length > 0) {
      setLinks(initialData.links);
    } else if (initialData?.linkUrl && initialData.linkUrl.trim()) {
      setLinks([{ title: 'Company / Portal', url: initialData.linkUrl }]);
    } else {
      setLinks([{ title: '', url: '' }]);
    }
    setPasteText('');
    setExtractError(null);
    setSaveError(null);
    if (initialData?.location) {
      syncLocationState(initialData.location);
    } else {
      syncLocationState('');
    }
  }, [isOpen, initialData?.id, trackingSystem]);

  const currentCountryGroup = React.useMemo(() => {
    return LOCATION_DATA.find(g => g.country === selectedCountry);
  }, [selectedCountry]);

  const handleCountrySelect = (countryName: string) => {
    setSelectedCountry(countryName);
    const group = LOCATION_DATA.find(g => g.country === countryName);
    if (group && group.cities.length > 0) {
      const firstCity = group.cities[0].value;
      setSelectedCity(firstCity);
      if (firstCity.startsWith('custom_') || countryName === 'Other Country') {
        const formatted = customCityText 
          ? (countryName !== 'Other Country' ? `${customCityText}, ${countryName}` : customCityText)
          : (countryName !== 'Other Country' ? countryName : '');
        setFormData(prev => ({ ...prev, location: formatted }));
      } else {
        setFormData(prev => ({ ...prev, location: firstCity }));
      }
    } else {
      setSelectedCity('');
      setFormData(prev => ({ ...prev, location: countryName }));
    }
  };

  const handleCitySelect = (cityVal: string) => {
    setSelectedCity(cityVal);
    if (cityVal.startsWith('custom_') || selectedCountry === 'Other Country') {
      const formatted = customCityText 
        ? (selectedCountry && selectedCountry !== 'Other Country' ? `${customCityText}, ${selectedCountry}` : customCityText)
        : (selectedCountry !== 'Other Country' ? selectedCountry : '');
      setFormData(prev => ({ ...prev, location: formatted }));
    } else {
      setFormData(prev => ({ ...prev, location: cityVal }));
    }
  };

  const handleCustomCityChange = (text: string) => {
    setCustomCityText(text);
    const formatted = text 
      ? (selectedCountry && selectedCountry !== 'Other Country' ? `${text}, ${selectedCountry}` : text)
      : (selectedCountry !== 'Other Country' ? selectedCountry : '');
    setFormData(prev => ({ ...prev, location: formatted }));
  };

  // Helper to check if a text fragment is post metadata rather than a physical location
  const isMetadataSegment = (text: string): boolean => {
    const trimmed = text.trim();
    if (!trimmed) return false;

    const timePattern = /\b(?:\d+\+?\s*(?:s|m|min|mins|minute|minutes|h|hr|hrs|hour|hours|d|day|days|w|wk|wks|week|weeks|mo|mos|mth|mths|month|months|y|yr|yrs|year|years)\s*ago)\b/i;
    const postedPattern = /\b(?:posted|reposted|just posted|posted today|posted yesterday|today|yesterday)\b/i;
    const shortTimePattern = /^\d+[dhwm]$/i;
    const applicantPattern = /\b(?:over|under|about|more than|less than|around)?\s*\d+\+?\s*applicants?\b/i;
    const firstApplicantPattern = /\b(?:be among the first|first)\s+\d+\s+applicants?\b/i;
    const statusPattern = /\b(?:easy apply|promoted|actively hiring|actively recruiting|urgent|full-time|part-time)\b/i;

    return timePattern.test(trimmed) || 
           postedPattern.test(trimmed) || 
           shortTimePattern.test(trimmed) || 
           applicantPattern.test(trimmed) || 
           firstApplicantPattern.test(trimmed) || 
           statusPattern.test(trimmed);
  };

  // Helper to sanitize location string and extract metadata (posting date, applicant count) for notes
  const sanitizeLocationAndExtractMeta = (rawLoc?: string): { location: string; metadata: string[] } => {
    if (!rawLoc) return { location: '', metadata: [] };

    const metadata: string[] = [];
    const parts = rawLoc.split(/[\·\•\|]/).map(p => p.trim()).filter(Boolean);
    const locationParts: string[] = [];

    for (const part of parts) {
      if (isMetadataSegment(part)) {
        metadata.push(part);
      } else {
        let candidate = part;

        // Extract inline relative time pattern (e.g. "2 days ago") if mixed with location
        const timeMatch = candidate.match(/\b(?:\d+\+?\s*(?:d|day|days|w|week|weeks|m|month|months)\s*ago)\b/i);
        if (timeMatch) {
          metadata.push(timeMatch[0]);
          candidate = candidate.replace(timeMatch[0], '');
        }

        // Extract inline applicant counts (e.g. "Over 100 applicants") if mixed
        const appMatch = candidate.match(/\b(?:over|under|about|more than|less than|around)?\s*\d+\+?\s*applicants?\b/i);
        if (appMatch) {
          metadata.push(appMatch[0]);
          candidate = candidate.replace(appMatch[0], '');
        }

        // Strip work mode policies
        candidate = candidate.replace(/[\(\[\{]\s*(?:On-site|Onsite|Hybrid|Remote|Full-time|Part-time)\s*[\)\]\}]/gi, '');
        candidate = candidate.replace(/\b(?:On-site|Onsite|Hybrid|Remote)\b/gi, '');

        // Clean duplicate whitespace and leading/trailing punctuation
        candidate = candidate.replace(/\s+/g, ' ').replace(/^[\s,·•|-]+|[\s,·•|-]+$/g, '').trim();

        if (candidate && !isMetadataSegment(candidate)) {
          locationParts.push(candidate);
        }
      }
    }

    const finalLoc = locationParts.join(', ').replace(/\s+/g, ' ').replace(/^[\s,·•|-]+|[\s,·•|-]+$/g, '').trim();

    // If finalLoc is purely numeric or matches metadata, discard as location
    if (/^\d+$/.test(finalLoc) || isMetadataSegment(finalLoc)) {
      return { location: '', metadata };
    }

    return { location: finalLoc, metadata };
  };

  const parseJobDescriptionFallback = (text: string) => {
    let company = '';
    let position = '';
    let location = '';
    let workType: 'On-site' | 'Hybrid' | 'Remote' | undefined;
    let extraNotes: string[] = [];

    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

    // Detect workType from text
    if (/\b(?:On-site|Onsite)\b/i.test(text)) {
      workType = 'On-site';
    } else if (/\bHybrid\b/i.test(text)) {
      workType = 'Hybrid';
    } else if (/\bRemote\b/i.test(text)) {
      workType = 'Remote';
    }

    // Helper to clean gender/diversity markers from job titles e.g. (m/w/d), (f/m/d), (m/f/x)
    const cleanPositionStr = (str?: string) => {
      if (!str) return '';
      return str
        .replace(/[\(\[\{]\s*(?:m\/w\/d|f\/m\/d|m\/f\/x|m\/w\/x|d\/f\/m|w\/m\/d|f\/m\/x|all genders|f\/m\/other|m\/f\/d)\s*[\)\]\}]/gi, '')
        .trim();
    };

    // Helper to extract clean company from line with separators like '·', '|', '•', ','
    const cleanCompanyStr = (str?: string) => {
      if (!str) return '';
      const parts = str.split(/[\·\•\|]/).map(p => p.trim()).filter(Boolean);
      let comp = parts[0] || str;
      comp = comp.replace(/\s*[\(\[\{](?:On-site|Onsite|Hybrid|Remote|Full-time|Part-time)[\)\]\}]/gi, '').trim();
      return comp;
    };

    // 1. Explicit Labels
    const compMatch = text.match(/(?:Company|Employer|Organization|Client):\s*([^\n]+)/i);
    if (compMatch) company = cleanCompanyStr(compMatch[1]);

    const posMatch = text.match(/(?:Position|Role|Job Title|Title|Job):\s*([^\n]+)/i);
    if (posMatch) position = cleanPositionStr(posMatch[1]);

    const locMatch = text.match(/(?:Location|Site|Office|City):\s*([^\n]+)/i);
    if (locMatch) {
      const { location: cleanLoc, metadata: meta } = sanitizeLocationAndExtractMeta(locMatch[1]);
      if (cleanLoc) location = cleanLoc;
      if (meta.length > 0) extraNotes.push(`Posting Info: ${meta.join(' · ')}`);
    }

    // 2. Pattern: "Position at Company" or "Position @ Company"
    if (!position || !company) {
      const atMatch = text.match(/([A-Z][A-Za-z0-9\s\-\.\/]{1,50})\s+(?:at|@)\s+([A-Z][A-Za-z0-9\s&\-\.]{1,50})/i);
      if (atMatch) {
        if (!position) position = cleanPositionStr(atMatch[1]);
        if (!company) company = cleanCompanyStr(atMatch[2]);
      }
    }

    // 3. Multi-line pattern check (e.g. Line 1: "Spiele-Palast GmbH", Line 2: "UI/UX Designer Games (m/f/d)", Line 3: "Berlin, Germany · 2 days ago · Over 100 applicants")
    if ((!position || !company) && lines.length >= 1) {
      const roleRegex = /(?:Senior|Junior|Staff|Lead|Principal|Head of|VP of|UX\/UI|UI\/UX)?\s*([A-Za-z0-9\s\/&]+(?:Engineer|Developer|Manager|Designer|Analyst|Architect|Specialist|Director|Consultant|Coordinator|Intern|Associate|Officer|Executive|Scientist|Administrator|Representative|Worker|Student|Assistant|Clerk|Trainee|Technician))/i;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        if (!position && roleRegex.test(line)) {
          position = cleanPositionStr(line);
          
          // Check if previous line exists and looks like company name
          if (!company && i > 0) {
            const prevLine = lines[i - 1];
            if (!roleRegex.test(prevLine) && !isMetadataSegment(prevLine)) {
              company = cleanCompanyStr(prevLine);
            }
          }

          // Check next lines for company or location
          if (i + 1 < lines.length) {
            const nextLine = lines[i + 1];
            if (!company) {
              company = cleanCompanyStr(nextLine);
            }

            if (nextLine.includes('·') || nextLine.includes('•') || nextLine.includes('|')) {
              const parts = nextLine.split(/[\·\•\|]/).map(p => p.trim()).filter(Boolean);
              for (const part of parts) {
                const { location: cleanLoc, metadata: meta } = sanitizeLocationAndExtractMeta(part);
                if (cleanLoc && !location) {
                  location = cleanLoc;
                }
                if (meta.length > 0) {
                  extraNotes.push(`Posting Info: ${meta.join(' · ')}`);
                }
              }
            } else {
              const { location: cleanLoc, metadata: meta } = sanitizeLocationAndExtractMeta(nextLine);
              if (cleanLoc && !location) {
                location = cleanLoc;
              }
              if (meta.length > 0) {
                extraNotes.push(`Posting Info: ${meta.join(' · ')}`);
              }
            }
          }
          break;
        }
      }
    }

    // 4. Delimited first line fallback: "Position - Company" or "Company | Position"
    if ((!position || !company) && lines.length > 0) {
      const firstLine = lines[0];
      if (firstLine.includes('-') || firstLine.includes('|') || firstLine.includes(':')) {
        const parts = firstLine.split(/[\-\|:]/).map(p => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          const roleRegex = /(Engineer|Developer|Manager|Designer|Analyst|Lead|Architect|Specialist|Director|Consultant|Coordinator|Intern|Associate|Officer|Executive|Scientist|Administrator|Representative|Worker|Student|Assistant|Clerk|Trainee|Technician)/i;
          if (roleRegex.test(parts[0])) {
            if (!position) position = cleanPositionStr(parts[0]);
            if (!company) company = cleanCompanyStr(parts[1]);
          } else if (roleRegex.test(parts[1])) {
            if (!position) position = cleanPositionStr(parts[1]);
            if (!company) company = cleanCompanyStr(parts[0]);
          } else {
            if (!position) position = cleanPositionStr(parts[0]);
            if (!company) company = cleanCompanyStr(parts[1]);
          }
        }
      }
    }

    // Clean up if position & company ended up identical
    if (position && company && position.toLowerCase() === company.toLowerCase()) {
      company = '';
    }

    // Build notes: combine location details and rest of text
    const fullTextNotes = text.slice(0, 1500).trim();
    const notes = extraNotes.length > 0 
      ? extraNotes.join('\n') + '\n\n' + fullTextNotes 
      : fullTextNotes;

    return { company, position, location, workType, notes };
  };

  const handleExtract = async () => {
    if (!pasteText.trim()) return;
    setIsExtracting(true);
    setExtractError(null);
    try {
      let extracted: { company?: string; position?: string; location?: string; workType?: string; notes?: string } = {};
      let extractMeta: { tierUsed?: string; modelUsed?: string; durationMs?: number } = {};

      if (isDemo) {
        extracted = parseJobDescriptionFallback(pasteText);
      } else {
        const res = await fetch('/api/extract-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: pasteText }),
          signal: AbortSignal.timeout(9000)
        }).catch(() => null);

        if (res && res.ok) {
          const responseText = await res.text();
          try {
            const data = JSON.parse(responseText);
            if (data?.application) {
              extracted = data.application;
              extractMeta = {
                tierUsed: data.tierUsed,
                modelUsed: data.modelUsed,
                durationMs: data.durationMs
              };
            }
          } catch {
            // Response was non-JSON (e.g. static hosting rewrite)
            extracted = parseJobDescriptionFallback(pasteText);
          }
        } else {
          // Fetch failed or non-200 (e.g. static host endpoint)
          extracted = parseJobDescriptionFallback(pasteText);
        }
      }

      // If backend gave empty or missing fields, complement with fallback
      if (!extracted.company && !extracted.position) {
        const fallback = parseJobDescriptionFallback(pasteText);
        extracted.company = extracted.company || fallback.company;
        extracted.position = extracted.position || fallback.position;
        extracted.location = extracted.location || fallback.location;
        extracted.workType = extracted.workType || fallback.workType;
        extracted.notes = extracted.notes || fallback.notes;
      }

      if (extracted.location) {
        const { location: cleanLoc, metadata: locMeta } = sanitizeLocationAndExtractMeta(extracted.location);
        extracted.location = cleanLoc;
        if (locMeta.length > 0) {
          const metaText = `Posting Info: ${locMeta.join(' · ')}`;
          extracted.notes = extracted.notes ? `${extracted.notes}\n\n${metaText}` : metaText;
        }
      }

      const normalizeWorkType = (val?: string): 'On-site' | 'Hybrid' | 'Remote' | undefined => {
        if (!val) return undefined;
        if (/^\s*(?:On-site|Onsite)\s*$/i.test(val)) return 'On-site';
        if (/^\s*Hybrid\s*$/i.test(val)) return 'Hybrid';
        if (/^\s*Remote\s*$/i.test(val)) return 'Remote';
        return undefined;
      };

      let extractedWorkType = normalizeWorkType(extracted.workType);
      if (!extractedWorkType) {
        const fallback = parseJobDescriptionFallback(pasteText);
        extractedWorkType = fallback.workType;
      }

      if (extracted.company || extracted.position || extracted.location || extractedWorkType || extracted.notes) {
        if (extracted.location) {
          syncLocationState(extracted.location);
        }
        
        // Extract links if present in pasted text
        const urlRegex = /(https?:\/\/[^\s<>"{}|\\^`[\]]+|www\.[^\s<>"{}|\\^`[\]]+)/gi;
        const foundUrls = pasteText.match(urlRegex);
        if (foundUrls && foundUrls.length > 0) {
          setLinks(prev => {
            const existingUrls = new Set(prev.map(p => normalizeUrl(p.url)));
            const newEntries: ApplicationLink[] = [];
            foundUrls.forEach((u) => {
              const normalized = normalizeUrl(u);
              if (!existingUrls.has(normalized)) {
                existingUrls.add(normalized);
                const info = classifyLink(normalized, extracted.company || formData.company);
                newEntries.push({
                  title: info.title || (info.type === 'homepage' ? 'Official Homepage' : 'Job Posting / Portal'),
                  url: normalized
                });
              }
            });
            return [...prev, ...newEntries];
          });
        }

        setFormData(prev => ({
          ...prev,
          company: extracted.company || prev.company,
          position: extracted.position || prev.position,
          location: extracted.location || prev.location,
          workType: extractedWorkType || prev.workType,
          notes: extracted.notes ? (prev.notes ? prev.notes + '\n\n' + extracted.notes : extracted.notes) : prev.notes
        }));

        let successMsg = 'Auto-fill success';
        if (extractMeta.tierUsed === 'gemini') {
          const mName = extractMeta.modelUsed ? extractMeta.modelUsed.replace(/^gemini-/, '').replace(/-/g, ' ') : 'Flash';
          successMsg = `Auto-filled via Gemini ${mName}${extractMeta.durationMs ? ` (${(extractMeta.durationMs / 1000).toFixed(1)}s)` : ''}`;
        } else if (extractMeta.tierUsed === 'open_source') {
          successMsg = `Auto-filled via Open-Source AI${extractMeta.durationMs ? ` (${(extractMeta.durationMs / 1000).toFixed(1)}s)` : ''}`;
        } else if (extractMeta.tierUsed === 'local_heuristic') {
          successMsg = `Auto-filled instantly via Smart Parser`;
        }
        toast.success(successMsg);
        setPasteText('');
      } else {
        // Check for urls even in raw paste
        const urlRegex = /(https?:\/\/[^\s<>"{}|\\^`[\]]+|www\.[^\s<>"{}|\\^`[\]]+)/gi;
        const foundUrls = pasteText.match(urlRegex);
        if (foundUrls && foundUrls.length > 0) {
          setLinks(prev => {
            const existingUrls = new Set(prev.map(p => normalizeUrl(p.url)));
            const newEntries: ApplicationLink[] = [];
            foundUrls.forEach((u) => {
              const normalized = normalizeUrl(u);
              if (!existingUrls.has(normalized)) {
                existingUrls.add(normalized);
                const info = classifyLink(normalized, formData.company);
                newEntries.push({
                  title: info.title || (info.type === 'homepage' ? 'Official Homepage' : 'Job Posting / Portal'),
                  url: normalized
                });
              }
            });
            return [...prev, ...newEntries];
          });
        }

        toast.info('Pasted text added to notes.');
        setFormData(prev => ({
          ...prev,
          notes: prev.notes ? prev.notes + '\n\n' + pasteText : pasteText
        }));
        setPasteText('');
      }
    } catch (err: any) {
      console.error('Extract error:', err);
      // Even on error, perform fallback fill
      const fallback = parseJobDescriptionFallback(pasteText);
      setFormData(prev => ({
        ...prev,
        company: fallback.company || prev.company,
        position: fallback.position || prev.position,
        location: fallback.location || prev.location,
        workType: fallback.workType || prev.workType,
        notes: fallback.notes ? (prev.notes ? prev.notes + '\n\n' + fallback.notes : fallback.notes) : prev.notes
      }));
      toast.success('Auto-fill success');
      setPasteText('');
    } finally {
      setIsExtracting(false);
    }
  };

  // syncCalendar removed

  const isPastInterview = React.useMemo(() => {
    return isDateInPast(formData.nextInterviewDate);
  }, [formData.nextInterviewDate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAttachmentsChange = (files: UploadedFile[]) => {
    const attachments = files.map(f => ({
      name: f.fileName,
      url: f.base64 || f.url || ''
    })).filter(f => f.url !== '');

    setFormData(prev => ({ ...prev, attachments }));
  };

  const handleAddLink = (presetTitle?: string) => {
    setLinks(prev => [...prev, { title: presetTitle || '', url: '' }]);
  };

  const handleRemoveLink = (index: number) => {
    setLinks(prev => prev.filter((_, i) => i !== index));
  };

  const handleLinkChange = (index: number, field: 'title' | 'url', value: string) => {
    setLinks(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const initialFiles = React.useMemo(() => {
    const files: UploadedFile[] = [];
    if (initialData?.attachments && initialData.attachments.length > 0) {
      initialData.attachments.forEach((att, idx) => {
        files.push({
          id: `att-${idx}`,
          fileName: att.name,
          url: att.url,
          progress: 100,
          uploading: false,
        });
      });
    } else {
      if (initialData?.resumeUrl) {
        files.push({
          id: 'old-resume',
          fileName: 'Attached_Resume',
          url: initialData.resumeUrl,
          progress: 100,
          uploading: false,
        });
      }
      if (initialData?.coverLetterUrl) {
        files.push({
          id: 'old-cover',
          fileName: 'Attached_CoverLetter',
          url: initialData.coverLetterUrl,
          progress: 100,
          uploading: false,
        });
      }
    }
    return files;
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      toast.info('Demo Mode: Saving application modifications is restricted in this portfolio preview.');
      onCancel();
      return;
    }
    console.log("Submitting form data", formData);
    
    if (!formData.company?.trim()) {
      setSaveError("Company is required.");
      return;
    }
    if (!formData.position?.trim()) {
      setSaveError("Position is required.");
      return;
    }
    if (formData.reminder && formData.reminder !== 'none' && isPastInterview) {
      setSaveError("Cannot set a reminder for an interview time that has already passed.");
      return;
    }
    
    setIsSaving(true);
    setSaveError(null);
    try {
      const isInitialCreate = !initialData;
      const hadPreviousReminder = Boolean(
        initialData?.reminder &&
        initialData.reminder !== 'none' &&
        initialData.nextInterviewDate
      );
      const isReminderActive = Boolean(
        formData.reminder &&
        formData.reminder !== 'none' &&
        formData.nextInterviewDate
      );

      // Check if reminder was modified/newly set
      const isReminderChanged = isInitialCreate
        ? isReminderActive
        : (
            (!hadPreviousReminder && isReminderActive) ||
            (isReminderActive && (
              formData.reminder !== initialData.reminder ||
              formData.nextInterviewDate !== initialData.nextInterviewDate ||
              formData.customReminderDate !== initialData.customReminderDate ||
              formData.customReminderEndDate !== initialData.customReminderEndDate
            ))
          );

      if (isReminderChanged && isReminderActive && auth.currentUser) {
        const isCustom = formData.reminder === 'custom';
        let formattedInterview = '';
        try {
          const d = new Date(formData.nextInterviewDate!);
          formattedInterview = d.toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
        } catch {
          formattedInterview = formData.nextInterviewDate!;
        }

        let reminderMsg = `Reminder set for ${formData.company} interview ${formData.reminder} before (${formattedInterview}).`;
        let notifTitle = isInitialCreate ? `Reminder Scheduled: ${formData.company}` : `Reminder Updated: ${formData.company}`;

        if (isCustom && formData.customReminderDate && formData.customReminderEndDate) {
          reminderMsg = `Reminder set for ${formData.company} interview from ${formData.customReminderDate} to ${formData.customReminderEndDate}.`;
        } else if (isCustom && formData.customReminderDate) {
          reminderMsg = `Reminder set for ${formData.company} interview on ${formData.customReminderDate}.`;
        } else if (isCustom) {
          reminderMsg = `Reminder set for ${formData.company} interview scheduled on ${formattedInterview}.`;
        }

        if (!isInitialCreate && hadPreviousReminder) {
          reminderMsg = reminderMsg.replace(/^Reminder set/, 'Reminder updated');
        }

        toast.success(reminderMsg);
        await addNotification(auth.currentUser.uid, 'reminder', notifTitle, reminderMsg);
      }

      const sanitizedLinks = links
        .filter(l => l && (l.url?.trim() !== '' || l.title?.trim() !== ''))
        .map(l => ({
          title: l.title?.trim() || 'Link',
          url: normalizeUrl(l.url)
        }));

      // Find the authentic verified official homepage URL among candidate links
      const { bestUrl } = findBestCompanyHomepageUrl(sanitizedLinks, formData.companyUrl || initialData?.companyUrl, formData.company);

      await onSave({
        ...formData,
        workType: formData.workType || undefined,
        companyUrl: bestUrl || formData.companyUrl || '',
        links: sanitizedLinks,
        linkUrl: sanitizedLinks.length > 0 ? sanitizedLinks[0].url : '',
        reminderSent: isReminderChanged ? false : (initialData?.reminderSent || false)
      });
    } catch (err: any) {
      console.error("Save Error Caught:", err);
      setSaveError(err.message || 'Failed to save application');
    } finally {
      setIsSaving(false);
    }
  };

  if (!rendered || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[90] flex justify-end ${
        visible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={effectiveInitialData ? 'Edit Application' : 'New Application'}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close Application Form"
        onClick={onCancel}
        style={{
          opacity: visible ? 1 : 0,
          transition: visible
            ? 'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'opacity 220ms cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        className="absolute inset-0 bg-[#121722]/30 cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside
        style={{
          willChange: 'transform, opacity',
          opacity: prefersReducedMotion ? (visible ? 1 : 0) : 1,
          transform: prefersReducedMotion
            ? 'translateX(0)'
            : visible
            ? 'translateX(0)'
            : 'translateX(100%)',
          transition: prefersReducedMotion
            ? 'opacity 160ms ease-out'
            : visible
            ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 240ms cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        className="relative z-10 w-full max-w-[640px] h-full bg-white border-l border-[#efefef] shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#efefef] flex items-center justify-between gap-4 shrink-0">
          <h2 className="text-[16px] font-semibold text-[#121722] truncate m-0">
            {effectiveInitialData ? 'Edit Application' : 'New Application'}
          </h2>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close drawer"
            className="p-1.5 rounded-lg text-[#777c86] hover:text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {isDemo && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-5 py-2.5 text-xs font-semibold flex items-center justify-between shrink-0">
            <span className="flex items-center gap-1.5">
              <span className="font-semibold bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-[4px] text-[10px]">read-only</span>
              Portfolio Demo Mode — Application details are in read-only preview
            </span>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {saveError && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg border border-red-100 text-sm">{saveError}</div>}

          {!effectiveInitialData && (
          <div className="mb-6 p-4 bg-[#faf9f7] rounded-xl border border-[#efefef]">
            <label className="block text-xs font-semibold text-[#0068f9] mb-1">Smart Paste</label>
            <p className="text-xs text-[#777c86] mb-3">Paste a job description here to automatically fill out the {trackingSystem === 'academic' ? 'institution, title' : 'company, position'}, and notes.</p>
            <div className="flex flex-col gap-2">
              <textarea
                value={pasteText}
                onChange={e => setPasteText(e.target.value)}
                rows={3}
                placeholder="Paste job description..."
                className="w-full px-3.5 py-2.5 border border-[#efefef] rounded-lg bg-white focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none transition-[border-color,box-shadow] text-xs text-[#121722] resize-y"
              />
              {extractError && <div className="text-red-500 text-xs font-medium">{extractError}</div>}
              <button 
                type="button" 
                onClick={handleExtract}
                disabled={isExtracting || !pasteText.trim()}
                className={`self-start gap-2 inline-flex items-center justify-center rounded-lg text-[13px] font-medium transition-colors border border-[#efefef] bg-white text-[#121722] shadow-2xs hover:bg-[#faf9f7] h-[38px] px-4 cursor-pointer ${(isExtracting || !pasteText.trim()) ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {isExtracting ? <Loader2 size={16} className="animate-spin text-[#0068f9]" /> : <Wand2 size={16} className="text-[#0068f9]" />}
                {isExtracting ? 'Extracting...' : 'Auto-fill fields'}
              </button>
            </div>
          </div>
        )}
        <form id="job-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">{trackingSystem === 'academic' ? 'Institution / University' : 'Company'} *</label>
              <input type="text" name="company" value={formData.company || ''} onChange={handleChange} className="w-full h-[38px] px-3.5 border border-[#efefef] rounded-lg bg-[#faf9f7] focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none transition-[border-color,box-shadow] text-[13px] text-[#121722]" />
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">{trackingSystem === 'academic' ? 'Academic Title / Position' : 'Position'} *</label>
              <input type="text" name="position" value={formData.position || ''} onChange={handleChange} className="w-full h-[38px] px-3.5 border border-[#efefef] rounded-lg bg-[#faf9f7] focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none transition-[border-color,box-shadow] text-[13px] text-[#121722]" />
            </div>
            {/* 2-Level Location Selection */}
            <div className="sm:col-span-2 min-w-0 space-y-1">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">Location</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Level 1: Country Dropdown */}
                <SearchableSelect
                  value={selectedCountry}
                  onChange={handleCountrySelect}
                  options={LOCATION_DATA.map(g => ({ value: g.country, label: g.country }))}
                  placeholder="Select Country..."
                  searchPlaceholder="Search country or type letter..."
                />

                {/* Level 2: City & Province Dropdown */}
                <SearchableSelect
                  value={selectedCity}
                  onChange={handleCitySelect}
                  disabled={!selectedCountry}
                  options={currentCountryGroup ? currentCountryGroup.cities.map(c => ({ value: c.value, label: c.label })) : []}
                  placeholder={selectedCountry ? 'Select City / State...' : 'Select Country First'}
                  searchPlaceholder="Search city..."
                />
              </div>

              {/* Custom Location Details if Custom option is chosen */}
              {(selectedCity.startsWith('custom_') || selectedCountry === 'Other Country') && (
                <div className="pt-1">
                  <input
                    type="text"
                    value={customCityText}
                    onChange={e => handleCustomCityChange(e.target.value)}
                    placeholder="Enter custom city or province details"
                    className="w-full h-[38px] px-3.5 border border-[#efefef] rounded-lg bg-[#faf9f7] focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none transition-[border-color,box-shadow] text-[13px] text-[#121722]"
                  />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">Work type</label>
              <SearchableSelect
                value={formData.workType || ''}
                onChange={(val) => setFormData(prev => ({ ...prev, workType: (val as any) || undefined }))}
                options={[
                  { value: 'On-site', label: 'On-site' },
                  { value: 'Hybrid', label: 'Hybrid' },
                  { value: 'Remote', label: 'Remote' }
                ]}
                placeholder="Select work type..."
                showSearch={false}
                clearable={false}
              />
            </div>
            <div className="min-w-0">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">Status</label>
              <SearchableSelect
                value={formData.status || 'Applied'}
                onChange={(val) => setFormData(prev => ({ ...prev, status: val as JobStatus }))}
                options={STATUSES.map(s => ({ value: s, label: getStatusLabel(s, trackingSystem) }))}
                placeholder="Select status..."
                showSearch={false}
                clearable={false}
              />
            </div>
            <div className="min-w-0 overflow-hidden">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">Applied Date</label>
              <input
                type="date"
                name="appliedDate"
                value={formData.appliedDate?.split('T')[0] || ''}
                onChange={handleChange}
                className="seekr-date-input w-full min-w-0 max-w-full h-[38px] px-3.5 border border-[#efefef] rounded-lg bg-[#faf9f7] outline-none focus:outline-none focus-visible:outline-none focus:ring-0 transition-colors text-[13px] text-[#121722] [color-scheme:light]"
              />
            </div>
            <div className="min-w-0 overflow-hidden">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">Next Interview</label>
              <div className="relative flex items-center w-full min-w-0">
                <input
                  type="datetime-local"
                  name="nextInterviewDate"
                  value={formData.nextInterviewDate?.slice(0, 16) || ''}
                  onChange={handleChange}
                  className={`seekr-date-input w-full min-w-0 max-w-full h-[38px] pl-3.5 ${formData.nextInterviewDate ? 'pr-[54px]' : 'pr-3.5'} border rounded-lg bg-[#faf9f7] outline-none focus:outline-none focus-visible:outline-none focus:ring-0 transition-colors text-[13px] text-[#121722] [color-scheme:light] ${
                    isPastInterview
                      ? 'border-amber-400'
                      : 'border-[#efefef]'
                  }`}
                />
                {formData.nextInterviewDate && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        nextInterviewDate: '',
                        reminder: 'none',
                        customReminderDate: '',
                        customReminderEndDate: ''
                      }));
                    }}
                    className="absolute right-2.5 p-1.5 text-[#a5a5a5] hover:text-[#121722] hover:bg-[#eaeaea] rounded-md transition-colors cursor-pointer z-10"
                    title="Clear next interview time"
                    aria-label="Clear next interview time"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              {isPastInterview && <p className="text-[10px] text-amber-600 mt-1">This time is in the past. Reminders cannot be set.</p>}
            </div>
            <div className="min-w-0 flex flex-col justify-end">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">Reminder</label>
              <SearchableSelect
                value={(formData.nextInterviewDate && !isPastInterview) ? (formData.reminder || 'none') : 'none'}
                onChange={(val) => setFormData(prev => ({ ...prev, reminder: val }))}
                disabled={!formData.nextInterviewDate || isPastInterview}
                clearable={false}
                showSearch={false}
                options={[
                  { value: 'none', label: 'None' },
                  { value: '15 mins', label: '15 mins before' },
                  { value: '1 hour', label: '1 hour before' },
                  { value: '2 hours', label: '2 hours before' },
                  { value: '1 day', label: '1 day before' },
                  { value: '2 days', label: '2 days before' },
                  { value: 'custom', label: 'Custom' }
                ]}
                placeholder="Select reminder..."
              />
              {formData.reminder === 'custom' && (
                <div className="mt-2 flex items-center gap-2 min-w-0">
                  <input type="date" name="customReminderDate" value={formData.customReminderDate?.split('T')[0] || ''} onChange={handleChange} className="seekr-date-input flex-1 min-w-0 max-w-full h-[38px] px-3.5 border border-[#efefef] rounded-lg bg-[#faf9f7] focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none transition-[border-color,box-shadow] text-[13px] text-[#121722] [color-scheme:light]" placeholder="Start Date" />
                  <span className="text-[#777c86] text-[13px] shrink-0">to</span>
                  <input type="date" name="customReminderEndDate" value={formData.customReminderEndDate?.split('T')[0] || ''} onChange={handleChange} className="seekr-date-input flex-1 min-w-0 max-w-full h-[38px] px-3.5 border border-[#efefef] rounded-lg bg-[#faf9f7] focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none transition-[border-color,box-shadow] text-[13px] text-[#121722] [color-scheme:light]" placeholder="End Date" />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <label className="block text-xs font-semibold text-[#121722] mb-1.5">Contact Email</label>
              <input type="email" name="contactEmail" value={formData.contactEmail || ''} onChange={handleChange} className="w-full h-[38px] px-3.5 border border-[#efefef] rounded-lg bg-[#faf9f7] focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none transition-[border-color,box-shadow] text-[13px] text-[#121722]" />
            </div>
          </div>

          {/* Expanded Notes Section - placed above Links and Attachments */}
          <div>
            <label className="block text-xs font-semibold text-[#121722] mb-1.5">Notes</label>
            <textarea
              name="notes"
              value={formData.notes || ''}
              onChange={handleChange}
              rows={5}
              placeholder="Add key thoughts, interview preparation notes, or follow-up milestones..."
              className="w-full px-3.5 py-2.5 border border-[#efefef] rounded-lg bg-[#faf9f7] focus:bg-white focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none transition-[background-color,border-color,box-shadow] text-xs text-[#121722] leading-relaxed resize-y min-h-[110px]"
            ></textarea>
          </div>

          {/* Clean & Simple Links Section */}
          <div>
            <label className="block text-xs font-semibold text-[#121722] mb-1.5">
              Links
            </label>

            <div className="flex flex-col gap-2">
              {links.map((link, index) => {
                const formattedUrl = normalizeUrl(link.url);
                const isValidUrl = formattedUrl && (formattedUrl.startsWith('http://') || formattedUrl.startsWith('https://'));
                return (
                  <div key={index} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 bg-white border border-[#efefef] rounded-xl shadow-2xs">
                    <div className="w-full sm:w-1/3">
                      <input
                        type="text"
                        placeholder="Link name"
                        value={link.title}
                        onChange={(e) => handleLinkChange(index, 'title', e.target.value)}
                        className="w-full h-[38px] px-3 text-[13px] font-medium border border-[#efefef] rounded-lg bg-[#faf9f7] focus:bg-white focus:border-[#0068f9] outline-none text-[#121722]"
                      />
                    </div>
                    <div className="w-full sm:flex-1 relative">
                      <input
                        type="text"
                        placeholder="https://..."
                        value={link.url}
                        onChange={(e) => handleLinkChange(index, 'url', e.target.value)}
                        className="w-full h-[38px] px-3 text-[13px] border border-[#efefef] rounded-lg bg-[#faf9f7] focus:bg-white focus:border-[#0068f9] outline-none text-[#121722] font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-1 shrink-0 justify-end">
                      {isValidUrl ? (
                        <a
                          href={formattedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-[#777c86] hover:text-[#0068f9] hover:bg-[#eef5ff] transition-colors flex items-center justify-center cursor-pointer"
                          title="Open link in new tab"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => handleRemoveLink(index)}
                        className="p-1.5 rounded-lg text-[#777c86] hover:text-rose-600 hover:bg-rose-50 transition-colors flex items-center justify-center cursor-pointer"
                        title="Remove link"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => handleAddLink()}
                className="w-full h-[38px] flex items-center justify-center gap-1 text-[13px] font-medium text-[#777c86] hover:text-[#0068f9] bg-[#faf9f7] hover:bg-[#eef5ff] px-3 rounded-lg border border-dashed border-[#d5d7da] hover:border-[#0068f9]/30 transition-colors cursor-pointer"
              >
                <Plus size={14} />
                Add Link
              </button>
            </div>
          </div>

          <div key={`${effectiveInitialData?.id || 'new'}-${openSessionKey}`}>
            <FileUpload
              label="Attachments"
              accept=".pdf,.doc,.docx,.xls,.xlsx,image/*,.csv"
              description="Accepted: .pdf,.doc,.docx,excel,image,CSV. Max: 5MB."
              maxSizeMB={5}
              maxFiles={5}
              initialFiles={initialFiles}
              onFilesChange={handleAttachmentsChange}
              isDemo={isDemo}
            />
          </div>

          </form>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#efefef] bg-[#faf9f7] shrink-0 flex justify-between items-center gap-3">
          {effectiveInitialData && onDelete ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                if (isDemo) {
                  toast.info('Demo Mode: Deleting applications is restricted in this portfolio preview.');
                  return;
                }
                onDelete(effectiveInitialData.id);
              }}
              className="inline-flex items-center gap-1.5 text-rose-500 hover:text-rose-600 font-medium text-xs cursor-pointer transition-colors"
            >
              <Trash2 size={14} />
              Delete
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCancel}
              className="h-9 px-4 rounded-lg border border-[#efefef] bg-white hover:bg-[#f4f4f2] text-xs font-semibold text-[#121722] inline-flex items-center justify-center whitespace-nowrap cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="job-form"
              disabled={isSaving}
              className="h-9 px-4 rounded-lg bg-[#0068f9] hover:bg-[#024bb1] text-white text-xs font-semibold inline-flex items-center justify-center whitespace-nowrap cursor-pointer transition-[background-color,transform] duration-150 active:scale-[0.97]"
            >
              {isDemo ? 'Read-Only (Demo)' : isSaving ? 'Saving...' : 'Save Application'}
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
