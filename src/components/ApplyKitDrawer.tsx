import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Download,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  Zap,
  AlertCircle,
  Loader2,
  FileText,
  Mail,
  ListChecks,
  CheckCircle2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { PreparedApplicationKit, TailoredResumeData, ApplicationKitQA } from '../types';
import { downloadTailoredCvPdf, downloadCoverLetterPdf } from '../lib/pdfExport';
import { formatCoverLetterSpacing } from '../lib/coverLetterFormat';

type DrawerTab = 'cv' | 'letter' | 'apply';

export interface ApplyKitJobContext {
  id: string | number;
  title: string;
  company_name: string;
  candidate_required_location?: string;
  url: string;
  auto_apply?: boolean;
  auto_apply_url?: string;
  employer_reply_rate?: string;
  employer_reply_speed?: string;
  fitScore?: number;
}

interface ApplyKitDrawerProps {
  isOpen: boolean;
  job: ApplyKitJobContext | null;
  kit: PreparedApplicationKit | null;
  status: 'idle' | 'generating' | 'ready' | 'error';
  errorMessage?: string;
  hasUploadedCv: boolean;
  isMarkedApplied?: boolean;
  isCvOutdated?: boolean;
  savedToCloud?: boolean;
  isDemo: boolean;
  onClose: () => void;
  onGenerate: () => void;
  onUpdateKit: (
    updates: Partial<Pick<PreparedApplicationKit, 'tailoredResume' | 'coverLetter' | 'qaItems'>>
  ) => void;
  onMarkApplied: (kit: PreparedApplicationKit | null, job: ApplyKitJobContext) => void;
  onTriggerCvUpload?: () => void;
}

function formatCompactSpeed(speed?: string): string {
  if (!speed) return '';
  const trimmed = speed.trim();
  const days = trimmed.match(/^(\d+(?:\.\d+)?)\s*days?$/i);
  if (days) return `${days[1]}d`;
  const hours = trimmed.match(/^(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)$/i);
  if (hours) return `${hours[1]}h`;
  return trimmed;
}

export function ApplyKitDrawer({
  isOpen,
  job: propJob,
  kit,
  status,
  errorMessage,
  hasUploadedCv,
  isMarkedApplied = false,
  isCvOutdated = false,
  savedToCloud = false,
  isDemo,
  onClose,
  onGenerate,
  onUpdateKit,
  onMarkApplied,
  onTriggerCvUpload,
}: ApplyKitDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('cv');
  const [draftResume, setDraftResume] = useState<TailoredResumeData | null>(null);
  const [draftLetter, setDraftLetter] = useState('');
  const [draftQa, setDraftQa] = useState<ApplicationKitQA[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isDownloadingCv, setIsDownloadingCv] = useState(false);
  const [isDownloadingLetter, setIsDownloadingLetter] = useState(false);
  const [saveIndicator, setSaveIndicator] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [cachedJob, setCachedJob] = useState<ApplyKitJobContext | null>(propJob);
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const saveTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const job = propJob || cachedJob;

  useEffect(() => {
    if (propJob) {
      setCachedJob(propJob);
    }
  }, [propJob]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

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
        setCachedJob(null);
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

  // Sync draft fields when active kit switches or finishes generating; clear whenever no CV is uploaded
  useEffect(() => {
    if (hasUploadedCv && kit) {
      setDraftResume(kit.tailoredResume);
      setDraftLetter(formatCoverLetterSpacing(kit.coverLetter));
      setDraftQa(kit.qaItems || []);
      setSaveIndicator('idle');
    } else {
      setDraftResume(null);
      setDraftLetter('');
      setDraftQa([]);
      setSaveIndicator('idle');
    }
  }, [hasUploadedCv, kit?.id, kit?.modelUsed, kit?.cvFingerprint, status]);

  // Reset tab when opening a different job
  useEffect(() => {
    if (isOpen) {
      setActiveTab('cv');
      setCopiedId(null);
    }
  }, [isOpen, propJob?.id]);

  // Escape key close handler
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  if (!rendered || !job || typeof document === 'undefined') return null;

  const scheduleSave = (
    updates: Partial<Pick<PreparedApplicationKit, 'tailoredResume' | 'coverLetter' | 'qaItems'>>
  ) => {
    if (isDemo) return;
    setSaveIndicator('saving');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      onUpdateKit(updates);
      setSaveIndicator('saved');
      window.setTimeout(() => setSaveIndicator('idle'), 1800);
    }, 800);
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      toast.error('Unable to copy to clipboard.');
    }
  };

  const handleDownloadCv = async () => {
    const resume = draftResume || kit?.tailoredResume;
    if (!resume) return;
    setIsDownloadingCv(true);
    try {
      const filename = await downloadTailoredCvPdf(resume, job.company_name, job.title);
      toast.success(`Downloaded ${filename}`);
    } catch (err) {
      console.error('CV PDF export failed:', err);
      toast.error('Could not generate CV PDF. Please try again.');
    } finally {
      setIsDownloadingCv(false);
    }
  };

  const handleDownloadLetter = async () => {
    const letter = draftLetter || kit?.coverLetter;
    if (!letter) return;
    const resume = draftResume || kit?.tailoredResume;
    setIsDownloadingLetter(true);
    try {
      const filename = await downloadCoverLetterPdf(
        letter,
        {
          fullName: resume?.fullName || 'Candidate',
          email: resume?.contact?.email,
          phone: resume?.contact?.phone,
          location: resume?.contact?.location,
        },
        job.company_name,
        job.title
      );
      toast.success(`Downloaded ${filename}`);
    } catch (err) {
      console.error('Cover letter PDF export failed:', err);
      toast.error('Could not generate cover letter PDF. Please try again.');
    } finally {
      setIsDownloadingLetter(false);
    }
  };

  const updateBullet = (expIdx: number, bulletIdx: number, value: string) => {
    if (!draftResume) return;
    const nextExp = draftResume.experience.map((exp, i) => {
      if (i !== expIdx) return exp;
      const bullets = [...exp.bullets];
      bullets[bulletIdx] = value;
      return { ...exp, bullets };
    });
    const nextResume = { ...draftResume, experience: nextExp };
    setDraftResume(nextResume);
    scheduleSave({ tailoredResume: nextResume });
  };

  const updateQaAnswer = (qaId: string, answer: string) => {
    const nextQa = draftQa.map((item) => (item.id === qaId ? { ...item, answer } : item));
    setDraftQa(nextQa);
    scheduleSave({ qaItems: nextQa });
  };

  const effectiveKit = hasUploadedCv ? kit : null;
  const isGenerating = status === 'generating';
  const hasTailoredResults = Boolean(hasUploadedCv && effectiveKit && !isGenerating);
  const isApplied = Boolean(isMarkedApplied || effectiveKit?.appliedAt);
  const qaCount = hasTailoredResults ? draftQa.length : 0;
  const replyRate = effectiveKit?.employerReplyRate || job.employer_reply_rate;
  const replySpeed = effectiveKit?.employerReplySpeed || job.employer_reply_speed;
  const autoApplyUrl = effectiveKit?.autoApplyUrl || (job.auto_apply ? job.auto_apply_url : undefined);

  const tabs: Array<{ id: DrawerTab; label: string; icon: React.ReactNode }> = [
    { id: 'cv', label: 'Tailored CV', icon: <FileText size={14} /> },
    { id: 'letter', label: 'Cover Letter', icon: <Mail size={14} /> },
    {
      id: 'apply',
      label: qaCount > 0 ? `Assisted Apply (${qaCount})` : 'Assisted Apply',
      icon: <ListChecks size={14} />,
    },
  ];

  const renderSkeleton = () => (
    <div className="space-y-4 animate-pulse py-2" aria-live="polite" aria-busy="true">
      <div className="flex items-center gap-2 text-xs font-medium text-[#0068F9]">
        <Loader2 size={14} className="animate-spin" />
        <span>Preparing tailored CV, cover letter, and screening answers…</span>
      </div>
      <div className="h-5 w-48 bg-[#efefef] rounded" />
      <div className="h-3 w-72 bg-[#f3f3f1] rounded" />
      <div className="space-y-2 pt-3 border-t border-[#efefef]">
        <div className="h-3 w-full bg-[#f3f3f1] rounded" />
        <div className="h-3 w-11/12 bg-[#f3f3f1] rounded" />
        <div className="h-3 w-4/5 bg-[#f3f3f1] rounded" />
      </div>
      <div className="space-y-2 pt-3 border-t border-[#efefef]">
        <div className="h-4 w-40 bg-[#efefef] rounded" />
        <div className="h-3 w-full bg-[#f3f3f1] rounded" />
        <div className="h-3 w-5/6 bg-[#f3f3f1] rounded" />
        <div className="h-3 w-3/4 bg-[#f3f3f1] rounded" />
      </div>
    </div>
  );

  return createPortal(
    <div
      className={`fixed inset-0 z-[90] flex justify-end ${
        visible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={`Apply Kit for ${job.title} at ${job.company_name}`}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close Apply Kit"
        onClick={onClose}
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
        <div className="px-5 py-4 border-b border-[#efefef] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-[16px] font-semibold text-[#121722] truncate">
                {job.url ? (
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0068F9] hover:underline underline-offset-2 transition-colors"
                  >
                    {job.title}
                  </a>
                ) : (
                  job.title
                )}
              </h2>
              {hasUploadedCv && typeof job.fitScore === 'number' && (
                <span
                  className={`text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    job.fitScore >= 85
                      ? 'text-[#0068F9]'
                      : job.fitScore >= 70
                      ? 'text-[#0068F9]'
                      : 'text-[#525866]'
                  }`}
                >
                  {job.fitScore}% fit
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#525866] tabular-nums">
              {job.url ? (
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#121722] hover:text-[#0068F9] hover:underline underline-offset-2 transition-colors"
                >
                  {job.company_name}
                </a>
              ) : (
                <span className="font-medium text-[#121722]">{job.company_name}</span>
              )}
              {job.candidate_required_location && (
                <>
                  <span aria-hidden="true" className="text-[#c4c8d0]">·</span>
                  <span>{job.candidate_required_location}</span>
                </>
              )}
              {replyRate && (
                <>
                  <span aria-hidden="true" className="text-[#c4c8d0]">·</span>
                  <span className="text-[#0068F9] font-medium">{replyRate} reply</span>
                </>
              )}
              {replySpeed && (
                <>
                  <span aria-hidden="true" className="text-[#c4c8d0]">·</span>
                  <span>~{formatCompactSpeed(replySpeed)} avg</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-1.5 rounded-lg text-[#777c86] hover:text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Underline Tabs */}
        <div className="px-5 border-b border-[#efefef] flex items-center justify-between gap-2 shrink-0 bg-[#faf9f7]/60">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar" role="tablist">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative h-10 px-3 inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive ? 'text-[#0068F9]' : 'text-[#525866] hover:text-[#121722]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#0068F9] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {kit && hasUploadedCv && !isGenerating && !isDemo && (
            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#121722] whitespace-nowrap shrink-0 cursor-pointer py-1.5 px-2 rounded-md hover:bg-white transition-colors"
            >
              <RefreshCw size={12} />
              <span>Regenerate</span>
            </button>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {!hasUploadedCv ? (
            <div className="py-12 px-4 text-center space-y-3 border border-dashed border-[#dcdcdc] rounded-xl bg-[#faf9f7]">
              <div className="w-10 h-10 rounded-lg bg-white border border-[#efefef] mx-auto flex items-center justify-center text-[#525866]">
                <Upload size={18} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#121722]">Upload your base CV first</p>
                <p className="text-xs text-[#525866] max-w-sm mx-auto leading-relaxed">
                  Seekr uses your real experience to prepare a tailored CV, cover letter, and copy-ready answers without fabricating credentials.
                </p>
              </div>
              {onTriggerCvUpload && (
                <button
                  type="button"
                  onClick={onTriggerCvUpload}
                  className="h-9 px-4 rounded-lg bg-[#0068F9] hover:bg-[#024bb1] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Upload size={13} />
                  <span>Upload CV</span>
                </button>
              )}
            </div>
          ) : isGenerating ? (
            renderSkeleton()
          ) : status === 'error' && !kit ? (
            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/70 space-y-3">
              <div className="flex items-start gap-2.5 text-rose-800">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold">Could not prepare this Application Kit</p>
                  <p className="mt-0.5 text-rose-700">{errorMessage || 'Please try again in a moment.'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onGenerate}
                className="h-8 px-3.5 rounded-lg bg-white border border-rose-200 text-rose-800 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={12} />
                <span>Retry</span>
              </button>
            </div>
          ) : !kit ? (
            <div className="py-12 px-4 text-center space-y-3 border border-[#efefef] rounded-xl bg-[#faf9f7]">
              <p className="text-sm font-semibold text-[#121722]">Ready to prepare this Application Kit</p>
              <p className="text-xs text-[#525866] max-w-sm mx-auto leading-relaxed">
                Generate a tailored CV, cover letter, and copy-ready answers aligned with {job.company_name}&apos;s role requirements.
              </p>
              <button
                type="button"
                onClick={onGenerate}
                className="h-9 px-4 rounded-lg bg-[#0068F9] hover:bg-[#024bb1] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Tailor CV &amp; Letter</span>
              </button>
            </div>
          ) : (
            <>
              {isCvOutdated && (
                <div className="px-3 py-2 rounded-lg border border-amber-200 bg-amber-50/70 flex items-center justify-between gap-3 text-xs text-amber-900">
                  <span>Your base CV changed since this kit was created.</span>
                  <button
                    type="button"
                    onClick={onGenerate}
                    className="font-semibold underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Refresh kit
                  </button>
                </div>
              )}

              {status === 'error' && errorMessage && (
                <div className="px-3 py-2 rounded-lg border border-rose-200 bg-rose-50/70 flex items-center justify-between gap-3 text-xs text-rose-800">
                  <span>{errorMessage}</span>
                  <button
                    type="button"
                    onClick={onGenerate}
                    className="font-semibold underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {activeTab === 'cv' && draftResume && (
                <div className="space-y-5">
                  {/* Header Block */}
                  <div className="space-y-1">
                    <div className="text-lg font-bold text-[#121722]">{draftResume.fullName}</div>
                    <input
                      type="text"
                      value={draftResume.title}
                      readOnly={isDemo}
                      aria-label="Tailored CV headline"
                      onChange={(e) => {
                        if (isDemo) return;
                        const next = { ...draftResume, title: e.target.value };
                        setDraftResume(next);
                        scheduleSave({ tailoredResume: next });
                      }}
                      className={`w-full text-sm font-medium text-[#3b4252] bg-transparent border-b border-transparent py-0.5 focus:outline-none transition-colors ${
                        isDemo ? 'cursor-default' : 'hover:border-[#dcdcdc] focus:border-[#0068F9]'
                      }`}
                    />
                    <div className="text-xs text-[#64748b] pt-0.5">
                      {[
                        draftResume.contact?.email,
                        draftResume.contact?.phone,
                        draftResume.contact?.location,
                        draftResume.contact?.linkedin,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="space-y-1.5 pt-3 border-t border-[#efefef]">
                    <label
                      htmlFor="apply-kit-cv-summary"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#0068F9]"
                    >
                      Summary
                    </label>
                    <textarea
                      id="apply-kit-cv-summary"
                      rows={4}
                      value={draftResume.summary}
                      readOnly={isDemo}
                      onChange={(e) => {
                        if (isDemo) return;
                        const next = { ...draftResume, summary: e.target.value };
                        setDraftResume(next);
                        scheduleSave({ tailoredResume: next });
                      }}
                      className={`w-full text-[13px] leading-relaxed text-[#121722] bg-[#faf9f7] border border-[#efefef] rounded-lg p-3 focus:outline-none transition-colors resize-y ${
                        isDemo ? 'cursor-default' : 'focus:border-[#0068F9] focus:bg-white'
                      }`}
                    />
                  </div>

                  {/* Skills */}
                  {(draftResume.skills?.technical?.length > 0 ||
                    draftResume.skills?.tools?.length > 0 ||
                    draftResume.skills?.domain?.length > 0) && (
                    <div className="space-y-2 pt-3 border-t border-[#efefef]">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0068F9]">
                        Skills
                      </div>
                      <div className="space-y-1.5 text-xs leading-relaxed text-[#334155]">
                        {draftResume.skills.technical?.length > 0 && (
                          <p>
                            <span className="font-semibold text-[#121722]">Technical: </span>
                            {draftResume.skills.technical.join(', ')}
                          </p>
                        )}
                        {draftResume.skills.tools?.length > 0 && (
                          <p>
                            <span className="font-semibold text-[#121722]">Tools: </span>
                            {draftResume.skills.tools.join(', ')}
                          </p>
                        )}
                        {draftResume.skills.domain?.length > 0 && (
                          <p>
                            <span className="font-semibold text-[#121722]">Domain: </span>
                            {draftResume.skills.domain.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Experience */}
                  {draftResume.experience?.length > 0 && (
                    <div className="space-y-4 pt-3 border-t border-[#efefef]">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0068F9]">
                        Experience
                      </div>
                      {draftResume.experience.map((exp, expIdx) => (
                        <div key={`${exp.company}-${expIdx}`} className="space-y-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="text-[13px] font-semibold text-[#121722]">
                              {exp.role}{' '}
                              <span className="font-normal text-[#525866]">· {exp.company}</span>
                            </div>
                            <span className="text-xs text-[#64748b] tabular-nums">
                              {[exp.period, exp.location].filter(Boolean).join(' · ')}
                            </span>
                          </div>
                          <ul className="space-y-1.5">
                            {(exp.bullets || []).map((bullet, bIdx) => (
                              <li key={bIdx} className="flex items-start gap-2">
                                <span className="text-[#94a3b8] mt-1.5 text-xs select-none">•</span>
                                <textarea
                                  rows={2}
                                  value={bullet}
                                  readOnly={isDemo}
                                  aria-label={`${exp.company} bullet ${bIdx + 1}`}
                                  onChange={(e) => {
                                    if (isDemo) return;
                                    updateBullet(expIdx, bIdx, e.target.value);
                                  }}
                                  className={`flex-1 text-xs leading-relaxed text-[#1e293b] bg-transparent border border-transparent rounded px-2 py-1 focus:outline-none resize-none transition-colors ${
                                    isDemo ? 'cursor-default' : 'hover:bg-[#faf9f7] focus:bg-[#faf9f7] focus:border-[#0068F9]/40'
                                  }`}
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Education */}
                  {draftResume.education?.length > 0 && (
                    <div className="space-y-2 pt-3 border-t border-[#efefef]">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0068F9]">
                        Education
                      </div>
                      {draftResume.education.map((edu, idx) => (
                        <div key={idx} className="flex items-baseline justify-between gap-2 text-xs">
                          <div>
                            <span className="font-semibold text-[#121722]">{edu.degree}</span>
                            <span className="text-[#525866]"> · {edu.institution}</span>
                            {edu.details && (
                              <span className="block text-[#64748b] mt-0.5">{edu.details}</span>
                            )}
                          </div>
                          <span className="text-[#64748b] tabular-nums shrink-0">{edu.year}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'letter' && (
                <div className="space-y-2.5">
                  <textarea
                    value={draftLetter}
                    aria-label="Tailored cover letter text"
                    wrap="soft"
                    readOnly={isDemo}
                    onChange={(e) => {
                      if (isDemo) return;
                      setDraftLetter(e.target.value);
                      scheduleSave({ coverLetter: e.target.value });
                    }}
                    rows={18}
                    className={`w-full text-[13px] leading-relaxed text-[#121722] bg-[#faf9f7] border border-[#efefef] rounded-xl p-4 focus:outline-none transition-colors resize-y whitespace-pre-wrap break-words ${
                      isDemo ? 'cursor-default' : 'focus:border-[#0068F9] focus:bg-white'
                    }`}
                  />

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(formatCoverLetterSpacing(draftLetter), 'cover-letter')}
                      className="h-8 px-3 rounded-lg border border-[#efefef] bg-white hover:bg-[#faf9f7] text-xs font-semibold text-[#121722] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      {copiedId === 'cover-letter' ? (
                        <>
                          <Check size={13} className="text-[#0068F9]" />
                          <span className="text-[#0068F9]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} className="text-[#525866]" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'apply' && (
                <div className="space-y-5">
                  {autoApplyUrl && (
                    <div className="pb-4 border-b border-[#efefef]">
                      <a
                        href={autoApplyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 px-3.5 rounded-lg border border-[#0068F9]/25 bg-[#f5f9ff] hover:bg-[#e8f1ff] text-[#0068F9] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Zap size={12} />
                        <span>Haystack Auto Apply</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  )}

                  {/* Screening Answers */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0068F9]">
                        Screening answers
                      </span>
                      <span className="text-xs text-[#64748b] tabular-nums">
                        {draftQa.length}
                      </span>
                    </div>

                    {draftQa.length === 0 ? (
                      <p className="text-xs text-[#525866] py-4">
                        No screening answers yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#efefef] border-y border-[#efefef]">
                        {draftQa.map((item) => {
                          const isCopied = copiedId === item.id;
                          return (
                            <div key={item.id} className="py-3.5 space-y-2">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 text-[13px] font-medium text-[#121722] leading-snug">
                                  {item.question}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(item.answer, item.id)}
                                  className="h-7 px-2.5 rounded-md border border-[#efefef] bg-white hover:bg-[#faf9f7] text-xs font-semibold text-[#121722] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                                >
                                  {isCopied ? (
                                    <>
                                      <Check size={12} className="text-[#0068F9]" />
                                      <span className="text-[#0068F9]">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={12} className="text-[#525866]" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <textarea
                                rows={3}
                                value={item.answer}
                                readOnly={isDemo}
                                aria-label={`Answer for ${item.question}`}
                                onChange={(e) => {
                                  if (isDemo) return;
                                  updateQaAnswer(item.id, e.target.value);
                                }}
                                className={`w-full text-xs leading-relaxed text-[#334155] bg-[#faf9f7] border border-[#efefef] rounded-lg p-2.5 focus:outline-none transition-colors resize-y ${
                                  isDemo ? 'cursor-default' : 'focus:border-[#0068F9] focus:bg-white'
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#efefef] bg-[#faf9f7] flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-[#64748b] truncate">
            {isDemo
              ? 'Demo preview · Read-only'
              : !hasUploadedCv
              ? ''
              : saveIndicator === 'saving'
              ? 'Saving changes…'
              : saveIndicator === 'saved'
              ? 'Changes saved'
              : effectiveKit
              ? savedToCloud
                ? 'Saved to your account'
                : 'Saved locally'
              : ''}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasTailoredResults && activeTab === 'cv' && draftResume && (
              <button
                type="button"
                disabled={isDownloadingCv}
                onClick={handleDownloadCv}
                className="h-9 px-3.5 rounded-lg border border-[#efefef] bg-white hover:bg-[#f4f4f2] disabled:opacity-60 text-xs font-semibold text-[#121722] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {isDownloadingCv ? (
                  <Loader2 size={13} className="animate-spin text-[#525866]" />
                ) : (
                  <Download size={13} className="text-[#525866]" />
                )}
                <span>Download CV</span>
              </button>
            )}
            {hasTailoredResults && activeTab === 'letter' && (draftLetter.trim() || effectiveKit?.coverLetter?.trim()) && (
              <button
                type="button"
                disabled={isDownloadingLetter}
                onClick={handleDownloadLetter}
                className="h-9 px-3.5 rounded-lg border border-[#efefef] bg-white hover:bg-[#f4f4f2] disabled:opacity-60 text-xs font-semibold text-[#121722] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {isDownloadingLetter ? (
                  <Loader2 size={13} className="animate-spin text-[#525866]" />
                ) : (
                  <Download size={13} className="text-[#525866]" />
                )}
                <span>Download Letter</span>
              </button>
            )}
            <button
              type="button"
              disabled={isApplied}
              onClick={() => onMarkApplied(effectiveKit, job)}
              className={`h-9 px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-[background-color,border-color,color,transform] duration-150 ${
                isApplied
                  ? 'bg-[#0068f9] border-[#0068f9] text-white cursor-default'
                  : 'bg-[#f5f9ff] hover:bg-[#e8f1ff] border-[#0068f9]/25 text-[#0068f9] cursor-pointer active:scale-[0.97]'
              }`}
            >
              <CheckCircle2 size={14} />
              <span>{isApplied ? 'Marked as Applied' : 'Mark as Applied'}</span>
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
