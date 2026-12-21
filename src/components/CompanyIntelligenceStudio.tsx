import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, 
  Globe, 
  Sparkles, 
  Loader2, 
  Check, 
  Copy, 
  Download, 
  ExternalLink, 
  ChevronRight,
  ChevronLeft, 
  Trash2, 
  Languages, 
  Printer, 
  PlusCircle, 
  AlertCircle,
  ArrowUpRight,
  ShieldCheck,
  Link2,
  CheckCircle2,
  RefreshCw,
  Layers,
  Info,
  Star
} from 'lucide-react';
import { SlidingTabs } from './ui/sliding-tabs';
import { CollapsibleTabsHeader } from './ui/collapsible-tabs-header';
import { ExpandableSearchInput } from './ui/ExpandableSearchInput';
import { CompanyTeardownData, JobApplication } from '../types';
import { HeadcountTrendChart } from './HeadcountTrendChart';
import { NoDataState } from './NoDataState';
import { triggerDirectPdfExport } from '../lib/pdf-export';
import { CompanyLogo } from './ui/CompanyLogo';
import { auth } from '../lib/firebase';
import { getSavedTeardowns, saveTeardown, deleteSavedTeardown, SavedTeardownRecord } from '../db/teardowns';
import { jsonrepair } from 'jsonrepair';
import { toast } from 'sonner';
import { 
  findBestCompanyHomepageUrl, 
  classifyLink, 
  ClassifiedLink, 
  normalizeHttpUrl,
  isAtsOrJobPostingUrl
} from '../lib/linkUtils';

const DEMO_COMPANY_TEARDOWN: CompanyTeardownData = {
  companyName: "Stripe",
  websiteUrl: "https://stripe.com",
  logoUrl: "https://logo.clearbit.com/stripe.com",
  tagline: "Financial infrastructure for the internet",
  industry: "Fintech & Developer Platforms",
  foundedYear: 2010,
  headquarters: "San Francisco, CA & Dublin, Ireland",
  fiscal: {
    fundingStage: "Late Stage / Pre-IPO",
    totalFunding: "$8.7B+",
    leadInvestors: ["Sequoia Capital", "Andreessen Horowitz", "General Catalyst", "Founders Fund", "Thrive Capital"],
    valuationOrMarketCap: "$70B - $95B",
    arrEstimate: "$14B+ (Gross Volume $1T+ processed)",
    businessModel: "Usage-based processing fees (2.9% + 30¢) + SaaS subscriptions (Billing, Tax, Radar, Issuing, Atlas)",
    pricingGate: "Tiered pay-as-you-go with enterprise custom volume contracts and add-on modular APIs",
    fiscalSummary: "Exceptional cash flow positive operating profile. Processing over 1% of global GDP transactions with robust enterprise expansion across Fortune 500."
  },
  headcount: {
    currentHeadcount: 8200,
    monthChangePct: 1.4,
    oneYearGrowthPct: 14.8,
    twoYearGrowthPct: 28.5,
    hiringSignal: "Steady Growth",
    departmentBreakdown: [
      { department: "Engineering & Infrastructure", count: 3450, percentage: 42 },
      { department: "Sales & Enterprise Success", count: 2130, percentage: 26 },
      { department: "Product & Design", count: 980, percentage: 12 },
      { department: "Operations & Risk/Compliance", count: 1040, percentage: 13 },
      { department: "General & Administrative", count: 600, percentage: 7 }
    ],
    historicalTrend: [
      { date: "2023-Q1", headcount: 6900 },
      { date: "2023-Q3", headcount: 7200 },
      { date: "2024-Q1", headcount: 7550 },
      { date: "2024-Q3", headcount: 7900 },
      { date: "2025-Q1", headcount: 8200 }
    ],
    growthAnalysis: "Healthy net headcount expansion focused on developer experience, AI payment orchestration, global multi-currency clearing rails, and enterprise compliance."
  },
  systemProfile: {
    targetCustomer: "Internet startups, high-growth SaaS platforms, global marketplaces (Shopify, Amazon, Uber), and modern enterprise commerce.",
    coreProblemSolved: "Eliminating friction in global payments, cross-border payouts, recurring subscription billing, tax compliance, and fraud detection with simple APIs.",
    primaryMoat: "Developer ecosystem lock-in, bank-grade reliability (99.999% uptime), extensive regulatory compliance licenses worldwide, and proprietary Radar fraud models.",
    retentionTrigger: "Deep codebase API integration, multi-product flywheel adoption (Connect + Billing + Radar), and unified ledger reconciliation across millions of merchants."
  },
  coreLoop: {
    spineSummary: "Developer-Led Onboarding -> Merchant Volume Growth -> Network Data Advantage -> Multi-Product Expansion",
    steps: [
      { step: 1, title: "Frictionless API Integration", description: "Developers & Founders", mechanism: "Clean SDKs, pristine documentation, and instant sandbox keys enable payments in minutes." },
      { step: 2, title: "Commerce Volume Scale", description: "Merchants & Platforms", mechanism: "As merchant sales accelerate, processed payment volume and usage fees compound naturally." },
      { step: 3, title: "Data & Risk Flywheel", description: "Stripe Radar ML Engine", mechanism: "Billions of global payment signals feed predictive fraud prevention models, lowering decline rates." },
      { step: 4, title: "Multi-Product Cross-Sell", description: "Finance & Operations Teams", mechanism: "Merchants adopt Stripe Billing, Tax, Invoicing, and Treasury, making off-boarding virtually impossible." }
    ]
  },
  aiSpectrum: {
    tier: "Embedded",
    headline: "AI-Powered Payment Optimization & Automated Risk Decisioning",
    evidence: [
      "Radar ML evaluating 1,000+ transaction signals per millisecond with continuous feedback loops.",
      "Adaptive Acceptance engine recovering billions in legitimate card payments dynamically.",
      "Agentic payment protocols enabling autonomous LLMs and agent swarms to execute secure micro-transactions via Stripe APIs."
    ],
    defendedRationale: "Stripe embeds high-throughput machine learning directly into the critical transaction path without introducing human latency, elevating acceptance while minimizing chargebacks."
  },
  swot: {
    strengths: [
      { point: "World-Class Developer Mindshare", detail: "Gold-standard APIs, SDKs, and developer documentation creating unmatched brand loyalty." },
      { point: "Comprehensive Financial Stack", detail: "Unified ecosystem spanning gateway, acquirer, banking-as-a-service, issuing, and corporate entity formation." },
      { point: "Enormous Scale & Global Network", detail: "Processing trillions of dollars with 99.999% uptime and regulatory licenses in 40+ countries." }
    ],
    weaknesses: [
      { point: "Interchange & Network Fee Compression", detail: "Heavy reliance on payment margins which face downward pressure from interchange regulation." },
      { point: "Legacy Core Dependencies", detail: "Still relies on traditional card networks (Visa/Mastercard) for a large portion of rails." }
    ],
    opportunities: [
      { point: "Agentic AI Commerce Rails", detail: "Becoming the default payment protocol for autonomous AI agents, API subscriptions, and machine-to-machine transactions." },
      { point: "Global Enterprise Multi-Processor Routing", detail: "Vault & Forward technologies capturing multi-gateway Fortune 500 spend." },
      { point: "Embedded Fintech & Banking-as-a-Service", detail: "Powering SaaS platforms to offer white-label accounts, loans, and credit cards directly." }
    ],
    threats: [
      { point: "Regional Real-Time Payment Networks", detail: "Zero-fee sovereign rails (Pix in Brazil, UPI in India, FedNow in US) challenging card processing models." },
      { point: "Fierce Enterprise Rivalry", detail: "Adyen and legacy acquirers aggressively competing on price for mega-tier merchant contracts." }
    ]
  },
  interviewKit: {
    strategicPitches: [
      {
        title: "Autonomous Agent Payment Orchestrator",
        proposal: "Architect standardized cryptographic budget envelopes allowing autonomous LLM agents to conduct authenticated micro-transactions.",
        rationale: "Aligns with Stripe's long-term mission of growing the internet GDP by unlocking the emerging agentic economy."
      },
      {
        title: "Adaptive Local Rails Routing Engine",
        proposal: "Expand smart fallback routing to instantly settle via sovereign instant-payment rails when interchange or decline friction is detected.",
        rationale: "Directly protects merchant conversion rates and drives down transaction processing costs."
      }
    ],
    reverseQuestions: [
      {
        question: "How is Stripe balancing developer ergonomics with the increasingly bespoke compliance requirements of Fortune 500 enterprise customers?",
        targetPersona: "Engineering Director or Product Lead",
        whyItWorks: "Demonstrates deep understanding of Stripe's transition from developer utility to enterprise financial backbone."
      },
      {
        question: "With real-time settlement rails like FedNow and Pix gaining traction, what is the strategy for expanding Stripe's margin value above pure transport?",
        targetPersona: "VP of Product / Business Strategy",
        whyItWorks: "Signals acute industry awareness of macro payment margin trends."
      }
    ],
    criticalKpisToMention: [
      "Gross Payment Volume (GPV)",
      "Net Revenue Margin (Take Rate)",
      "Authorization / Acceptance Lift Rate",
      "Multi-Product Merchant Attachment Rate (Connect + Billing)",
      "Radar Chargeback Prevention Ratio"
    ]
  },
  generatedAt: Date.now()
};

interface CompanyIntelligenceStudioProps {
  applications?: JobApplication[];
  onAddToWishlist?: (app: Partial<JobApplication>, options?: { toastMessage?: string; silentToast?: boolean }) => void | Promise<void>;
  onViewWishlist?: (app?: JobApplication) => void;
  initialCompanyName?: string;
  initialWebsiteUrl?: string;
  isDemo?: boolean;
  requestedTab?: { tab: 'explorer' | 'history'; seq: number } | null;
  onTabChange?: (tab: 'explorer' | 'history') => void;
}



interface UrlVerificationState {
  isVerifying: boolean;
  verified: boolean;
  isAts: boolean;
  suggestedHomepage?: string;
  domain?: string;
  title?: string;
}

export const CompanyIntelligenceStudio: React.FC<CompanyIntelligenceStudioProps> = ({
  applications = [],
  onAddToWishlist,
  onViewWishlist,
  initialCompanyName = '',
  initialWebsiteUrl = '',
  isDemo = false,
  requestedTab = null,
  onTabChange,
}) => {
  const recentScrollRef = useRef<HTMLDivElement>(null);
  const handleScrollRecent = (direction: 'left' | 'right') => {
    if (recentScrollRef.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      recentScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const [activeTab, setActiveTab] = useState<'explorer' | 'history'>(() => requestedTab?.tab || 'explorer');

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab.tab);
    }
  }, [requestedTab?.seq]);

  const handleTabSelect = (tab: 'explorer' | 'history') => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };
  const [companyName, setCompanyName] = useState(initialCompanyName);
  const [websiteUrl, setWebsiteUrl] = useState(initialWebsiteUrl);
  
  const [isLoading, setIsLoading] = useState(false);
  const [streamingRawJson, setStreamingRawJson] = useState("");
  const [currentTeardown, setCurrentTeardown] = useState<CompanyTeardownData | null>(null);

  // Classified links for currently selected app/target
  const [candidateLinks, setCandidateLinks] = useState<ClassifiedLink[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  // Link verification state
  const [verification, setVerification] = useState<UrlVerificationState>({
    isVerifying: false,
    verified: false,
    isAts: false
  });

  // History state
  const [savedRecords, setSavedRecords] = useState<SavedTeardownRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  // Copy state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  interface RecentSearchItem {
    name: string;
    url: string;
    report?: CompanyTeardownData;
    timestamp?: number;
  }

  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>([]);
  const currentUserId = isDemo ? 'demo_user' : auth.currentUser?.uid;
  const storageKey = currentUserId ? `seekr_recent_searches_${currentUserId}` : null;

  useEffect(() => {
    try {
      // Clean up legacy unscoped key so old browser sessions do not contaminate new logins
      localStorage.removeItem('seekr_recent_searches');
      if (storageKey) {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          setRecentSearches(JSON.parse(stored));
        } else {
          setRecentSearches([]);
        }
      } else {
        setRecentSearches([]);
      }
    } catch (e) {
      setRecentSearches([]);
    }
  }, [storageKey]);

  const addRecentSearch = (name: string, url: string, report?: CompanyTeardownData) => {
    if (!name && !url) return;
    const item: RecentSearchItem = {
      name: name || (report?.companyName || 'Company'),
      url: url || (report?.websiteUrl || ''),
      report: report || undefined,
      timestamp: Date.now()
    };
    setRecentSearches(prev => {
      const filtered = prev.filter(p => p.name.toLowerCase() !== item.name.toLowerCase());
      const updated = [item, ...filtered].slice(0, 15);
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(updated));
        } catch (e) {}
      }
      return updated;
    });
  };

  const handleSelectRecentSearch = (item: RecentSearchItem) => {
    setCompanyName(item.name);
    setWebsiteUrl(item.url);
    setActiveTab('explorer');
    
    if (item.report) {
      setCurrentTeardown(item.report);
      toast.success(`Loaded report for ${item.name}`);
    } else {
      if (isDemo) {
        toast.info('Demo Mode: Generating custom Company 360 insights is restricted in this view-only showcase. An existing sample is provided.');
        return;
      }
      verifyAndSetUrl(item.url, item.name);
      handleGenerate(item.name, item.url);
    }
  };

  const handleToggleSave = async () => {
    if (!currentTeardown) return;
    if (isDemo) {
      toast.info('Demo Mode: Saving teardown records is prohibited in this view-only portfolio showcase.');
      return;
    }
    const userId = auth.currentUser?.uid || 'guest_user';
    const existing = savedRecords.find(r => r.companyName.toLowerCase() === currentTeardown.companyName.toLowerCase());
    
    if (existing) {
       try {
         await deleteSavedTeardown(existing.id, userId);
         setSavedRecords(prev => prev.filter(r => r.id !== existing.id));
         toast.success('Removed from Saved');
       } catch (err) {
         toast.error('Failed to remove from Saved');
       }
    } else {
       try {
         const saved = await saveTeardown(userId, currentTeardown);
         setSavedRecords(prev => [saved, ...prev.filter(r => r.id !== saved.id)]);
         toast.success('Company intelligence saved!');
       } catch (err) {
         toast.error('Failed to save company intelligence');
       }
    }
  };

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, [auth.currentUser]);

  // If in Demo Mode, pre-load showcase teardown
  useEffect(() => {
    if (isDemo) {
      if (!companyName && !initialCompanyName) setCompanyName('Stripe');
      if (!websiteUrl && !initialWebsiteUrl) setWebsiteUrl('https://stripe.com');
      setCurrentTeardown(DEMO_COMPANY_TEARDOWN);
    }
  }, [isDemo]);

  // If initial props are passed, auto-run or inspect
  useEffect(() => {
    if (initialCompanyName || initialWebsiteUrl) {
      setCompanyName(initialCompanyName);
      setWebsiteUrl(initialWebsiteUrl);
      verifyAndSetUrl(initialWebsiteUrl, initialCompanyName);
      if (!isDemo) {
        handleGenerate(initialCompanyName, initialWebsiteUrl);
      }
    }
  }, [initialCompanyName, initialWebsiteUrl, isDemo]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    const userId = auth.currentUser?.uid || 'guest_user';
    try {
      const records = await getSavedTeardowns(userId);
      setSavedRecords(records);
    } catch (e) {
      console.log('Error loading saved teardowns:');
    } finally {
      setLoadingHistory(false);
    }
  };

  /**
   * Intelligently selects a job application and verifies candidate links
   * Prioritizes the verified authentic official company homepage (never blindly picks links[0])
   */
  const handleSelectApp = (app: JobApplication) => {
    const name = app.company || '';
    setSelectedAppId(app.id);
    setCompanyName(name);

    // Verify all candidate links from the application
    const { bestUrl, classified } = findBestCompanyHomepageUrl(app.links, app.companyUrl, name);
    setCandidateLinks(classified);

    if (bestUrl) {
      setWebsiteUrl(bestUrl);
      verifyAndSetUrl(bestUrl, name);
    } else {
      setWebsiteUrl('');
      setVerification({ isVerifying: false, verified: false, isAts: false });
    }

    toast.info(`Selected ${name} — authentic company homepage resolved.`);
  };

  /**
   * Calls server verification endpoint to verify canonical homepage
   */
  const verifyAndSetUrl = async (urlToVerify: string, compName: string) => {
    if (!urlToVerify && !compName) return;

    setVerification(prev => ({ ...prev, isVerifying: true }));
    try {
      const resp = await fetch('/api/verify-company-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToVerify, companyName: compName })
      });

      if (resp.ok) {
        const data = await resp.json();
        setVerification({
          isVerifying: false,
          verified: true,
          isAts: data.isAtsPortal,
          suggestedHomepage: data.suggestedHomepage,
          domain: data.domain,
          title: data.title
        });

        // If the URL was a clean redirect to canonical homepage (e.g. teamtailor.com -> https://www.teamtailor.com/en-us/), update it
        if (data.verifiedUrl && data.isOfficialHomepage && data.verifiedUrl !== urlToVerify) {
          setWebsiteUrl(data.verifiedUrl);
        }
      } else {
        setVerification({
          isVerifying: false,
          verified: false,
          isAts: isAtsOrJobPostingUrl(urlToVerify, compName)
        });
      }
    } catch (e) {
      setVerification({
        isVerifying: false,
        verified: false,
        isAts: isAtsOrJobPostingUrl(urlToVerify, compName)
      });
    }
  };

  const handleUrlChange = (val: string) => {
    setWebsiteUrl(val);
    if (val.trim().length > 7) {
      // Re-classify candidate
      const isAts = isAtsOrJobPostingUrl(val, companyName);
      setVerification({
        isVerifying: false,
        verified: false,
        isAts
      });
    } else {
      setVerification({ isVerifying: false, verified: false, isAts: false });
    }
  };

  const handleGenerate = async (overrideName?: string, overrideUrl?: string) => {
    if (isDemo) {
      toast.info('Demo Mode: Generating company intelligence is prohibited in this view-only portfolio showcase.');
      return;
    }

    const targetName = (overrideName !== undefined ? overrideName : companyName).trim();
    let targetUrl = (overrideUrl !== undefined ? overrideUrl : websiteUrl).trim();

    if (!targetName && !targetUrl) {
      toast.error('Please enter a company name or website URL');
      return;
    }

    // If targetUrl is an ATS portal and a verified suggested homepage exists, offer the clean one
    if (verification.isAts && verification.suggestedHomepage) {
      targetUrl = verification.suggestedHomepage;
      setWebsiteUrl(targetUrl);
    }

    setIsLoading(true);
    try {
      
      // Switch to streaming endpoint
      
      setStreamingRawJson("");
      const resp = await fetch('/api/company-teardown/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: targetName,
          websiteUrl: targetUrl
        })
      });

      if (!resp.ok) {
        throw new Error('Failed to generate company analysis');
      }

      if (!resp.body) throw new Error('ReadableStream not supported');

      
      const reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let rawJsonStr = '';
      let metaData: any = {};
      
      setActiveTab('explorer');
      
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep the last line in the buffer as it might be incomplete
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.trim() === '') continue;
          if (line.startsWith('data: [DONE]')) {
             // force break
             break;
          }
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6));
              if (data.error) {
                console.log("Stream reported error:");
                continue;
              }
              if (data.meta) {
                 metaData = { ...metaData, ...data.meta };
                 if (data.meta.reset) {
                    rawJsonStr = '';
                 }
              }
              if (data.text) {
                 rawJsonStr += data.text;
                 setStreamingRawJson(rawJsonStr);
              }
            } catch(e) {
               console.log("Error parsing SSE line:", line);
            }
          }
        }
      }

      // Final parse check
      let finalTeardown: CompanyTeardownData | null = null;
      try {
        finalTeardown = JSON.parse(jsonrepair(rawJsonStr));
      } catch (e) {
        throw new Error("Stream returned invalid or incomplete data.");
      }
      
      if (finalTeardown) {
         if (metaData.ogImage && !finalTeardown.ogImage) finalTeardown.ogImage = metaData.ogImage;
         if (metaData.logoUrl && !finalTeardown.logoUrl) finalTeardown.logoUrl = metaData.logoUrl;
         finalTeardown.generatedAt = Date.now();
         setCurrentTeardown(finalTeardown);
         
         // Keep in recent searches with report attached so clicking loads it immediately
         addRecentSearch(finalTeardown.companyName || targetName, finalTeardown.websiteUrl || targetUrl, finalTeardown);
      }
      toast.success('Company intelligence teardown ready!');
    } catch (err: any) {
      console.log('Teardown generate error:');
      const message = err?.message === 'Failed to fetch' 
        ? ('Network request timed out, please try again')
        : (err?.message || 'Failed to generate company analysis');
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRecord = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDemo) {
      toast.info('Demo Mode: Deleting teardown records is prohibited in this view-only portfolio showcase.');
      return;
    }
    const userId = auth.currentUser?.uid || 'guest_user';
    try {
      await deleteSavedTeardown(id, userId);
      setSavedRecords(prev => prev.filter(r => r.id !== id));
      if (selectedRecordId === id) {
        setSelectedRecordId(null);
      }
      toast.success('Deleted from history');
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportPdf = () => {
    if (isDemo) {
      toast.info('Demo Mode: Exporting PDF is prohibited in this view-only portfolio showcase.');
      return;
    }
    if (!currentTeardown) return;

    const t = currentTeardown;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${t.companyName} - Intelligence Report</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #111; line-height: 1.5; padding: 40px; max-width: 850px; margin: 0 auto; background: #fff; }
          .header { text-align: center; border-bottom: 2px solid #eaeaea; padding-bottom: 20px; margin-bottom: 30px; }
          h1 { margin: 0 0 10px 0; color: #121722; font-size: 28px; }
          .meta { font-size: 14px; color: #525866; display: flex; justify-content: center; gap: 15px; flex-wrap: wrap; margin-bottom: 15px; }
          .meta span { background: #f4f4f5; padding: 4px 10px; border-radius: 6px; border: 1px solid #efefef; }
          .tagline { font-style: italic; font-size: 16px; color: #333; }
          h2 { font-size: 20px; color: #121722; border-bottom: 1px solid #efefef; padding-bottom: 8px; margin-top: 40px; }
          h3 { font-size: 16px; color: #121722; margin-top: 25px; }
          p, li { font-size: 14px; color: #333; margin-bottom: 8px; }
          .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
          .card { border: 1px solid #efefef; padding: 16px; border-radius: 8px; background: #faf9f7; break-inside: avoid; }
          .card h3 { margin-top: 0; color: #0068f9; font-size: 15px; }
          ul { padding-left: 20px; margin-top: 8px; }
          .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: bold; background: #e8f1ff; color: #0068f9; border: 1px solid #cce0ff; margin-bottom: 10px; }
          @media print {
            body { padding: 0; }
            .card { border: 1px solid #ddd; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${t.companyName} Intelligence Teardown</h1>
          <div class="meta">
            <span><strong>URL:</strong> <a href="${t.websiteUrl}" target="_blank" style="color: inherit;">${t.websiteUrl}</a></span>
            <span><strong>Industry:</strong> ${t.industry}</span>
            <span><strong>HQ:</strong> ${t.headquarters || 'N/A'}</span>
            <span><strong>Founded:</strong> ${t.foundedYear || 'N/A'}</span>
          </div>
          <div class="tagline">"${t.tagline}"</div>
        </div>

        <h2>1. Fiscal Report & Business Health</h2>
        <div class="grid-2">
          <div class="card">
            <h3>Investment Metrics</h3>
            <ul>
              <li><strong>Funding Stage:</strong> ${t.fiscal.fundingStage}</li>
              <li><strong>Total Funding:</strong> ${t.fiscal.totalFunding}</li>
              <li><strong>Lead Investors:</strong> ${t.fiscal.leadInvestors?.join(', ')}</li>
              <li><strong>Valuation / Market Cap:</strong> ${t.fiscal.valuationOrMarketCap}</li>
            </ul>
          </div>
          <div class="card">
            <h3>Revenue & Pricing</h3>
            <ul>
              <li><strong>Estimated ARR:</strong> ${t.fiscal.arrEstimate}</li>
              <li><strong>Business Model:</strong> ${t.fiscal.businessModel}</li>
              <li><strong>Pricing Gate:</strong> ${t.fiscal.pricingGate}</li>
            </ul>
          </div>
        </div>
        <div class="card" style="margin-top: 20px;">
          <strong>Capital Efficiency Insight:</strong> ${t.fiscal.fiscalSummary}
        </div>

        <h2>2. Headcount Dynamics (LinkedIn Insights)</h2>
        <div class="card">
          <div class="badge">Hiring Signal: ${t.headcount.hiringSignal}</div>
          <ul>
            <li><strong>Current Headcount:</strong> ${t.headcount.currentHeadcount} (MoM: ${t.headcount.monthChangePct}%)</li>
            <li><strong>1-Year Growth:</strong> ${t.headcount.oneYearGrowthPct}%</li>
            <li><strong>2-Year Growth:</strong> ${t.headcount.twoYearGrowthPct}%</li>
          </ul>
          <p style="margin-top: 15px;"><strong>Analysis:</strong> ${t.headcount.growthAnalysis}</p>
        </div>

        <h2>3. The Core Loop (Flywheel Spine)</h2>
        <div class="card" style="margin-bottom: 20px;"><strong>Spine Summary:</strong> ${t.coreLoop.spineSummary}</div>
        <div class="grid-2">
          ${t.coreLoop.steps.map(s => `
            <div class="card">
              <h3>Step ${s.step}: ${s.title}</h3>
              <p><strong>Description:</strong> ${s.description}</p>
              <p><strong>Mechanism:</strong> ${s.mechanism}</p>
            </div>
          `).join('')}
        </div>

        <h2>4. AI Placement Spectrum</h2>
        <div class="card">
          <div class="badge">Tier: ${t.aiSpectrum.tier}</div>
          <p><strong>Headline:</strong> ${t.aiSpectrum.headline}</p>
          <p><strong>Rationale:</strong> ${t.aiSpectrum.defendedRationale}</p>
          <h3 style="margin-top: 15px;">Grounded Evidence:</h3>
          <ul>
            ${t.aiSpectrum.evidence.map(e => `<li>${e}</li>`).join('')}
          </ul>
        </div>

        <h2>5. SWOT Matrix</h2>
        <div class="grid-2">
          <div class="card">
            <h3>Strengths</h3>
            <ul>${t.swot.strengths.map(s => `<li><strong>${s.point}:</strong> ${s.detail}</li>`).join('')}</ul>
          </div>
          <div class="card">
            <h3>Weaknesses</h3>
            <ul>${t.swot.weaknesses.map(w => `<li><strong>${w.point}:</strong> ${w.detail}</li>`).join('')}</ul>
          </div>
          <div class="card">
            <h3>Opportunities</h3>
            <ul>${t.swot.opportunities.map(o => `<li><strong>${o.point}:</strong> ${o.detail}</li>`).join('')}</ul>
          </div>
          <div class="card">
            <h3>Threats</h3>
            <ul>${t.swot.threats.map(th => `<li><strong>${th.point}:</strong> ${th.detail}</li>`).join('')}</ul>
          </div>
        </div>

        <h2>6. Strategic Interview & Pitch Kit</h2>
        <div class="grid-2">
          <div class="card">
            <h3>Strategic Pitches</h3>
            <ul>${t.interviewKit.strategicPitches.map(p => `
              <li style="margin-bottom: 12px;">
                <strong>${p.title}:</strong> ${p.proposal}<br>
                <em>Rationale: ${p.rationale}</em>
              </li>
            `).join('')}</ul>
          </div>
          <div class="card">
            <h3>Reverse Questions</h3>
            <ul>${t.interviewKit.reverseQuestions.map(q => `
              <li style="margin-bottom: 12px;">
                <strong>To ${q.targetPersona}:</strong> "${q.question}"<br>
                <em>Why it works: ${q.whyItWorks}</em>
              </li>
            `).join('')}</ul>
          </div>
        </div>
        ${t.interviewKit.criticalKpisToMention && t.interviewKit.criticalKpisToMention.length > 0 ? `
          <div class="card" style="margin-top: 20px;">
            <h3>Critical KPIs to Mention</h3>
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              ${t.interviewKit.criticalKpisToMention.map(kpi => `<span style="background: #e8f1ff; padding: 4px 10px; border-radius: 6px; font-size: 13px; font-weight: bold;">${kpi}</span>`).join('')}
            </div>
          </div>
        ` : ''}
        <div class="page-footer-print" style="margin-top: 30px; padding-top: 12px; border-top: 1px solid #eaeaea; font-size: 12px; color: #64748b; display: flex; justify-content: space-between;">
          <span>Powered by Seekr <a href="https://seekr-v5am.onrender.com/" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: none;">https://seekr-v5am.onrender.com/</a></span>
          <span>Company 360 Report</span>
        </div>
      </body>
      </html>
    `;

    triggerDirectPdfExport(html, {
      title: `${currentTeardown?.companyName || 'Company'} 360 Report`,
      filename: `Company_360_${(currentTeardown?.companyName || 'Report').replace(/\s+/g, '_')}.pdf`,
    });
  };

  // Find matching application for one-click add
  const matchedApp = applications.find(a => 
    a.company.toLowerCase() === (currentTeardown?.companyName || '').toLowerCase()
  );

  return (
    <div className="relative w-full flex-1 flex flex-col font-sans">
      {/* Top Controls Card */}
      <CollapsibleTabsHeader className="pb-2.5 sm:pb-3">
      <div className="bg-white p-2.5 sm:p-3.5 rounded-xl border border-[#efefef] shadow-2xs w-full flex flex-col relative">
        {/* Unified Global Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
          <SlidingTabs<'explorer' | 'history'>
            value={activeTab}
            onChange={handleTabSelect}
            className="self-start md:self-auto"
            tabClassName="px-4"
            items={[
              { id: 'explorer', label: 'Teardown' },
              {
                id: 'history',
                label: 'Saved',
                badge: savedRecords.length > 0 ? (
                  <span className="w-4 h-4 rounded-full bg-blue-100 text-[10px] flex items-center justify-center font-bold text-blue-700 border border-blue-200 tabular-nums">
                    {savedRecords.length}
                  </span>
                ) : undefined,
              },
            ]}
          />

          {activeTab === 'explorer' ? (
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto md:max-w-2xl">
              <div className="relative w-full">
                <Building2 className="w-4 h-4 text-[#a5a5a5] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Linear, Stripe"
                  className="w-full pl-9 pr-3 h-[38px] text-[13px] bg-[#faf9f7] border border-[#efefef] rounded-lg text-[#121722] focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                />
              </div>
              <div className="relative w-full">
                <Globe className="w-4 h-4 text-[#a5a5a5] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="Website URL"
                  className="w-full pl-9 pr-8 h-[38px] text-[13px] bg-[#faf9f7] border border-[#efefef] rounded-lg text-[#121722] focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                />
                {verification.verified && !verification.isAts && (
                  <ShieldCheck className="w-4 h-4 text-blue-600 absolute right-2 top-1/2 -translate-y-1/2" title="Verified" />
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isDemo) {
                    toast.info('Demo Mode: Generating company intelligence is prohibited in this view-only portfolio showcase.');
                    return;
                  }
                  setActiveTab('explorer');
                  handleGenerate();
                }}
                disabled={!isDemo && (isLoading || (!companyName && !websiteUrl))}
                className={`h-[38px] px-5 flex items-center justify-center gap-1.5 text-[13px] font-semibold rounded-lg transition-colors shadow-2xs shrink-0 w-full sm:w-auto ${
                  isDemo
                    ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 hover:bg-zinc-100 cursor-not-allowed'
                    : 'bg-[#0068f9] hover:bg-[#024bb1] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
                }`}
                title={isDemo ? 'Analyzing is prohibited in Demo Mode' : 'Analyze'}
              >
                {isLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                ) : (
                  <Sparkles className={`w-3.5 h-3.5 ${isDemo ? 'text-zinc-400' : 'text-blue-200'}`} />
                )}
                <span>{'Analyze'}</span>
              </button>
            </div>
          ) : (
            <div className="self-end md:self-auto shrink-0">
              <ExpandableSearchInput
                value={historySearch}
                onChange={setHistorySearch}
                placeholder="Search company..."
                inputBgClassName="bg-[#faf9f7]"
              />
            </div>
          )}
        </div>

        {activeTab === 'explorer' && verification.isAts && (
          <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <AlertCircle size={15} className="text-amber-600 shrink-0" />
              <span>
                <strong>{'ATS Job Portal Link Detected:'}</strong>{' '}
                {'Company intelligence works best with the authentic corporate homepage.'}
              </span>
            </div>
            {verification.suggestedHomepage && (
              <button
                onClick={() => {
                  setWebsiteUrl(verification.suggestedHomepage);
                  verifyAndSetUrl(verification.suggestedHomepage, companyName);
                  toast.success(`Switched to official homepage: ${verification.suggestedHomepage}`);
                }}
                className="px-2.5 py-1 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 text-xs shrink-0 cursor-pointer flex items-center gap-1"
              >
                <CheckCircle2 size={12} />
                <span>{`Use Official: ${verification.suggestedHomepage}`}</span>
              </button>
            )}
          </div>
        )}

        {activeTab === 'explorer' && (
          <div className="mt-3.5 bg-[#faf9f7] rounded-xl px-3.5 py-2.5 flex items-center gap-3">
            <span className="text-[11px] text-[#777c86] font-medium shrink-0">Recent Searches:</span>
            {recentSearches.length === 0 ? (
              <span className="text-xs text-[#a5a5a5]">N/A</span>
            ) : (
              <>
                <div 
                  ref={recentScrollRef} 
                  className="flex-1 overflow-x-auto flex items-center gap-2 scrollbar-hide scroll-smooth py-0.5"
                >
                  {recentSearches.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectRecentSearch(p)}
                      className="text-xs text-[#525866] hover:text-[#0068f9] bg-white hover:bg-blue-50/80 border border-[#efefef] hover:border-blue-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 shadow-2xs flex items-center gap-1 group"
                      title={`Click to load report for ${p.name}`}
                    >
                      <span className="group-hover:underline">{p.name}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button 
                    onClick={() => handleScrollRecent('left')}
                    className="p-1 hover:bg-white rounded-lg text-[#a5a5a5] hover:text-[#121722] transition-colors cursor-pointer border border-transparent hover:border-[#efefef]"
                    title="Scroll left"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    onClick={() => handleScrollRecent('right')}
                    className="p-1 hover:bg-white rounded-lg text-[#a5a5a5] hover:text-[#121722] transition-colors cursor-pointer border border-transparent hover:border-[#efefef]"
                    title="Scroll right"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
      </CollapsibleTabsHeader>

      {activeTab === 'explorer' ? (
        <>
          {/* Empty State for Explorer */}
          {!currentTeardown && !isLoading && (
            <div className="bg-white rounded-xl border border-[#efefef] shadow-2xs p-8 sm:p-16 flex-1 flex flex-col items-center justify-center animate-in fade-in duration-300 min-h-[400px]">
              <NoDataState
                icon="/icons/person-benchmarking-forecast.svg"
                title="No analysis yet"
              />
            </div>
          )}

          {/* Loading Skeleton Indicator */}
          {isLoading && (
            <div className="bg-white rounded-2xl border border-[#efefef] shadow-2xs p-6 flex-1 flex flex-col gap-6 animate-in fade-in duration-300">
              <div className="flex items-center gap-3 border-b border-[#efefef] pb-4">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 animate-spin">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#121722]">
                    {'Synthesizing Company Intelligence...'}
                  </h3>
                  <p className="text-xs text-[#777c86]">
                    {'Extracting open-graph assets, mapping core loops, and reverse-engineering metrics.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 bg-blue-50/50 p-4 rounded-xl border border-blue-100/50">
                 <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                 <p className="text-xs text-blue-800/80 leading-relaxed">
                   Generating a company report may take longer. If the loading persists, you can simply regenerate it.
                 </p>
              </div>
            </div>
          )}
          
{/* Render Active Teardown Report */}
          {currentTeardown && !isLoading && (
            <div className="flex flex-col gap-6 animate-in fade-in duration-300">
              {/* Report Header Card */}
              <div className="bg-white border border-[#efefef] rounded-2xl p-6 shadow-2xs overflow-hidden relative">
                {/* Visual OpenGraph Hero Banner */}
                {currentTeardown.ogImage && (
                  <div className="mb-6 rounded-xl overflow-hidden border border-[#efefef] bg-slate-900 max-h-56 relative group">
                    <img 
                      src={currentTeardown.ogImage} 
                      alt={`${currentTeardown.companyName} OG Marketing Banner`} 
                      className="w-full h-full object-cover object-center opacity-90 group-hover:opacity-100 transition-opacity"
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                  </div>
                )}

                <div className="flex items-start gap-4">
                  {currentTeardown.logoUrl ? (
                    <img 
                      src={currentTeardown.logoUrl} 
                      alt={currentTeardown.companyName} 
                      className="w-14 h-14 rounded-xl border border-[#efefef] p-1.5 bg-white shadow-2xs object-contain shrink-0" 
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-xl shrink-0">
                      {currentTeardown.companyName.charAt(0)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-black text-[#121722] tracking-tight">
                        {currentTeardown.companyName}
                      </h2>
                      <a 
                        href={currentTeardown.websiteUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="inline-flex items-center gap-1 text-xs text-blue-700 hover:text-blue-800 font-semibold bg-blue-50 px-2 py-0.5 rounded-[4px] border border-blue-200/60"
                      >
                        <span>{currentTeardown.websiteUrl.replace(/^https?:\/\//, '')}</span>
                        <ArrowUpRight size={12} />
                      </a>
                    </div>

                    <p className="text-sm text-[#525866] mt-1 font-medium max-w-2xl">
                      {currentTeardown.tagline}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-[#777c86]">
                      <span className="font-semibold text-[#121722]">{currentTeardown.industry}</span>
                      {currentTeardown.headquarters && (
                        <>
                          <span>•</span>
                          <span>{currentTeardown.headquarters}</span>
                        </>
                      )}
                      {currentTeardown.foundedYear && (
                        <>
                          <span>•</span>
                          <span>{`Est. ${currentTeardown.foundedYear}`}</span>
                        </>
                      )}
                    </div>

                    {/* Action Controls in One Row - Left Aligned */}
                    <div className="flex flex-wrap items-center gap-2.5 mt-4 pt-1">
                      {(() => {
                        const isSaved = savedRecords.some(r => r.companyName.toLowerCase() === currentTeardown.companyName.toLowerCase());
                        return (
                          <button
                            type="button"
                            onClick={handleToggleSave}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors shadow-2xs ${
                              isDemo
                                ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 hover:bg-zinc-100 cursor-not-allowed'
                                : isSaved
                                  ? 'bg-[#fff9eb] border border-[#fde68a] text-[#d97706] hover:bg-[#fef3c7] cursor-pointer'
                                  : 'bg-[#faf9f7] hover:bg-[#f4f4f5] border border-[#efefef] text-[#525866] hover:text-[#121722] cursor-pointer'
                            }`}
                            title={isDemo ? "Saving is prohibited in Demo Mode" : isSaved ? "Remove from Saved" : "Add to Saved"}
                          >
                            <Star size={14} className={isDemo ? "text-zinc-400" : isSaved ? "fill-[#f59e0b] text-[#f59e0b]" : "text-[#777c86]"} />
                            <span>{isSaved ? 'Saved' : 'Save'}</span>
                          </button>
                        );
                      })()}

                      <button
                        type="button"
                        onClick={handleExportPdf}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors shadow-2xs ${
                          isDemo
                            ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 hover:bg-zinc-100 cursor-not-allowed'
                            : 'text-[#525866] hover:text-[#121722] bg-[#faf9f7] hover:bg-[#f4f4f5] border border-[#efefef] cursor-pointer'
                        }`}
                        title={isDemo ? "Exporting PDF is prohibited in Demo Mode" : "Export PDF Report"}
                      >
                        <Download size={14} className={isDemo ? "text-zinc-400" : "text-[#777c86]"} />
                        <span>Export</span>
                      </button>

                      {matchedApp ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (onViewWishlist) {
                              onViewWishlist(matchedApp);
                            } else {
                              toast.info(`Viewing ${currentTeardown.companyName} in Wishlist tracker`);
                            }
                          }}
                          className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors shadow-2xs cursor-pointer text-white bg-[#0068f9] hover:bg-[#024bb1]"
                          title={`View ${currentTeardown.companyName} in Wishlist`}
                        >
                          <ArrowUpRight size={14} />
                          <span>View in Wishlist</span>
                        </button>
                      ) : onAddToWishlist ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (isDemo) {
                              toast.info('Demo Mode: Adding applications to Wishlist is prohibited in this view-only portfolio showcase.');
                              return;
                            }
                            void Promise.resolve(
                              onAddToWishlist(
                                {
                                  company: currentTeardown.companyName,
                                  companyUrl: currentTeardown.websiteUrl,
                                  status: 'Wishlist',
                                  role: 'Product / Engineering',
                                  notes: `Auto-linked from Company Intelligence Studio:\n${currentTeardown.tagline}`
                                },
                                { toastMessage: `Added ${currentTeardown.companyName} to your Wishlist!` }
                              )
                            ).catch(() => {});
                          }}
                          className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors shadow-2xs ${
                            isDemo
                              ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 hover:bg-zinc-100 cursor-not-allowed'
                              : 'text-white bg-[#0068f9] hover:bg-[#024bb1] cursor-pointer'
                          }`}
                          title={isDemo ? "Adding to Wishlist is prohibited in Demo Mode" : `Add ${currentTeardown.companyName} to Wishlist`}
                        >
                          <PlusCircle size={14} className={isDemo ? "text-zinc-400" : "text-white"} />
                          <span>Add to Wishlist</span>
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid 1: Fiscal Insights & Headcount Dynamics (LinkedIn Curve) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Headcount Dynamics (7 Cols) */}
                <div className="lg:col-span-7 bg-white border border-[#efefef] rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-[#121722]">
                          {'Headcount Dynamics & Growth Velocity'}
                        </h3>
                        <div className="relative group flex items-center">
                          <button type="button" className="text-[#a5a5a5] hover:text-blue-600 transition-colors cursor-help">
                            <Info size={14} />
                          </button>
                          <div className="absolute left-0 bottom-full mb-2 w-72 p-2.5 bg-[#121722] text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-[opacity,visibility] duration-150 z-10 shadow-xl pointer-events-none font-normal">
                            {currentTeardown.headcount.growthAnalysis}
                            <div className="absolute left-2 -bottom-1 border-4 border-transparent border-t-[#121722]"></div>
                          </div>
                        </div>
                      </div>
                      <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-[4px] border ${
                        currentTeardown.headcount.hiringSignal.includes('Expansion') 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : currentTeardown.headcount.hiringSignal.includes('Selective')
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {currentTeardown.headcount.hiringSignal}
                      </span>
                    </div>

                    {/* Interactive Headcount Curve */}
                    <HeadcountTrendChart
                      data={currentTeardown.headcount.historicalTrend}
                      currentHeadcount={currentTeardown.headcount.currentHeadcount}
                      monthChangePct={currentTeardown.headcount.monthChangePct}
                      oneYearGrowthPct={currentTeardown.headcount.oneYearGrowthPct}
                      twoYearGrowthPct={currentTeardown.headcount.twoYearGrowthPct}
                      
                    />
                  </div>

                  {/* Department Distribution Progress Bars */}
                  {currentTeardown.headcount.departmentBreakdown?.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-[#efefef]">
                      <div className="text-[11px] font-bold text-[#777c86] uppercase mb-2.5">
                        {'Department Distribution'}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {currentTeardown.headcount.departmentBreakdown.map((dept, i) => (
                          <div key={i} className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-2.5">
                            <div className="text-xs font-semibold text-[#121722] truncate">
                              {dept.department}
                            </div>
                            <div className="text-sm font-bold text-blue-600 mt-0.5">
                              {dept.percentage}%
                            </div>
                            <div className="w-full bg-[#e4e4e7] h-1.5 rounded-full overflow-hidden mt-1.5">
                              <div 
                                className="bg-blue-600 h-full rounded-full"
                                style={{ width: `${dept.percentage}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Fiscal Report & Business Health (5 Cols) */}
                <div className="lg:col-span-5 bg-white border border-[#efefef] rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="mb-3">
                      <h3 className="text-sm font-bold text-[#121722]">
                        {'Fiscal Report & Commercial Health'}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-3">
                        <div className="text-[10px] font-bold text-[#777c86] uppercase">
                          {'Stage'}
                        </div>
                        <div className="text-sm font-bold text-[#121722] mt-0.5">
                          {currentTeardown.fiscal.fundingStage}
                        </div>
                      </div>

                      <div className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-3">
                        <div className="text-[10px] font-bold text-[#777c86] uppercase">
                          {'Total Funding'}
                        </div>
                        <div className="text-sm font-bold text-[#121722] mt-0.5">
                          {currentTeardown.fiscal.totalFunding}
                        </div>
                      </div>

                      <div className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-3">
                        <div className="text-[10px] font-bold text-[#777c86] uppercase">
                          {'Valuation / Cap'}
                        </div>
                        <div className="text-sm font-bold text-[#121722] mt-0.5">
                          {currentTeardown.fiscal.valuationOrMarketCap}
                        </div>
                      </div>

                      <div className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-3">
                        <div className="text-[10px] font-bold text-[#777c86] uppercase">
                          {'Est. ARR'}
                        </div>
                        <div className="text-sm font-bold text-[#121722] mt-0.5">
                          {currentTeardown.fiscal.arrEstimate}
                        </div>
                      </div>
                    </div>

                    {/* Pricing Gate & Monetization Spine */}
                    <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3.5 mb-3">
                      <div className="text-[11px] font-bold text-blue-900 uppercase">
                        <span>{'Pricing Gate & Monetization'}</span>
                      </div>
                      <p className="text-xs text-blue-950 mt-1 font-medium leading-relaxed">
                        {currentTeardown.fiscal.pricingGate}
                      </p>
                    </div>

                    {/* Capital Efficiency Summary */}
                    <div className="text-xs text-[#525866] leading-relaxed bg-[#faf9f7] border border-[#efefef] rounded-xl p-3">
                      <span className="font-bold text-[#121722] block mb-1">
                        {'Capital Efficiency Insight:'}
                      </span>
                      {currentTeardown.fiscal.fiscalSummary}
                    </div>
                  </div>

                  {/* Lead Investors */}
                  {currentTeardown.fiscal.leadInvestors?.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[#efefef]">
                      <span className="text-[11px] font-bold text-[#777c86] uppercase block mb-1.5">
                        {'Lead Investors'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {currentTeardown.fiscal.leadInvestors.map((inv, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-white border border-[#efefef] rounded-[4px] text-[11px] font-medium text-[#121722]">
                            {inv}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Grid 2: Core Loop Flywheel */}
              <div className="bg-white border border-[#efefef] rounded-2xl p-6 shadow-2xs">
                <div className="flex flex-col gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#121722] whitespace-nowrap">
                      {'The Core Loop (Flywheel Spine)'}
                    </h3>
                    <div className="relative group flex items-center">
                      <button type="button" className="text-[#a5a5a5] hover:text-blue-600 transition-colors cursor-help">
                        <Info size={14} />
                      </button>
                      <div className="absolute left-0 bottom-full mb-2 w-72 p-2.5 bg-[#121722] text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-[opacity,visibility] duration-150 z-10 shadow-xl pointer-events-none font-normal">
                        {'Loops, not features. The Core Loop is the central spine.'}
                        <div className="absolute left-2 -bottom-1 border-4 border-transparent border-t-[#121722]"></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex">
                    <span className="inline-block text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-[4px] border border-blue-200">
                      {currentTeardown.coreLoop.spineSummary}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative mt-6">
                  {currentTeardown.coreLoop.steps.map((step, idx) => (
                    <div 
                      key={step.step} 
                      className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-4 flex flex-col justify-between relative group hover:border-blue-300 hover:bg-white transition-[background-color,border-color] shadow-2xs"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="w-6 h-6 rounded-full bg-[#121722] text-white flex items-center justify-center text-xs font-bold">
                          {step.step}
                        </span>
                        {idx < 3 && (
                          <ChevronRight className="w-4 h-4 text-[#a5a5a5] hidden md:block" />
                        )}
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-[#121722] mb-1">
                          {step.title}
                        </h4>
                        <p className="text-xs text-[#525866] leading-relaxed mb-3">
                          {step.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#efefef] mt-auto">
                        <span className="text-[10px] font-bold text-blue-600 uppercase block mb-0.5">
                          {'UX Lever & Mechanism'}
                        </span>
                        <span className="text-[11px] font-medium text-[#121722]">
                          {step.mechanism}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grid 3: AI Placement Spectrum */}
              <div className="bg-white border border-[#efefef] rounded-2xl p-6 shadow-2xs">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#121722]">
                      {'AI Placement Spectrum'}
                    </h3>
                    <div className="relative group flex items-center">
                      <button type="button" className="text-[#a5a5a5] hover:text-blue-600 transition-colors cursor-help">
                        <Info size={14} />
                      </button>
                      <div className="absolute left-0 bottom-full mb-2 w-72 p-2.5 bg-[#121722] text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-[opacity,visibility] duration-150 z-10 shadow-xl pointer-events-none font-normal">
                        {'Assistive vs. Embedded vs. Autonomous. Defended with evidence.'}
                        <div className="absolute left-2 -bottom-1 border-4 border-transparent border-t-[#121722]"></div>
                      </div>
                    </div>
                  </div>

                  {/* Spectrum Badge */}
                  <div className="flex items-center gap-1.5">
                    <span className={`px-3 py-1 rounded-[4px] text-xs font-bold border ${
                      currentTeardown.aiSpectrum.tier === 'Autonomous'
                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                        : currentTeardown.aiSpectrum.tier === 'Embedded'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {currentTeardown.aiSpectrum.tier}
                    </span>
                  </div>
                </div>

                <div className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-4 mb-4">
                  <div className="text-sm font-bold text-[#121722] mb-1">
                    {currentTeardown.aiSpectrum.headline}
                  </div>
                  <p className="text-xs text-[#525866] leading-relaxed">
                    <strong className="text-[#121722]">{'Defended Rationale: '}</strong>
                    {currentTeardown.aiSpectrum.defendedRationale}
                  </p>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-[#777c86] uppercase mb-2">
                    {'Grounded AI Capabilities & Evidence'}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {(currentTeardown.aiSpectrum.evidence).map((ev, i) => (
                      <div key={i} className="flex items-start gap-2 bg-white border border-[#efefef] rounded-xl p-3 shadow-2xs">
                        <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span className="text-xs text-[#121722] font-medium leading-relaxed">
                          {ev}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Grid 4: 2x2 SWOT Matrix */}
              <div className="bg-white border border-[#efefef] rounded-2xl p-6 shadow-2xs">
                <div className="mb-4 flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#121722]">
                    {'High-Signal SWOT Strategic Matrix'}
                  </h3>
                  <div className="relative group flex items-center">
                    <button type="button" className="text-[#a5a5a5] hover:text-blue-600 transition-colors cursor-help">
                      <Info size={14} />
                    </button>
                    <div className="absolute left-0 bottom-full mb-2 w-72 p-2.5 bg-[#121722] text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-[opacity,visibility] duration-150 z-10 shadow-xl pointer-events-none font-normal">
                      {'Actionable deep analysis across internal capabilities and external market dynamics.'}
                      <div className="absolute left-2 -bottom-1 border-4 border-transparent border-t-[#121722]"></div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Strengths */}
                  <div className="bg-emerald-50/40 border border-emerald-200/70 rounded-xl p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase mb-2.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-600" />
                      <span>{'Strengths · Moats & Network Gravity'}</span>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {currentTeardown.swot.strengths.map((s, i) => (
                        <div key={i} className="bg-white border border-emerald-100 rounded-lg p-3 shadow-2xs">
                          <div className="text-xs font-bold text-[#121722]">
                            {s.point}
                          </div>
                          <div className="text-xs text-[#525866] mt-1 leading-relaxed">
                            {s.detail}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Weaknesses */}
                  <div className="bg-rose-50/40 border border-rose-200/70 rounded-xl p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 uppercase mb-2.5">
                      <span className="w-2 h-2 rounded-full bg-rose-600" />
                      <span>{'Weaknesses · Friction & Governance Gaps'}</span>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {currentTeardown.swot.weaknesses.map((w, i) => (
                        <div key={i} className="bg-white border border-rose-100 rounded-lg p-3 shadow-2xs">
                          <div className="text-xs font-bold text-[#121722]">
                            {w.point}
                          </div>
                          <div className="text-xs text-[#525866] mt-1 leading-relaxed">
                            {w.detail}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Opportunities */}
                  <div className="bg-amber-50/40 border border-amber-200/70 rounded-xl p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase mb-2.5">
                      <span className="w-2 h-2 rounded-full bg-amber-600" />
                      <span>{'Opportunities · Expansion Vectors & Agents'}</span>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {currentTeardown.swot.opportunities.map((o, i) => (
                        <div key={i} className="bg-white border border-amber-100 rounded-lg p-3 shadow-2xs">
                          <div className="text-xs font-bold text-[#121722]">
                            {o.point}
                          </div>
                          <div className="text-xs text-[#525866] mt-1 leading-relaxed">
                            {o.detail}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Threats */}
                  <div className="bg-purple-50/40 border border-purple-200/70 rounded-xl p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-purple-800 uppercase mb-2.5">
                      <span className="w-2 h-2 rounded-full bg-purple-600" />
                      <span>{'Threats · Big Tech Bundling & Macro Churn'}</span>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {currentTeardown.swot.threats.map((th, i) => (
                        <div key={i} className="bg-white border border-purple-100 rounded-lg p-3 shadow-2xs">
                          <div className="text-xs font-bold text-[#121722]">
                            {th.point}
                          </div>
                          <div className="text-xs text-[#525866] mt-1 leading-relaxed">
                            {th.detail}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid 5: Strategic Interview & Executive Pitch Kit */}
              <div className="bg-white border border-[#efefef] rounded-2xl p-6 shadow-2xs">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#121722]">
                      {'Strategic Interview & Executive Pitch Kit'}
                    </h3>
                    <div className="relative group flex items-center">
                      <button type="button" className="text-[#a5a5a5] hover:text-blue-600 transition-colors cursor-help">
                        <Info size={14} />
                      </button>
                      <div className="absolute left-0 bottom-full mb-2 w-72 p-2.5 bg-[#121722] text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-[opacity,visibility] duration-150 z-10 shadow-xl pointer-events-none font-normal">
                        {'Propose high-impact product bets and ask sharp reverse-interview questions.'}
                        <div className="absolute left-2 -bottom-1 border-4 border-transparent border-t-[#121722]"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Strategic Product Proposals to Pitch */}
                  <div className="flex flex-col gap-3">
                    <div className="text-xs font-bold text-[#121722] uppercase tracking-wider">
                      <span>{'Strategic Product Proposals to Pitch'}</span>
                    </div>

                    {currentTeardown.interviewKit.strategicPitches.map((p, idx) => (
                      <div key={idx} className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-4 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#121722]">
                            {p.title}
                          </span>
                          <button
                            onClick={() => copyToClipboard(`${p.title}\n${p.proposal}`, `pitch_${idx}`)}
                            className="text-[#a5a5a5] hover:text-[#121722] p-1 rounded-[4px] cursor-pointer"
                            title="Copy Pitch"
                          >
                            {copiedKey === `pitch_${idx}` ? <Check size={14} className="text-blue-600" /> : <Copy size={14} />}
                          </button>
                        </div>
                        <p className="text-xs text-[#525866] leading-relaxed">
                          {p.proposal}
                        </p>
                        <div className="text-[11px] font-medium text-blue-900 bg-blue-50/70 border border-blue-100 p-2 rounded-lg mt-1">
                          <strong>{'Why This Works: '}</strong>
                          {p.rationale}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reverse Questions for Interviewers */}
                  <div className="flex flex-col gap-3">
                    <div className="text-xs font-bold text-[#121722] uppercase tracking-wider">
                      <span>{'Sharp Reverse-Interview Questions'}</span>
                    </div>

                    {currentTeardown.interviewKit.reverseQuestions.map((q, idx) => (
                      <div key={idx} className="bg-[#faf9f7] border border-[#efefef] rounded-xl p-4 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-[4px] bg-[#121722] text-white">
                            To: {q.targetPersona}
                          </span>
                          <button
                            onClick={() => copyToClipboard(q.question, `q_${idx}`)}
                            className="text-[#a5a5a5] hover:text-[#121722] p-1 rounded-[4px] cursor-pointer"
                            title="Copy Question"
                          >
                            {copiedKey === `q_${idx}` ? <Check size={14} className="text-blue-600" /> : <Copy size={14} />}
                          </button>
                        </div>

                        <p className="text-xs font-semibold text-[#121722] italic leading-relaxed">
                          "{q.question}"
                        </p>

                        <div className="text-[11px] text-[#777c86] leading-relaxed mt-1">
                          <strong className="text-[#525866]">{'Tactical Value: '}</strong>
                          {q.whyItWorks}
                        </div>
                      </div>
                    ))}

                    {/* Critical KPIs to Drop */}
                    {currentTeardown.interviewKit.criticalKpisToMention?.length > 0 && (
                      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mt-1">
                        <span className="text-[11px] font-bold text-blue-900 uppercase block mb-1.5">
                          {'Critical Business KPIs to Drop in Discussion'}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {currentTeardown.interviewKit.criticalKpisToMention.map((kpi, kIdx) => (
                            <span key={kIdx} className="px-2 py-0.5 bg-white border border-blue-200 rounded-[4px] text-[11px] font-semibold text-blue-700">
                              {kpi}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom AI Disclaimer */}
              <div className="flex items-center justify-center pt-2 pb-2">
                <p className="flex items-center gap-1.5 text-xs text-[#777c86] text-center">
                  <Info size={14} className="shrink-0" />
                  {'AI evaluations may contain inaccuracies; always review the results.'}
                </p>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Saved Teardowns & History View (Inside Dedicated Tab) */
        <div className="bg-white rounded-2xl border border-[#efefef] shadow-2xs p-6 flex-1 flex flex-col">
          {loadingHistory ? (
            <div className="flex-1 flex flex-col items-center justify-center py-16 text-center text-xs text-[#777c86] gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span>{'Loading saved briefs...'}</span>
            </div>
          ) : savedRecords.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12">
              <NoDataState
                icon="/icons/person-holding-star-up.svg"
                title="No saved company yet"
                actionText="Analyze Now"
                onAction={() => setActiveTab('explorer')}
              />
            </div>
          ) : (() => {
            const filteredSavedRecords = savedRecords.filter(r =>
              r.companyName.toLowerCase().includes(historySearch.toLowerCase())
            );
            if (filteredSavedRecords.length === 0) {
              return (
                <div className="flex-1 flex flex-col items-center justify-center min-h-[360px]">
                  <NoDataState
                    icon="/icons/person-holding-star-up.svg"
                    alt="No saved companies match your search"
                    title="No saved companies match your search"
                    actionText="Clear Search"
                    onAction={() => setHistorySearch('')}
                  />
                </div>
              );
            }
            return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
              {filteredSavedRecords.map((record) => (
                  <div
                    key={record.id}
                    onClick={() => {
                      setCurrentTeardown(record.teardown);
                      setActiveTab('explorer');
                    }}
                    className="bg-[#faf9f7] hover:bg-white border border-[#efefef] hover:border-blue-300 rounded-xl p-4 flex flex-col justify-between transition-[background-color,border-color,box-shadow] duration-150 cursor-pointer shadow-2xs group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CompanyLogo
                            src={record.teardown.logoUrl}
                            alt={record.companyName}
                            companyName={record.companyName}
                            fallbackMode="initial"
                            wrapperClassName="w-7 h-7 rounded-lg border border-[#efefef] bg-white p-0.5 shrink-0 overflow-hidden"
                            imgClassName="w-full h-full object-contain"
                            fallbackClassName="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-[#121722] group-hover:text-blue-600 transition-colors">
                              {record.companyName}
                            </h4>
                            <span className="text-[11px] text-[#777c86]">
                              {record.teardown.industry}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => handleDeleteRecord(record.id, e)}
                          className="p-1.5 text-amber-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                          title="Remove from Saved"
                        >
                          <Star size={15} className="fill-[#f59e0b] text-[#f59e0b]" />
                        </button>
                      </div>

                      <p className="text-xs text-[#525866] line-clamp-2 mt-2 leading-relaxed">
                        {record.teardown.tagline}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#efefef] mt-3 flex items-center justify-between text-[11px] text-[#777c86]">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded-[4px] bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                          {record.teardown.aiSpectrum.tier}
                        </span>
                        <span>HC: {record.teardown.headcount.currentHeadcount}</span>
                      </div>

                      <div className="flex items-center gap-1 font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                        <span>{'View'}</span>
                        <ChevronRight size={12} />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
