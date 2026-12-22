import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { JobApplication, JobStatus, UserResume, toCanonicalStatus, getStatusLabel, AppNotification } from '../types';
import { getApplications, addApplication, updateApplication, deleteApplication, addApplicationsBatch, deleteAllApplications } from '../db/applications';
import { Kanban } from './Kanban';
import type { OverviewIndustryRoleFilter, OverviewSankeyTab } from './SankeyChart';
import { FileUpload } from './FileUpload';
import { exportCsv } from '../lib/csv';
import { Footer } from './Footer';
import { NotificationCenter } from './NotificationCenter';
import { CommandSearch } from './CommandSearch';
import { Plus, Download, Upload, LayoutDashboard, BarChart3, LogOut, Loader2, Calendar, Trash2, Settings, X, Twitter, Github, Linkedin, Globe, Clock } from 'lucide-react';
import { auth, logout } from '../lib/firebase';
import Papa from 'papaparse';
import { addNotification } from '../lib/notifications';
import { toast } from 'sonner';
import { DEMO_APPLICATIONS } from '../data/seekrDemoData';
import { TailoredResumeData } from '../types';
import { lazyWithRetry } from '../lib/lazyWithRetry';

const Analytics = lazyWithRetry(() => import('./Analytics').then((m) => ({ default: m.Analytics })));
const GlobalMarket = lazyWithRetry(() => import('./GlobalMarket').then((m) => ({ default: m.GlobalMarket })));
const SankeyChart = lazyWithRetry(() => import('./SankeyChart').then((m) => ({ default: m.SankeyChart })));
const JobForm = lazyWithRetry(() => import('./JobForm').then((m) => ({ default: m.JobForm })));
const NotificationsPage = lazyWithRetry(() => import('./NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const SettingsPage = lazyWithRetry(() => import('./SettingsPage').then((m) => ({ default: m.SettingsPage })));
const CVMatchAssessment = lazyWithRetry(() => import('./CVMatchAssessment').then((m) => ({ default: m.CVMatchAssessment })));
const EvaluateHistoryPage = lazyWithRetry(() => import('./EvaluateHistoryPage').then((m) => ({ default: m.EvaluateHistoryPage })));
const CompanyIntelligenceStudio = lazyWithRetry(() => import('./CompanyIntelligenceStudio').then((m) => ({ default: m.CompanyIntelligenceStudio })));
const CoverLetterStudio = lazyWithRetry(() => import('./CoverLetterStudio').then((m) => ({ default: m.CoverLetterStudio })));
const InterviewPrepStudio = lazyWithRetry(() => import('./InterviewPrepStudio').then((m) => ({ default: m.InterviewPrepStudio })));
const ResumeTemplateStudio = lazyWithRetry(() => import('./ResumeTemplateStudio').then((m) => ({ default: m.ResumeTemplateStudio })));
import { SidebarNav } from './SidebarNav';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { isRoleInTrackingSystem } from '../data/roles';
import { getStoredLocalResume, getUserResume, RESUME_UPDATED_EVENT } from '../db/resumes';
import { OnboardingModal } from './OnboardingModal';
import { getAccountScopeId, purgeAllGuestAndLegacyData } from '../lib/accountStorage';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CollapsedBottomDock, DockActiveTabsState, DockSubTabTarget } from './CollapsedBottomDock';
import { WorkspaceTabsVisibilityContext } from './ui/collapsible-tabs-header';
import { PendingEvaluatorTransfer } from '../lib/evaluatorRoleMatcher';
import { parseSharedMarketFromUrl, clearPendingSharedMarket, SharedMarketRoute } from '../lib/marketShare';
import { resolveJobAlertTargetSystem, hydrateJobAlertFromNotification } from '../lib/marketPreferences';
import { findMatchingApplication, extractJobLinkFromNotes } from '../lib/applicationMatch';

interface DashboardProps {
  isDemo?: boolean;
}

// Mimic placeholder content for quick manual editing in studios
const MIMIC_COVER_LETTER = `Dear Hiring Manager,

I am writing to express my strong enthusiasm for the [Target Role / Position] role at [Target Company Name]. With a solid background in [Core Specialization] and a demonstrated track record of [Key Achievement], I am excited about the opportunity to contribute directly to your team.

In my recent experience as [Recent Role / Title] at [Previous Organization], I spearheaded initiatives that [Specific Project Highlight, e.g., improved system reliability by 35%]. My technical and operational approach centers on [Key Skill 1], [Key Skill 2], and cross-functional collaboration to deliver dependable, high-quality outcomes.

What draws me specifically to [Target Company Name] is your commitment to [Company Mission / Product Innovation]. I am eager to leverage my expertise to support your upcoming milestones and contribute to your team culture.

Thank you for your time and consideration. I welcome the opportunity to discuss how my experience aligns with your team's objectives.

Sincerely,

[Your Full Name]`;

const MIMIC_INTERVIEW_PREP = `1. EXECUTIVE POSITIONING & STRATEGY

• Target Role: [Target Position] at [Target Company]
• Core Value Proposition: [Top 2-3 technical strengths and measurable value you deliver]
• Domain Focus: [Key frameworks, system architecture, or engineering practices]

2. STAR FRAMEWORK INTERVIEW RESPONSE

Question: Walk me through a challenging problem or technical bottleneck you resolved.
• Situation: [Describe the challenge, context, and existing constraints]
• Task: [Your specific goal and engineering objectives]
• Action: [Key technical decisions, implementation steps, and coordination]
• Result: [Quantifiable performance gain, reliability improvement, or business impact]

3. HIGH-IMPACT QUESTIONS TO ASK THE INTERVIEWER

• What are the highest priority technical initiatives planned for the next two quarters?
• How does the team evaluate success for this role during the first 90 days?
• How are architectural decisions, code reviews, and production releases structured?`;

const MIMIC_RESUME_DATA: TailoredResumeData = {
  fullName: 'Your Full Name',
  title: 'Target Professional Role',
  contact: {
    email: 'your.email@example.com',
    phone: '+1 (555) 012-3456',
    location: 'City, State / Remote',
    linkedin: 'linkedin.com/in/yourprofile',
    github: 'github.com/yourusername',
    website: 'yourportfolio.dev'
  },
  summary: 'Results-driven professional with demonstrated expertise in [Core Domain / Specialization]. Proven track record of architecting scalable solutions, optimizing performance, and collaborating cross-functionally to achieve measurable organizational goals.',
  skills: {
    technical: ['Primary Skill 1', 'Primary Skill 2', 'Modern Frameworks', 'System Architecture', 'Database Design'],
    tools: ['Git', 'Docker', 'CI/CD Pipelines', 'Testing Suites', 'Cloud Infrastructure'],
    domain: ['Problem Solving', 'Performance Optimization', 'Agile Delivery', 'Code Review & Mentorship']
  },
  experience: [
    {
      role: 'Senior / Lead Role Title',
      company: 'Current or Recent Organization',
      location: 'City, State',
      period: '2022 - Present',
      bullets: [
        'Spearheaded key initiatives that increased operational efficiency and performance by 30%.',
        'Architected and implemented modular, reusable components adopted across cross-functional teams.',
        'Mentored team members and established standardized documentation and automated testing protocols.'
      ]
    },
    {
      role: 'Professional / Engineer Title',
      company: 'Previous Organization',
      location: 'City, State',
      period: '2020 - 2022',
      bullets: [
        'Delivered scalable, high-impact features on schedule adhering to strict quality and accessibility guidelines.',
        'Collaborated with product managers and designers to refine user stories and technical specifications.'
      ]
    }
  ],
  education: [
    {
      degree: 'B.S. in Your Field of Study',
      institution: 'University Name',
      year: '2020',
      details: 'Academic Honors'
    }
  ],
  projects: [
    {
      name: 'Key Project or Initiative',
      description: 'Designed and deployed an end-to-end solution solving critical user challenges with measurable performance improvements.',
      link: 'github.com/yourusername/project'
    }
  ]
};

// Keep track of which apps have already triggered an auto-ghosting notification in this session
const recentlyGhostedIds = new Set<string>();

const isCompactViewport = () => {
  if (typeof window === 'undefined') return false;
  const w = window.innerWidth;
  if (w < 1024) return true;
  return w <= 1024 && window.matchMedia?.('(pointer: coarse)').matches === true;
};

export function Dashboard({ isDemo = false }: DashboardProps) {
  const prefersReducedMotion = useReducedMotion();
  const accountScope = getAccountScopeId(auth.currentUser, isDemo);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const syncLockRef = useRef(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => !isCompactViewport());
  const wasCompactRef = useRef<boolean>(isCompactViewport());
  const mainRef = useRef<HTMLElement | null>(null);
  const [tabsHidden, setTabsHidden] = useState(false);
  const [sharedMarketTarget, setSharedMarketTarget] = useState<SharedMarketRoute | null>(() => parseSharedMarketFromUrl());
  const [view, setView] = useState<
    | 'sankey'
    | 'kanban'
    | 'analytics'
    | 'cv-match'
    | 'notifications'
    | 'settings'
    | 'eval-history'
    | 'global-market'
    | 'company-intel'
    | 'studio-cover-letter'
    | 'studio-interview-prep'
    | 'studio-personal-story'
    | 'studio-resume'
  >(() => (parseSharedMarketFromUrl() ? 'global-market' : 'sankey'));
  const [trackingSystem, setTrackingSystem] = useState<'industry' | 'academic'>(() => {
    const sharedSys = parseSharedMarketFromUrl()?.system;
    if (sharedSys) return sharedSys;
    try {
      const saved = localStorage.getItem(`seekr_tracking_system_${accountScope}`);
      if (saved === 'academic' || saved === 'industry') return saved;
    } catch {}
    return 'industry';
  });
  const [industryRole, setIndustryRole] = useState<string>(() => {
    try {
      return localStorage.getItem(`seekr_selected_role_industry_${accountScope}`) || '';
    } catch {
      return '';
    }
  });

  const [academicRole, setAcademicRole] = useState<string>(() => {
    try {
      return localStorage.getItem(`seekr_selected_role_academic_${accountScope}`) || '';
    } catch {
      return '';
    }
  });

  const selectedRole = trackingSystem === 'academic' ? academicRole : industryRole;

  const handleSetSelectedRole = (role: string) => {
    if (trackingSystem === 'academic') {
      setAcademicRole(role);
      try {
        if (role) {
          localStorage.setItem(`seekr_selected_role_academic_${accountScope}`, role);
        } else {
          localStorage.removeItem(`seekr_selected_role_academic_${accountScope}`);
        }
      } catch (e) {}
    } else {
      setIndustryRole(role);
      try {
        if (role) {
          localStorage.setItem(`seekr_selected_role_industry_${accountScope}`, role);
        } else {
          localStorage.removeItem(`seekr_selected_role_industry_${accountScope}`);
        }
      } catch (e) {}
    }
  };

  const handleSetTrackingSystem = (sys: 'industry' | 'academic') => {
    setTrackingSystem(sys);
    try {
      localStorage.setItem(`seekr_tracking_system_${accountScope}`, sys);
    } catch {}
    // Never remove or reset pre-selected roles when switching Seekr back and forth
  };

  // Onboarding state strictly for genuine new users
  // Initialized to false so existing accounts and returning users never see the pop-up
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);

  const [storedResume, setStoredResume] = useState<UserResume | null>(() => {
    const uid = auth.currentUser?.uid;
    return uid ? getStoredLocalResume(uid) : null;
  });

  useEffect(() => {
    const fetchResume = async () => {
      const uid = auth.currentUser?.uid;
      if (uid) {
        const resume = await getUserResume(uid);
        if (resume) {
          setStoredResume(resume);
          // Existing CV in database indicates existing user
          try {
            localStorage.setItem(`seekr_onboarded_${uid}`, 'true');
          } catch {}
          setShowOnboarding(false);
        }
      }
    };
    fetchResume();

    const handleResumeUpdated = (e: any) => {
      setStoredResume(e.detail as UserResume | null);
    };
    window.addEventListener(RESUME_UPDATED_EVENT, handleResumeUpdated);
    return () => {
      window.removeEventListener(RESUME_UPDATED_EVENT, handleResumeUpdated);
    };
  }, [auth.currentUser?.uid]);

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
    try {
      const uid = isDemo ? 'demo' : (auth.currentUser?.uid || 'guest');
      localStorage.setItem(`seekr_onboarded_${uid}`, 'true');
    } catch {}
  };

  const [companyIntelTarget, setCompanyIntelTarget] = useState<{ companyName?: string; websiteUrl?: string }>({});

  const handleNavigateToTeardown = (companyName: string, websiteUrl?: string) => {
    setCompanyIntelTarget({ companyName, websiteUrl });
    setView('company-intel');
    setIsFormOpen(false);
  };

  const filteredApplications = useMemo(() => {
    if (isDemo) {
      // In Demo Mode, always display all 12 mock applications with their diverse statuses
      return applications;
    }
    return applications.filter(app => (app.trackingSystem || 'industry') === trackingSystem);
  }, [applications, trackingSystem, isDemo]);
  const [editingApp, setEditingApp] = useState<JobApplication | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [hasOpenedJobForm, setHasOpenedJobForm] = useState(false);

  useEffect(() => {
    if (isFormOpen) setHasOpenedJobForm(true);
  }, [isFormOpen]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [nestedBreadcrumb, setNestedBreadcrumb] = useState<{label: string; onBack: () => void} | null>(null);

  useEffect(() => {
    setNestedBreadcrumb(null);
    if (view !== 'global-market' && sharedMarketTarget) {
      clearPendingSharedMarket();
      setSharedMarketTarget(null);
    }
  }, [view, sharedMarketTarget]);

  const [locationFilter, setLocationFilter] = useState<string | null>(null);
  const [kanbanLayoutMode, setKanbanLayoutMode] = useState<'kanban' | 'list'>('kanban');
  const [kanbanStatusFilter, setKanbanStatusFilter] = useState<JobStatus | null>(null);
  const [kanbanOverviewFilter, setKanbanOverviewFilter] = useState<OverviewIndustryRoleFilter | null>(null);
  const [focusedAppId, setFocusedAppId] = useState<string | null>(null);

  const tabRequestSeqRef = useRef(0);
  const [activeTabs, setActiveTabs] = useState<DockActiveTabsState>({
    sankey: 'process',
    kanban: 'active',
    companyIntel: 'explorer',
    coverLetterStyle: 'modern',
    resume: 'preview',
  });
  const [sankeyTabReq, setSankeyTabReq] = useState<{ tab: OverviewSankeyTab; seq: number } | null>(null);
  const [kanbanTabReq, setKanbanTabReq] = useState<{ tab: 'active' | 'inactive' | 'wishlist'; seq: number } | null>(null);
  const [companyIntelTabReq, setCompanyIntelTabReq] = useState<{ tab: 'explorer' | 'history'; seq: number } | null>(null);
  const [coverLetterStyleReq, setCoverLetterStyleReq] = useState<{ style: 'modern' | 'classic' | 'executive'; seq: number } | null>(null);
  const [resumeTabReq, setResumeTabReq] = useState<{ tab: 'preview' | 'edit'; seq: number } | null>(null);
  const [marketTabReq, setMarketTabReq] = useState<{ tab: 'market' | 'for-you'; seq: number } | null>(null);
  const evaluatorTransferSeqRef = useRef(0);
  const [pendingEvaluatorTransfer, setPendingEvaluatorTransfer] = useState<PendingEvaluatorTransfer | null>(null);

  const handleNavigateToJobsForYou = (notification?: AppNotification) => {
    const targetSystem = resolveJobAlertTargetSystem(notification, accountScope, trackingSystem);
    hydrateJobAlertFromNotification(notification, accountScope, targetSystem);
    if (targetSystem !== trackingSystem) {
      handleSetTrackingSystem(targetSystem);
    }
    const seq = ++tabRequestSeqRef.current;
    setSharedMarketTarget(null);
    setMarketTabReq({ tab: 'for-you', seq });
    setView('global-market');
  };

  const handleSendToEvaluator = (payload: Omit<PendingEvaluatorTransfer, 'seq'>) => {
    const seq = ++evaluatorTransferSeqRef.current;
    setPendingEvaluatorTransfer({ ...payload, seq });
    setView('cv-match');
  };

  const handleDockSubTab = (target: DockSubTabTarget) => {
    const seq = ++tabRequestSeqRef.current;
    setTabsHidden(false);
    setPendingEvaluatorTransfer(null);
    switch (target.view) {
      case 'sankey':
        setSankeyTabReq({ tab: target.tab, seq });
        setActiveTabs(prev => ({ ...prev, sankey: target.tab }));
        setView('sankey');
        break;
      case 'kanban':
        setKanbanStatusFilter(null);
        setKanbanOverviewFilter(null);
        setKanbanLayoutMode('kanban');
        setKanbanTabReq({ tab: target.tab, seq });
        setActiveTabs(prev => ({ ...prev, kanban: target.tab }));
        setView('kanban');
        break;
      case 'cv-match':
      case 'eval-history':
        setView(target.view);
        break;
      case 'company-intel':
        setCompanyIntelTabReq({ tab: target.tab, seq });
        setActiveTabs(prev => ({ ...prev, companyIntel: target.tab }));
        setView('company-intel');
        break;
      case 'studio-cover-letter':
        setCoverLetterStyleReq({ style: target.style, seq });
        setActiveTabs(prev => ({ ...prev, coverLetterStyle: target.style }));
        setView('studio-cover-letter');
        break;
      case 'studio-resume':
        setResumeTabReq({ tab: target.tab, seq });
        setActiveTabs(prev => ({ ...prev, resume: target.tab }));
        setView('studio-resume');
        break;
    }
  };

  const handleNavigateToGhosted = (notification?: AppNotification) => {
    let targetId = notification?.applicationId || (notification?.applicationIds && notification.applicationIds[0]);

    if (!targetId) {
      const ghosted = applications.filter(a => a.status === 'Ghosted');
      if (ghosted.length > 0) {
        const sorted = [...ghosted].sort((a, b) => {
          const tA = (typeof a.lastManualUpdate === 'number' ? a.lastManualUpdate : 0) || (parseDateToMs(a.appliedDate) || 0);
          const tB = (typeof b.lastManualUpdate === 'number' ? b.lastManualUpdate : 0) || (parseDateToMs(b.appliedDate) || 0);
          return tB - tA;
        });
        targetId = sorted[0].id;
      }
    }

    if (targetId) {
      setFocusedAppId(targetId);
    }
    setKanbanTabReq(null);
    setKanbanStatusFilter(null);
    setKanbanOverviewFilter(null);
    setKanbanLayoutMode('kanban');
    setView('kanban');
  };

  const handleSankeyCategoryClick = (status: JobStatus | 'Total') => {
    setKanbanTabReq(null);
    setKanbanOverviewFilter(null);
    if (status === 'Total' || !status) {
      setKanbanStatusFilter(null);
    } else {
      setKanbanStatusFilter(status);
    }
    setKanbanLayoutMode('list');
    setView('kanban');
  };

  const handleSankeyIndustryRoleClick = (filter: OverviewIndustryRoleFilter) => {
    setKanbanTabReq(null);
    setKanbanStatusFilter(null);
    setKanbanOverviewFilter(filter);
    setKanbanLayoutMode('list');
    setView('kanban');
  };

  useEffect(() => {
    const handleKeyDown = (e /*: KeyboardEvent*/) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        (e.target && e.target.isContentEditable)
      ) {
        return;
      }

      // Check for Cmd+N (Mac), Ctrl+N (Windows), or just N
      if ((e.metaKey && e.key.toLowerCase() === 'n') || 
          (e.ctrlKey && e.key.toLowerCase() === 'n') ||
          (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey)) {
        e.preventDefault();
        setIsFormOpen(true);
        setEditingApp(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown as any);
    return () => window.removeEventListener('keydown', handleKeyDown as any);
  }, []);


  const handleLocationSelect = (country: string | null) => {
    setLocationFilter(country);
    if (country) setView('kanban');
  };

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--sidebar-offset', isSidebarOpen ? '260px' : '0px');
  }, [isSidebarOpen]);

  useEffect(() => {
    const handleViewportChange = () => {
      const nowCompact = isCompactViewport();
      if (nowCompact !== wasCompactRef.current) {
        wasCompactRef.current = nowCompact;
        setIsSidebarOpen(!nowCompact);
      }
    };
    window.addEventListener('resize', handleViewportChange);
    return () => window.removeEventListener('resize', handleViewportChange);
  }, []);

  useEffect(() => {
    setTabsHidden(false);
  }, [view]);

  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    const lastTopByTarget = new WeakMap<EventTarget, number>();

    const handleScrollCapture = (e: Event) => {
      const target = e.target;
      if (!target || !(target instanceof HTMLElement)) return;
      if (target.closest('[role="listbox"], [role="menu"], [data-no-tab-hide]')) return;
      if (target.scrollHeight - target.clientHeight < 64) return;

      const currentTop = target.scrollTop;
      const prevTop = lastTopByTarget.get(target) ?? currentTop;
      lastTopByTarget.set(target, currentTop);

      const delta = currentTop - prevTop;
      if (currentTop <= 16) {
        setTabsHidden(false);
      } else if (delta > 4 && currentTop > 24) {
        setTabsHidden(true);
      } else if (delta < -8) {
        setTabsHidden(false);
      }
    };

    mainEl.addEventListener('scroll', handleScrollCapture, { capture: true, passive: true });
    return () => {
      mainEl.removeEventListener('scroll', handleScrollCapture, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (isFormOpen || showClearConfirm || !!deleteConfirmId) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    
    return () => {
      document.body.style.overflow = 'auto';
    }
  }, [isFormOpen, showClearConfirm, deleteConfirmId]);

  useEffect(() => {
    if (isDemo || auth.currentUser) {
      loadData();
    }
  }, [auth.currentUser, isDemo]);

  useEffect(() => {
    if (!applications.length || !auth.currentUser || isDemo) return;
    
    let isChecking = false;
    const checkReminders = async () => {
      if (isChecking) return;
      isChecking = true;
      try {
        const now = new Date();
        let updated = false;
        
        for (const app of applications) {
          if (!app.nextInterviewDate || app.reminder === 'none' || app.reminderSent || !app.reminder) {
            continue;
          }

          const interviewTime = new Date(app.nextInterviewDate).getTime();
          let reminderTime = interviewTime;

          if (app.reminder === '15 mins') reminderTime -= 15 * 60 * 1000;
          else if (app.reminder === '1 hour') reminderTime -= 60 * 60 * 1000;
          else if (app.reminder === '2 hours') reminderTime -= 2 * 60 * 60 * 1000;
          else if (app.reminder === '1 day') reminderTime -= 24 * 60 * 60 * 1000;
          else if (app.reminder === '2 days') reminderTime -= 2 * 24 * 60 * 60 * 1000;
          else if (app.reminder === 'custom') {
            if (app.customReminderDate) {
              // Custom start date (midnight local time)
              const customStart = new Date(app.customReminderDate);
              reminderTime = new Date(customStart.getFullYear(), customStart.getMonth(), customStart.getDate()).getTime();
            }
          }

          // Trigger reminder if current time is past reminderTime and not yet past interviewTime
          // For custom reminders with end date, we trigger if within the date range.
          let shouldTrigger = false;
          
          if (app.reminder === 'custom') {
             if (app.customReminderDate) {
               // YYYY-MM-DD parsing in local time
               const [startYear, startMonth, startDay] = app.customReminderDate.split('-').map(Number);
               const start = new Date(startYear, startMonth - 1, startDay).getTime();
               let end = interviewTime;
               if (app.customReminderEndDate) {
                 const [endYear, endMonth, endDay] = app.customReminderEndDate.split('-').map(Number);
                 end = new Date(endYear, endMonth - 1, endDay, 23, 59, 59, 999).getTime();
               } else {
                 end = new Date(startYear, startMonth - 1, startDay, 23, 59, 59, 999).getTime();
               }
               
               if (now.getTime() >= start && now.getTime() <= end) {
                 shouldTrigger = true;
               }
             }
          } else {
            if (now.getTime() >= reminderTime && now.getTime() <= interviewTime) {
              shouldTrigger = true;
            } else if (now.getTime() > interviewTime) {
              // If it's already past the interview, just mark it as sent so we don't keep checking
              await updateApplication(app.id, { reminderSent: true });
              continue;
            }
          }

          if (shouldTrigger) {
            let msg = `Upcoming interview with ${app.company} at ${new Date(app.nextInterviewDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
            if (now.getTime() > interviewTime) {
               // Ignore if it's already past the interview
               continue;
            }
            if (app.reminder !== 'custom') {
               msg = `Next interview with ${app.company} will begin in ${app.reminder} today`;
            } else {
               msg = `Reminder: Interview with ${app.company} is scheduled on ${new Date(app.nextInterviewDate).toLocaleDateString()}`;
            }
            
            toast(msg, {
              icon: <Clock size={16} className="text-[#0068f9]" />,
            });
            
            await updateApplication(app.id, { reminderSent: true });
            await addNotification(auth.currentUser!.uid, 'reminder', `Interview Reminder: ${app.company}`, msg);
            updated = true;
          }
        }
        
        if (updated) {
           loadData();
        }
      } catch (err) {
        console.error("Reminder check failed", err);
      } finally {
        isChecking = false;
      }
    };

    const interval = setInterval(checkReminders, 60000); // Check every minute
    checkReminders(); // Initial check

    return () => clearInterval(interval);
  }, [applications, isDemo]);

  const parseDateToMs = (dateVal?: string | number | null): number => {
    if (!dateVal) return 0;
    if (typeof dateVal === 'number') {
      return dateVal > 0 ? dateVal : 0;
    }
    const trimmed = String(dateVal).trim();
    if (!trimmed) return 0;

    const parsed = new Date(trimmed).getTime();
    if (!isNaN(parsed) && parsed > 0) {
      return parsed;
    }

    // Try parsing parts (e.g. YYYY-MM-DD or DD/MM/YYYY)
    const parts = trimmed.split(/[-/T\s]/);
    if (parts.length >= 3) {
      if (parts[0].length === 4) {
        const p = new Date(`${parts[0]}-${parts[1]}-${parts[2]}`).getTime();
        if (!isNaN(p) && p > 0) return p;
      }
      if (parts[2].length === 4) {
        const p1 = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`).getTime();
        if (!isNaN(p1) && p1 > 0) return p1;
        const p2 = new Date(`${parts[2]}-${parts[0]}-${parts[1]}`).getTime();
        if (!isNaN(p2) && p2 > 0) return p2;
      }
    }

    return 0;
  };

  const applyAutoGhosting = async (data: JobApplication[]): Promise<JobApplication[]> => {
    // Under no circumstances should auto-ghosting touch or modify Demo Mode applications
    if (isDemo) {
      return data;
    }

    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
    const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const activeStatuses: JobStatus[] = ['Applied', 'Screening', 'Technical', 'Final'];
    
    let ghostedCount = 0;
    const justGhostedIds: string[] = [];
    
    const updatedData = await Promise.all(data.map(async (app) => {
      if (activeStatuses.includes(app.status)) {
        // 1. Initial applied date or creation date (e.g. August 20)
        const appliedDateMs = parseDateToMs(app.appliedDate) || (typeof app.createdAt === 'number' ? app.createdAt : 0);

        // 2. Next interview date
        const interviewDateMs = parseDateToMs(app.nextInterviewDate);
        const hasUpcomingInterview = interviewDateMs > now;

        // Active upcoming interview scheduled in the future: keep active and do not ghost
        if (hasUpcomingInterview) {
          return app;
        }

        // 3. Last manual update timestamp (set when the user explicitly modifies or edits this ticket)
        const manualUpdateMs = (typeof app.lastManualUpdate === 'number' && app.lastManualUpdate > 0) 
          ? app.lastManualUpdate 
          : 0;

        // If interview occurred in the past (e.g. August 27), it documents active interaction on that date
        const pastInterviewMs = interviewDateMs;

        // Dynamically calculate from the latest manual update / interview event / applied date:
        // - If user only set applied date on day 1 and never modified the ticket: calculates from appliedDateMs.
        // - If user edited the application (e.g. added Next interview date August 27 or edited notes):
        //   the 30-day calculation dynamically updates to start from that latest activity date.
        const effectiveDate = Math.max(appliedDateMs, pastInterviewMs, manualUpdateMs);

        // Academic review processes typically run 90-120 days; Industry is 30 days
        const timeoutMs = app.trackingSystem === 'academic' ? NINETY_DAYS_MS : THIRTY_DAYS_MS;

        // If 30 (or 90 for academic) days have elapsed since the latest manual update or documented activity, auto-move to Ghosted
        if (effectiveDate > 0 && (now - effectiveDate >= timeoutMs)) {
          if (!recentlyGhostedIds.has(app.id)) {
            ghostedCount++;
            recentlyGhostedIds.add(app.id);
            justGhostedIds.push(app.id);
          }

          const ghostedApp: JobApplication = { ...app, status: 'Ghosted' as JobStatus };
          if (auth.currentUser && !isDemo) {
            try {
              await updateApplication(app.id, { status: 'Ghosted' });
            } catch (err) {
              console.error('Failed to auto-update Ghosted status for app:', app.id, err);
            }
          }
          return ghostedApp;
        }
      }
      return app;
    }));

    if (ghostedCount > 0) {
      const title = ghostedCount === 1 ? 'Application Marked No Reply' : `${ghostedCount} Applications Marked No Reply`;
      const msg = ghostedCount === 1 
        ? '1 application was automatically moved to No reply (no manual updates for 30+ days).' 
        : `${ghostedCount} applications were automatically moved to No reply (no manual updates for 30+ days).`;
      
      if (auth.currentUser && !isDemo) {
        try {
          await addNotification(
            auth.currentUser.uid, 
            'status_update', 
            title, 
            msg, 
            justGhostedIds[0], 
            justGhostedIds
          );
        } catch (e) {}
      }
      toast.info(msg);
    }

    return updatedData;
  };

  const loadData = async () => {
    if (isDemo) {
      setLoading(true);
      try {
        // Clear any old/corrupted demo local storage from previous sessions
        try {
          localStorage.removeItem('seekr_demo_applications');
        } catch {}

        // Strictly preserve and restore the 12 pristine demo applications with diverse statuses
        setApplications(DEMO_APPLICATIONS);
      } catch (err) {
        console.error('Failed to load demo applications', err);
        setApplications(DEMO_APPLICATIONS);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!auth.currentUser) return;
    try {
      console.log('Loading applications...');
      const data = await getApplications(auth.currentUser.uid);
      console.log(`Loaded ${data.length} applications.`);
      
      const normalizedData = data.map(app => {
        const canonicalStatus = toCanonicalStatus(app.status);
        return { ...app, status: canonicalStatus };
      });
      
      const updatedData = await applyAutoGhosting(normalizedData);
      setApplications(updatedData);

      // Onboarding evaluation strictly for genuine new users
      const uid = auth.currentUser.uid;
      const userEmail = auth.currentUser.email;
      const meta = auth.currentUser.metadata;
      const creationTime = meta.creationTime ? new Date(meta.creationTime).getTime() : 0;
      const lastSignInTime = meta.lastSignInTime ? new Date(meta.lastSignInTime).getTime() : 0;
      // If created more than 45 seconds before last sign-in, it's an existing user account
      const isExistingAccount = creationTime > 0 && lastSignInTime > 0 && (lastSignInTime - creationTime > 45000);
      const hasApplications = updatedData.length > 0;
      const alreadyOnboarded = localStorage.getItem(`seekr_onboarded_${uid}`) === 'true';

      if (isDemo || userEmail === 'ranpofei@gmail.com' || isExistingAccount || hasApplications || alreadyOnboarded) {
        setShowOnboarding(false);
        try {
          localStorage.setItem(`seekr_onboarded_${uid}`, 'true');
        } catch {}
      } else {
        // Genuine new user with 0 applications: check if they have a resume in the DB
        const resume = await getUserResume(uid);
        if (resume) {
          setShowOnboarding(false);
          try {
            localStorage.setItem(`seekr_onboarded_${uid}`, 'true');
          } catch {}
        } else {
          // Clean new user, first time login, no data input
          setShowOnboarding(true);
        }
      }
    } catch (err) {
      console.error('Failed to load apps', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId: string, newStatus: string) => {
    if (isDemo) {
      toast.info('Demo Mode: Updating application status is restricted in this view-only portfolio preview.');
      return;
    }

    try {
      const now = Date.now();
      await updateApplication(appId, { status: newStatus as any, lastManualUpdate: now });
      setApplications(apps => apps.map(a => a.id === appId ? { ...a, status: newStatus as any, lastManualUpdate: now } : a));
      toast.success(`Application status updated successfully`);
    } catch (err) {
      console.error('Error updating status', err);
      toast.error('Failed to update status');
    }
  };

  const handleAddToWishlist = async (appData: Partial<JobApplication>) => {
    if (isDemo) {
      toast.info('Demo Mode: Adding applications is restricted in this portfolio preview.');
      return;
    }
    if (!auth.currentUser) return;
    try {
      const targetSystem = appData.trackingSystem || trackingSystem;
      const scopedApps = applications.filter((a) => (a.trackingSystem || 'industry') === targetSystem);
      const existingApp = findMatchingApplication(scopedApps, {
        company: appData.company,
        position: appData.position,
        url: appData.linkUrl || extractJobLinkFromNotes(appData.notes),
      });
      if (existingApp) {
        const statusLabel = getStatusLabel(toCanonicalStatus(existingApp.status), targetSystem);
        toast.info(`Already tracked: ${existingApp.company} (${statusLabel})`);
        return;
      }

      const now = Date.now();
      const newApp = await addApplication({ ...appData, userId: auth.currentUser.uid, lastManualUpdate: now } as any);
      setApplications(apps => [newApp, ...apps]);
      toast.success(`Added ${appData.company} to Wishlist`);
    } catch (err) {
      console.error('Error adding to wishlist', err);
      toast.error('Failed to add to wishlist');
    }
  };

  const handleSave = async (
    appData: Partial<JobApplication>,
    options?: { toastMessage?: string; silentToast?: boolean }
  ): Promise<{ duplicate?: boolean; updatedExisting?: boolean; existingStatus?: JobStatus } | void> => {
    if (isDemo) {
      toast.info('Demo Mode: Adding and editing applications is restricted in this portfolio preview.');
      setIsFormOpen(false);
      setEditingApp(null);
      return;
    }

    if (!auth.currentUser) {
      toast.error('You must be signed in to save applications');
      return;
    }

    try {
      const now = Date.now();
      if (editingApp) {
        const payload: Partial<JobApplication> = { 
          ...appData, 
          userId: auth.currentUser.uid,
          lastManualUpdate: now 
        };
        await updateApplication(editingApp.id, payload);
        setApplications(apps => apps.map(a => a.id === editingApp.id ? { ...a, ...payload } as JobApplication : a));
        if (!options?.silentToast) {
          toast.success(options?.toastMessage || 'Application updated successfully');
        }
      } else {
        const targetSystem = appData.trackingSystem || trackingSystem;
        const scopedApps = applications.filter((a) => (a.trackingSystem || 'industry') === targetSystem);
        const existingApp = findMatchingApplication(scopedApps, {
          company: appData.company,
          position: appData.position,
          url: appData.linkUrl || extractJobLinkFromNotes(appData.notes),
        });

        if (existingApp) {
          const existingCanon = toCanonicalStatus(existingApp.status);
          const incomingCanon = toCanonicalStatus(appData.status);

          if (existingCanon === 'Wishlist' && incomingCanon === 'Applied') {
            const appliedDate = appData.appliedDate || new Date().toISOString().split('T')[0];
            const payload: Partial<JobApplication> = {
              status: 'Applied',
              appliedDate,
              ...(appData.linkUrl && !existingApp.linkUrl ? { linkUrl: appData.linkUrl } : {}),
              userId: auth.currentUser.uid,
              lastManualUpdate: now,
            };
            await updateApplication(existingApp.id, payload);
            setApplications(apps => apps.map(a => a.id === existingApp.id ? { ...a, ...payload } as JobApplication : a));
            if (!options?.silentToast) {
              toast.success(options?.toastMessage || `Moved ${existingApp.company} to Applied`);
            }
            setIsFormOpen(false);
            setEditingApp(null);
            return { duplicate: true, updatedExisting: true, existingStatus: existingCanon };
          }

          if (!options?.silentToast) {
            const statusLabel = getStatusLabel(existingCanon, targetSystem);
            toast.info(`Already tracked in My Applications: ${existingApp.company} (${statusLabel})`);
          }
          setIsFormOpen(false);
          setEditingApp(null);
          return { duplicate: true, updatedExisting: false, existingStatus: existingCanon };
        }

        const appliedTime = appData.appliedDate ? (parseDateToMs(appData.appliedDate) || now) : now;
        const newApp = await addApplication({ 
          ...appData, 
          userId: auth.currentUser.uid,
          lastManualUpdate: appliedTime 
        } as any);
        setApplications(apps => [newApp, ...apps]);
        if (!options?.silentToast) {
          toast.success(options?.toastMessage || 'Application saved successfully');
        }
      }
      setIsFormOpen(false);
      setEditingApp(null);
    } catch (err: any) {
      console.error('Error saving', err);
      toast.error(err?.message || 'Failed to save application');
      throw err;
    }
  };

  const handleDelete = async (id: string) => {
    if (isDemo) {
      toast.info('Demo Mode: Deleting applications is restricted in this portfolio preview.');
      return;
    }
    setDeleteConfirmId(id);
  };

  const confirmDeleteApp = async () => {
    if (!deleteConfirmId) return;
    if (isDemo) {
      toast.info('Demo Mode: Deleting applications is restricted in this portfolio preview.');
      setDeleteConfirmId(null);
      return;
    }

    try {
      await deleteApplication(deleteConfirmId);
      setIsFormOpen(false);
      setEditingApp(null);
      setApplications(apps => apps.filter(a => a.id !== deleteConfirmId));
      toast.success('Application deleted successfully');
    } catch (err) {
      console.error('Error deleting', err);
      toast.error('Failed to delete application');
    } finally {
      setDeleteConfirmId(null);
    }
  };

  const handleClearData = async () => {
    if (isDemo) {
      toast.info('Demo Mode: Clearing data is restricted in this view-only portfolio preview.');
      return;
    }
    setShowClearConfirm(true);
  };

  const confirmClearData = async () => {
    if (isDemo) {
      toast.info('Demo Mode: Clearing data is restricted in this view-only portfolio preview.');
      setShowClearConfirm(false);
      return;
    }

    if (!auth.currentUser) return;
    setIsSyncing(true);
    setShowClearConfirm(false);
    try {
      await deleteAllApplications(auth.currentUser.uid);
      setApplications([]);
      localStorage.clear();
      toast.success('All data cleared');
    } catch (err) {
      console.error('Error clearing data', err);
      toast.error('Failed to clear data');
    } finally {
      setIsSyncing(false);
      syncLockRef.current = false;
    }
  };

  const handleDataImport = async (file: File) => {
    if (syncLockRef.current) return;
    syncLockRef.current = true;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      
      let grid: any[][] = [];
      
      if (ext === 'csv') {
        grid = await new Promise<any[][]>((resolve, reject) => {
          Papa.parse(file, {
            header: false,
            skipEmptyLines: true,
            complete: (results) => resolve(results.data as any[][]),
            error: reject
          });
        });
      } else if (ext === 'xlsx' || ext === 'xls') {
        const [buffer, XLSX] = await Promise.all([file.arrayBuffer(), import('xlsx')]);
        const workbook = XLSX.read(buffer);
        const firstSheetName = workbook?.SheetNames?.[0];
        if (!firstSheetName) throw new Error("No sheets found in Excel file");
        const worksheet = workbook.Sheets[firstSheetName];
        grid = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" }) as any[][];
      } else {
        throw new Error('Unsupported file format');
      }

      if (!grid || grid.length === 0) {
        throw new Error("File is empty");
      }

      // Remove completely empty rows
      grid = grid.filter(row => row.some(cell => cell !== null && cell !== undefined && String(cell).trim() !== ''));
      if (grid.length === 0) throw new Error("File contains no data");


      const isHeader = (str: any) => {
        const s = String(str || '').toLowerCase().trim();
        return ['company', 'employer', 'organization', 'position', 'title', 'role', 'job title', 'status', 'stage', 'state', 'applied date', 'date', 'contact', 'notes'].some(h => s.includes(h));
      };

      // Find the header row index
      let headerRowIndex = 0;
      let maxHeaders = 0;
      
      for (let i = 0; i < Math.min(10, grid.length); i++) {
        const count = grid[i].filter(isHeader).length;
        if (count > maxHeaders) {
          maxHeaders = count;
          headerRowIndex = i;
        }
      }

      // If we couldn't find a clear header row, default to first row
      if (maxHeaders === 0) {
        headerRowIndex = 0;
      }

      let headers = (grid[headerRowIndex] || []).map(h => String(h || '').trim().toLowerCase());
      
      // If headers are completely missing or empty, generate fallback headers
      if (headers.filter(h => h).length === 0) {
        headers = ['company', 'position', 'status', 'applied date', 'notes', 'contact'];
      }
      
      let dataRows = grid.slice(headerRowIndex + 1);

      const imports = dataRows.map(row => {
        const normalized: any = {};
        headers.forEach((h, i) => {
          if (h) normalized[h] = row[i];
        });
        
        const company = normalized['company'] || normalized['company name'] || normalized['employer'] || normalized['organization'] || (row && row[0]) || 'Unknown';
        const position = normalized['position'] || normalized['job title'] || normalized['role'] || normalized['title'] || (row && row[1]) || 'Unknown';
        
        let rawSt = String(normalized['status'] || normalized['stage'] || normalized['state'] || 'Applied').trim();
        const st = toCanonicalStatus(rawSt);
        
        let appliedDate = normalized['applied date'] || normalized['applied_date'] || normalized['date applied'] || normalized['date'];
        
        if (typeof appliedDate === 'number') {
           const date = new Date(Math.round((appliedDate - 25569) * 86400 * 1000));
           appliedDate = date.toISOString();
        } else if (!appliedDate) {
           appliedDate = new Date().toISOString();
        } else {
           appliedDate = String(appliedDate);
        }
        
        const appliedDateMs = parseDateToMs(appliedDate) || Date.now();

        return {
          company: String(company),
          position: String(position),
          status: st,
          appliedDate: appliedDate,
          userId: auth.currentUser!.uid,
          lastManualUpdate: appliedDateMs
        };
      }).filter(item => item.company !== 'Unknown' || item.position !== 'Unknown');
      console.log('Processed imports:', imports);

      if (imports.length > 0) {
        await addApplicationsBatch(imports as any[]);
        await loadData();
        toast.success(`Imported ${imports.length} records successfully`);
        
        await addNotification(
          auth.currentUser!.uid,
          'job',
          'Import Successful',
          `Successfully imported ${imports.length} applications from ${file.name}.`
        );
        
        setShowImportModal(false);
        syncLockRef.current = false;
      } else {
        toast.info("No valid data found in file.");
      }
    } catch (err: any) {
      console.error('Import error', err);
      setSyncError(err.message || 'Failed to import data');
      toast.error('Failed to import data');
    } finally {
      setIsSyncing(false);
      syncLockRef.current = false;
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf9f7]">
        <Loader2 className="animate-spin text-[#0068f9]" size={48} />
      </div>
    );
  }

  const viewTitles: Record<string, string> = {
    'sankey': 'Overview',
    'global-market': 'Job Market',
    'kanban': 'My Applications',
    'analytics': 'Analytics',
    'cv-match': 'AI Evaluator',
    'company-intel': 'Company 360',
    'settings': 'Settings',
    'notifications': 'Notifications',
    'eval-history': 'Evaluation History',
    'studio-cover-letter': 'Cover Letter Studio',
    'studio-interview-prep': 'Interview Prep Studio',
    'studio-personal-story': 'Interview Prep Studio',
    'studio-resume': 'Resume Studio'
  };
  const displayTitle = viewTitles[view] || view.replace('-', ' ');
  const handleSidebarSelect = (id: string) => {
    setTabsHidden(false);
    setPendingEvaluatorTransfer(null);
    if (id !== 'global-market' && sharedMarketTarget) {
      clearPendingSharedMarket();
      setSharedMarketTarget(null);
    }
    if (id === 'kanban') {
      setKanbanTabReq(null);
      setKanbanStatusFilter(null);
      setKanbanOverviewFilter(null);
      setKanbanLayoutMode('kanban');
    }
    setView(id as any);
  };

  const handleOpenImport = () => {
    if (isDemo) {
      toast.info('Demo Mode: Importing data is disabled in this view-only portfolio preview.');
      return;
    }
    setShowImportModal(true);
  };

  const handleExportApps = () => {
    if (isDemo) {
      toast.info('Demo Mode: Exporting data is restricted in this view-only portfolio preview.');
      return;
    }
    exportCsv(applications, trackingSystem);
  };

  const handleOpenNewApp = () => {
    if (isDemo) {
      toast.info('Demo Mode: Creating new applications is restricted in this view-only portfolio preview.');
      return;
    }
    setEditingApp(null);
    setIsFormOpen(true);
  };

  return (
    <div className="fixed inset-0 flex w-full h-[100dvh] bg-[#faf9f7] overflow-hidden text-[#121722] font-sans">
      {/* Sidebar */}
      <div className={`sticky top-0 left-0 z-30 h-full transition-[width,opacity] duration-250 ease-[var(--ease-drawer)] shrink-0 overflow-hidden bg-white border-r border-[#efefef] ${isSidebarOpen ? 'w-[260px] opacity-100' : 'w-0 opacity-0 border-none'}`}>
        <SidebarNav
            trackingSystem={trackingSystem}
            setTrackingSystem={handleSetTrackingSystem}
           className="w-[260px] border-none bg-transparent"
           activeId={view}
           onSelect={handleSidebarSelect}
           isDemo={isDemo}
           onImport={handleOpenImport}
           onExport={handleExportApps}
           onNew={handleOpenNewApp}
           onOpenStudio={(studio) => setView(`studio-${studio}` as any)}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden relative bg-[#faf9f7]">
         {/* Top Navbar */}
         <header className="h-14 border-b border-[#efefef] flex items-center px-3 sm:px-4 md:px-5 justify-between bg-white shrink-0 z-30 sticky top-0">
           <div className="flex items-center gap-2.5 min-w-0">
             <button 
               onClick={() => setIsSidebarOpen(!isSidebarOpen)}
               title={isSidebarOpen ? 'Collapse left menu' : 'Expand left menu'}
               className="p-1.5 rounded-lg text-[#a5a5a5] hover:bg-[#faf9f7] hover:text-[#121722] transition-colors cursor-pointer -ml-1 shrink-0"
             >
               {isSidebarOpen ? <PanelLeftClose className="w-[18px] h-[18px]" strokeWidth={1.5} /> : <PanelLeftOpen className="w-[18px] h-[18px]" strokeWidth={1.5} />}
             </button>
             <div className="flex items-center gap-2 text-[13px] text-[#777c86] ml-1 border-l border-transparent pl-1 min-w-0">
               {nestedBreadcrumb ? (
                 <>
                   <span 
                     className="hidden sm:inline-block hover:text-[#121722] cursor-pointer transition-colors"
                     onClick={() => nestedBreadcrumb.onBack()}
                   >
                     {displayTitle}
                   </span>
                   <span className="hidden sm:inline-block text-[#d1d5db]">/</span>
                   <span className="font-semibold text-[#121722] truncate capitalize">{nestedBreadcrumb.label}</span>
                 </>
               ) : (
                 <span className="font-semibold text-[#121722] truncate capitalize">{displayTitle}</span>
               )}
             </div>
           </div>
           
           <div className="flex items-center gap-2.5 shrink-0">
             <CommandSearch applications={applications} onSelectApplication={(app) => { setEditingApp(app); setIsFormOpen(true); }} trackingSystem={trackingSystem} />
             <NotificationCenter
               onViewAll={() => setView('notifications')}
               onNavigateToGhosted={handleNavigateToGhosted}
               onNavigateToJobsForYou={handleNavigateToJobsForYou}
             />
           </div>
         </header>

         {/* Content Scrollable Area */}
         <WorkspaceTabsVisibilityContext.Provider
           value={{ tabsHidden, resetTabsVisibility: () => setTabsHidden(false) }}
         >
         <main ref={mainRef} className={`flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden bg-[#faf9f7] p-1.5 sm:p-2 md:p-2.5 w-full flex flex-col custom-scrollbar relative ${!isSidebarOpen ? 'pb-20 sm:pb-20 md:pb-20' : ''}`}>
            <Suspense fallback={<div className="flex-1 flex items-center justify-center p-8 text-sm text-[#777c86]"><Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0068f9]" />Loading...</div>}>
            {view === 'sankey' && (
              <SankeyChart 
                applications={filteredApplications} 
                isDemo={isDemo}
                onAdd={() => { 
                  if (isDemo) {
                    toast.info('Demo Mode: Creating new applications is restricted in this view-only portfolio preview.');
                    return;
                  }
                  setEditingApp(null); 
                  setIsFormOpen(true); 
                }} 
                trackingSystem={trackingSystem} 
                onCategoryClick={handleSankeyCategoryClick}
                onIndustryRoleClick={handleSankeyIndustryRoleClick}
                requestedTab={sankeyTabReq}
                onTabChange={(tab) => setActiveTabs(prev => ({ ...prev, sankey: tab }))}
              />
            )}
            {view === 'global-market' && (
              <GlobalMarket
                isDemo={isDemo}
                applications={filteredApplications}
                onAddToWishlist={handleSave}
                onSendToEvaluator={handleSendToEvaluator}
                trackingSystem={trackingSystem}
                selectedRole={selectedRole}
                initialSharedTarget={sharedMarketTarget}
                requestedTab={marketTabReq}
                onClearSharedTarget={() => {
                  clearPendingSharedMarket();
                  setSharedMarketTarget(null);
                }}
              />
            )}
            {view === 'kanban' && (
              <Kanban 
                applications={filteredApplications} 
                onEdit={(app) => { setEditingApp(app); setIsFormOpen(true); }} 
                onStatusChange={handleStatusChange as any} 
                onDelete={handleDelete} 
                locationFilter={locationFilter} 
                onLocationSelect={handleLocationSelect} 
                trackingSystem={trackingSystem}
                initialLayoutMode={kanbanLayoutMode}
                statusFilter={kanbanStatusFilter}
                onStatusFilterChange={setKanbanStatusFilter}
                overviewFilter={kanbanOverviewFilter}
                onClearOverviewFilter={() => setKanbanOverviewFilter(null)}
                focusedApplicationId={focusedAppId}
                onClearFocusedApplication={() => setFocusedAppId(null)}
                requestedTab={kanbanTabReq}
                onTabChange={(tab) => setActiveTabs(prev => ({ ...prev, kanban: tab }))}
              />
            )}
            {view === 'analytics' && <Analytics applications={filteredApplications} onLocationSelect={handleLocationSelect} trackingSystem={trackingSystem} />}
            {view === 'cv-match' && <CVMatchAssessment applications={filteredApplications} isDemo={isDemo} trackingSystem={trackingSystem} onAddToWishlist={handleSave} onViewHistory={() => { setPendingEvaluatorTransfer(null); setView('eval-history'); }} setNestedBreadcrumb={setNestedBreadcrumb} pendingTransfer={pendingEvaluatorTransfer} />}
            {view === 'company-intel' && (
              <CompanyIntelligenceStudio 
                applications={filteredApplications} 
                onAddToWishlist={handleSave} 
                onViewWishlist={(app) => {
                  if (app) {
                    setEditingApp(app);
                    setIsFormOpen(true);
                  } else {
                    setView('kanban');
                  }
                }}
                initialCompanyName={companyIntelTarget.companyName} 
                initialWebsiteUrl={companyIntelTarget.websiteUrl} 
                isDemo={isDemo} 
                requestedTab={companyIntelTabReq}
                onTabChange={(tab) => setActiveTabs(prev => ({ ...prev, companyIntel: tab }))}
              />
            )}
            {view === 'notifications' && (
              <NotificationsPage
                onBack={() => setView('sankey')}
                onNavigateToGhosted={handleNavigateToGhosted}
                onNavigateToJobsForYou={handleNavigateToJobsForYou}
              />
            )}
            {view === 'settings' && <SettingsPage onBack={() => setView('sankey')} onClearData={handleClearData} isSyncing={isSyncing} isDemo={isDemo} trackingSystem={trackingSystem} setTrackingSystem={handleSetTrackingSystem} selectedRole={selectedRole} setSelectedRole={handleSetSelectedRole} />}
            {view === 'eval-history' && <EvaluateHistoryPage onBack={() => setView('cv-match')} applications={filteredApplications} isDemo={isDemo} onAddToWishlist={handleSave} />}

            {/* Embedded Application Studios */}
            {view === 'studio-cover-letter' && (
              <div className="w-full h-full flex-1 flex flex-col min-h-0 animate-in fade-in duration-150">
                <CoverLetterStudio
                  embedded={true}
                  initialText={MIMIC_COVER_LETTER}
                  companyName="Target Company"
                  targetRole="Target Position"
                  storageKey={`studio_cover_letter_dashboard_${accountScope}`}
                  onClose={() => setView('sankey')}
                  isDemo={isDemo}
                  requestedStyle={coverLetterStyleReq}
                  onStyleChange={(style) => setActiveTabs(prev => ({ ...prev, coverLetterStyle: style }))}
                />
              </div>
            )}

            {(view === 'studio-interview-prep' || view === 'studio-personal-story') && (
              <div className="w-full h-full flex-1 flex flex-col min-h-0 animate-in fade-in duration-150">
                <InterviewPrepStudio
                  embedded={true}
                  initialText={MIMIC_INTERVIEW_PREP}
                  companyName="Target Company"
                  targetRole="Target Position"
                  storageKey={`studio_interview_prep_dashboard_${accountScope}`}
                  onClose={() => setView('sankey')}
                  isDemo={isDemo}
                  trackingSystem={trackingSystem}
                />
              </div>
            )}

            {view === 'studio-resume' && (
              <div className="w-full h-full flex-1 flex flex-col min-h-0 animate-in fade-in duration-150">
                <ResumeTemplateStudio
                  embedded={true}
                  initialData={MIMIC_RESUME_DATA}
                  companyName="Target Company"
                  targetRole="Target Position"
                  storageKey={`studio_resume_dashboard_${accountScope}`}
                  onClose={() => setView('sankey')}
                  isDemo={isDemo}
                  requestedTab={resumeTabReq}
                  onTabChange={(tab) => setActiveTabs(prev => ({ ...prev, resume: tab }))}
                />
              </div>
            )}
            </Suspense>
         </main>
         </WorkspaceTabsVisibilityContext.Provider>
      </div>
      
      {(isFormOpen || hasOpenedJobForm) && (
        <Suspense fallback={null}>
        <JobForm
          isOpen={isFormOpen}
          initialData={editingApp || undefined}
          trackingSystem={trackingSystem}
          onSave={handleSave}
          onCancel={() => { setIsFormOpen(false); setEditingApp(null); }}
          onDelete={handleDelete}
          isDemo={isDemo}
        />
        </Suspense>
      )}
      
      
      {showImportModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-[#121722]/40 backdrop-blur-xs z-[150] flex items-center justify-center p-4 transition-opacity duration-150">
          <div className="bg-white rounded-2xl border border-[#efefef] shadow-lg w-full max-w-md overflow-hidden flex flex-col p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-[#121722]">Import Data</h2>
              <button onClick={() => { setShowImportModal(false); syncLockRef.current = false; }} className="p-1 rounded-lg text-[#a5a5a5] hover:text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer">
                <X size={20} />
              </button>
            </div>
            <FileUpload 
              label="Upload CSV or Excel"
              accept=".csv,.xlsx,.xls"
              maxFiles={1}
              isDemo={isDemo}
              onFilesChange={async (files) => {
                if (isDemo) {
                  toast.info('Demo Mode: Data import is disabled in this portfolio preview.');
                  return;
                }
                if (files.length > 0 && files[0].file) {
                  await handleDataImport(files[0].file);
                }
              }}
            />
            {isSyncing && (
              <div className="mt-4 flex flex-col items-center justify-center gap-2">
                <Loader2 className="animate-spin text-[#0068f9]" size={24} />
                <span className="text-sm text-[#777c86]">Processing data...</span>
              </div>
            )}
            {syncError && (
               <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-lg text-sm font-medium text-center">
                 {syncError}
               </div>
            )}
          </div>
        </div>,
        document.body
      )}
      
      {deleteConfirmId && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-[#121722]/40 backdrop-blur-xs z-[150] flex items-center justify-center p-4 transition-opacity duration-150">
          <div className="bg-white rounded-2xl border border-[#efefef] shadow-lg w-full max-w-md overflow-hidden">
            <div className="p-6">
              <h2 className="text-xl font-bold text-[#121722] mb-2">Delete Application?</h2>
              <p className="text-[#777c86] mb-6 text-sm">
                Are you sure you want to delete this job application? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="inline-flex items-center justify-center rounded-lg text-[13px] font-medium transition-colors border border-[#efefef] bg-white text-[#121722] hover:bg-[#faf9f7] h-[38px] px-5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteApp}
                  className="inline-flex items-center justify-center h-[38px] px-5 font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors gap-2 cursor-pointer text-[13px]"
                >
                  <Trash2 size={16} />
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {showClearConfirm && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-[#121722]/40 backdrop-blur-xs z-[150] flex items-center justify-center p-4 transition-opacity duration-150">
          <div className="bg-white rounded-2xl border border-[#efefef] shadow-lg w-full max-w-md overflow-hidden">
            <div className="p-6">
              <h2 className="text-xl font-bold text-[#121722] mb-2">Clear All Data?</h2>
              <p className="text-[#777c86] mb-6 text-sm">
                Are you sure you want to delete all your job applications? This action is permanent and cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  className="inline-flex items-center justify-center rounded-lg text-[13px] font-medium transition-colors border border-[#efefef] bg-white text-[#121722] hover:bg-[#faf9f7] h-[38px] px-5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmClearData}
                  className="inline-flex items-center justify-center h-[38px] px-5 font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors gap-2 cursor-pointer text-[13px]"
                >
                  <Trash2 size={16} />
                  Yes, Clear Data
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* New User Onboarding Stepper Modal */}
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={handleCloseOnboarding}
        trackingSystem={trackingSystem}
        setTrackingSystem={handleSetTrackingSystem}
        selectedRole={selectedRole}
        setSelectedRole={handleSetSelectedRole}
        storedResume={storedResume}
        setStoredResume={setStoredResume}
        isDemo={isDemo}
      />

      {/* Bottom Expandable Dock when left sidebar is collapsed */}
      <AnimatePresence>
        {!isSidebarOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="fixed bottom-2 sm:bottom-2.5 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex justify-center max-w-[calc(100vw-16px)]"
          >
            <div className="pointer-events-auto">
              <CollapsedBottomDock
                activeId={view}
                activeTabs={activeTabs}
                onSelect={handleSidebarSelect}
                onSelectSubTab={handleDockSubTab}
                onNew={handleOpenNewApp}
                onImport={handleOpenImport}
                onExport={handleExportApps}
                onExpandSidebar={() => setIsSidebarOpen(true)}
                trackingSystem={trackingSystem}
                setTrackingSystem={handleSetTrackingSystem}
                applicationCount={applications.length}
                applicationCategoryCounts={applications.reduce(
                  (acc, app) => {
                    const canon = toCanonicalStatus(app.status);
                    if (canon === 'Wishlist') acc.wishlist += 1;
                    else if (canon === 'Rejected' || canon === 'Ghosted') acc.inactive += 1;
                    else acc.active += 1;
                    return acc;
                  },
                  { active: 0, inactive: 0, wishlist: 0 }
                )}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
