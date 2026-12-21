import React, { useState, useMemo, useRef, useEffect } from 'react';
import { JobApplication, JobStatus, getWorkTypeBadgeStyle, ApplicationLink, getStatusLabel } from '../types';
import { Calendar, Building, MoreVertical, Eye, ChevronDown, ArrowUpDown, ArrowUp, ArrowDown, Link2, ExternalLink } from 'lucide-react';
import { NoDataState } from './NoDataState';
import { computeDropdownAlign, DropdownAlign } from '../lib/utils';

const STATUSES: JobStatus[] = ['Wishlist', 'Applied', 'Screening', 'Technical', 'Final', 'Offer', 'Rejected', 'Ghosted'];

const getMaxStatusColWidth = (trackingSystem: 'industry' | 'academic' = 'industry') => {
  const maxChars = STATUSES.reduce(
    (max, s) => Math.max(max, getStatusLabel(s, trackingSystem).length),
    0
  );
  // Cell padding (pl-4 + pr-2 = 24px) + button px-3 (24px) + chevron/gap (~24px) + bold 12px char width (~7.8px)
  return Math.max(152, Math.ceil(maxChars * 7.8 + 72));
};

interface ListViewProps {
  applications: JobApplication[];
  onEdit: (app: JobApplication) => void;
  onStatusChange: (appId: string, status: JobStatus) => void;
  onDelete: (appId: string) => void;
  trackingSystem?: 'industry' | 'academic';
  isDemo?: boolean;
  focusedApplicationId?: string | null;
  onClearFocusedApplication?: () => void;
}

const STATUS_COLORS: Record<JobStatus, string> = {
  Wishlist: 'bg-amber-100 text-amber-800',
  Applied: 'bg-[#e8f1ff] text-[#0068f9]',
  Screening: 'bg-[#e8f1ff] text-[#0068f9]',
  Technical: 'bg-[#e8f1ff] text-[#0068f9]',
  Final: 'bg-[#e8f1ff] text-[#0068f9]',
  Offer: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  Ghosted: 'bg-gray-100 text-gray-700',
};

function StatusDropdown({ status, onChange, trackingSystem = 'industry', onOpenChange }: { status: JobStatus; onChange: (s: JobStatus) => void; trackingSystem?: 'industry' | 'academic'; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<DropdownAlign>('start');
  const ref = useRef<HTMLDivElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    onOpenChangeRef.current?.(open);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleClickOutside, true);
    return () => document.removeEventListener("pointerdown", handleClickOutside, true);
  }, [open]);

  const dropdownMinWidth = trackingSystem === 'academic' ? 216 : 180;

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (!open) {
            setMenuAlign(computeDropdownAlign(ref.current, dropdownMinWidth, { checkScrollParent: true }));
          }
          setOpen(!open);
        }}
        className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-[border-color,box-shadow] duration-150 active:scale-[0.97] border cursor-pointer ${
          open ? 'border-[#0068f9] ring-1 ring-[#0068f9]' : 'border-transparent hover:border-slate-300'
        } ${STATUS_COLORS[status]}`}
      >
        {getStatusLabel(status, trackingSystem)}
        <ChevronDown size={12} className={`ml-1 opacity-70 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      
      {open && (
        <div className={`absolute top-full ${menuAlign === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'} mt-1.5 min-w-[180px] w-max bg-white border border-[#efefef] rounded-2xl shadow-xl z-50 p-1.5 space-y-0.5 animate-in fade-in-50 zoom-in-95 duration-150`}>
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={(e) => { e.stopPropagation(); onChange(s); setOpen(false); }}
              className={`w-full text-left px-3 py-1.5 rounded-[10px] text-[13px] transition-colors hover:bg-[#faf9f7] flex items-center justify-between cursor-pointer whitespace-nowrap ${s === status ? 'font-bold' : ''}`}
            >
              <span className={`px-2 py-0.5 rounded-[4px] text-[11px] font-bold whitespace-nowrap ${STATUS_COLORS[s]}`}>
                {getStatusLabel(s, trackingSystem)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TruncatedNotes({ text }: { text: string }) {
  const [showFull, setShowFull] = useState(false);
  
  if (!text) return <span className="text-slate-400 italic">-</span>;

  return (
    <>
      <div 
        className="text-slate-600 cursor-pointer hover:text-slate-900 group relative inline-flex items-center w-full"
        onClick={(e) => { e.stopPropagation(); setShowFull(true); }}
      >
        <span className="truncate text-sm pr-6 block w-full">{text}</span>
        <span className="absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 bg-white shadow-sm px-1.5 py-1 rounded-md text-xs flex items-center border border-slate-200">
          <Eye size={14} />
        </span>
      </div>

      {showFull && (
        <div className="fixed top-0 bottom-0 right-0 left-0 md:left-[var(--sidebar-offset,0px)] bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-150" onClick={(e) => { e.stopPropagation(); setShowFull(false); }}>
          <div className="bg-white rounded-2xl border border-[#efefef] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <h3 className="font-bold text-lg">Application Notes</h3>
              <button onClick={() => setShowFull(false)} className="inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:pointer-events-none disabled:opacity-50 hover:bg-slate-100 hover:text-slate-900 h-9 w-9 p-0 text-slate-500">✕</button>
            </div>
            <div className="p-6 overflow-y-auto whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">
              {text}
            </div>
          </div>
        </div>
      )}
    </>
  );
}


function normalizeUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function ApplicationLinksViewer({ app }: { app: JobApplication }) {
  const [open, setOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<DropdownAlign>('start');
  const ref = useRef<HTMLDivElement>(null);

  const links: ApplicationLink[] = useMemo(() => {
    if (app.links && Array.isArray(app.links) && app.links.length > 0) {
      return app.links.filter(l => l && (l.url?.trim() || l.title?.trim()));
    }
    if (app.linkUrl && app.linkUrl.trim()) {
      return [{ title: 'Reference Link', url: app.linkUrl }];
    }
    return [];
  }, [app.links, app.linkUrl]);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleClickOutside, true);
    return () => document.removeEventListener("pointerdown", handleClickOutside, true);
  }, [open]);

  if (links.length === 0) return null;

  if (links.length === 1) {
    const link = links[0];
    const url = normalizeUrl(link.url);
    if (!url) return null;

    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        title={`${link.title || 'Reference Link'}: ${url}`}
        className="inline-flex items-center gap-1 px-2 py-0.5 mt-1 text-[11px] font-medium text-[#0068f9] hover:text-[#024bb1] bg-[#eef5ff] hover:bg-[#dbeafe] border border-[#0068f9]/20 rounded-[4px] transition-colors max-w-full truncate"
      >
        <Link2 size={11} className="shrink-0" />
        <span className="truncate">{link.title || 'Link'}</span>
        <ExternalLink size={10} className="shrink-0 opacity-70" />
      </a>
    );
  }

  return (
    <div className="relative inline-block mt-1" ref={ref} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => {
          if (!open) {
            setMenuAlign(computeDropdownAlign(ref.current, 224, { checkScrollParent: true }));
          }
          setOpen(!open);
        }}
        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#0068f9] hover:text-[#024bb1] bg-[#eef5ff] hover:bg-[#dbeafe] border border-[#0068f9]/20 rounded-[4px] transition-colors cursor-pointer"
        title="View all saved links"
      >
        <Link2 size={11} className="shrink-0" />
        <span className="tabular-nums">{links.length === 1 ? '1 Link' : `${links.length} Links`}</span>
        <ChevronDown size={10} className="shrink-0 opacity-70" />
      </button>

      {open && (
        <div className={`absolute top-full ${menuAlign === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'} mt-1 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl z-30 p-1.5 space-y-0.5 overflow-hidden`}>
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
            Saved Hyperlinks
          </div>
          {links.map((link, idx) => {
            const url = normalizeUrl(link.url);
            return (
              <a
                key={idx}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center px-3 py-2 rounded-[10px] text-[13px] text-slate-700 hover:bg-[#eef5ff] hover:text-[#0068f9] transition-colors"
              >
                <span className="font-medium truncate">{link.title || `Link ${idx + 1}`}</span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ActionDropdown({ onEdit, onDelete, onOpenChange }: { onEdit: () => void; onDelete: () => void; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<DropdownAlign>('end');
  const ref = useRef<HTMLDivElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    onOpenChangeRef.current?.(open);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleClickOutside, true);
    return () => document.removeEventListener("pointerdown", handleClickOutside, true);
  }, [open]);

  return (
    <div className="relative inline-block" ref={ref} onClick={e => e.stopPropagation()}>
      <button
        onClick={() => {
          if (!open) {
            setMenuAlign(computeDropdownAlign(ref.current, 92, { checkScrollParent: true }));
          }
          setOpen(!open);
        }}
        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
      >
        <MoreVertical size={16} />
      </button>
      
      {open && (
        <div className={`absolute ${menuAlign === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'} top-full mt-1.5 w-max bg-white border border-[#efefef] rounded-2xl shadow-xl z-50 p-1.5 space-y-0.5 overflow-hidden animate-in fade-in-50 zoom-in-95 duration-150`}>
          <button
            onClick={(e) => { e.stopPropagation(); setOpen(false); onEdit(); }}
            className="w-full flex items-center px-3 py-1.5 rounded-[10px] text-[13px] font-medium text-[#121722] hover:bg-[#faf9f7] transition-colors cursor-pointer text-left whitespace-nowrap"
          >
            Edit
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setOpen(false); onDelete(); }}
            className="w-full flex items-center px-3 py-1.5 rounded-[10px] text-[13px] font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left whitespace-nowrap"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

export function ListView({ applications, onEdit, onStatusChange, onDelete, trackingSystem = 'industry', focusedApplicationId, onClearFocusedApplication }: ListViewProps) {
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);

  const sortedApplications = useMemo(() => {
    let sortableItems = [...applications];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'status') {
           const statusOrder = ['Applied', 'Screening', 'Technical', 'Final', 'Offer', 'Rejected', 'Ghosted'];
           aValue = statusOrder.indexOf(a.status);
           bValue = statusOrder.indexOf(b.status);
        } else if (sortConfig.key === 'position' || sortConfig.key === 'company') {
           aValue = (aValue || '').toString().toLowerCase();
           bValue = (bValue || '').toString().toLowerCase();
        } else if (sortConfig.key === 'appliedDate') {
           aValue = aValue ? new Date(aValue).getTime() : 0;
           bValue = bValue ? new Date(bValue).getTime() : 0;
        }
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [applications, sortConfig]);

  const requestSort = (key: string) => {
    if (isDraggingRef.current) return;
    let direction = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (columnName: string) => {
    if (!sortConfig || sortConfig.key !== columnName) {
      return <ArrowUpDown size={12} className="ml-1 inline-block opacity-40 group-hover:opacity-100 transition-opacity" />;
    }
    return sortConfig.direction === 'asc' ? 
      <ArrowUp size={12} className="ml-1 inline-block text-[#0068f9]" /> : 
      <ArrowDown size={12} className="ml-1 inline-block text-[#0068f9]" />;
  };

  const minStatusColWidth = useMemo(() => getMaxStatusColWidth(trackingSystem), [trackingSystem]);
  const [colWidths, setColWidths] = useState<Record<string, number>>({
    position: 250,
    company: 200,
    appliedDate: 120,
    nextInterview: 140,
    notes: 250,
    status: getMaxStatusColWidth(trackingSystem),
    actions: 68
  });

  useEffect(() => {
    setColWidths((prev) => (prev.status === minStatusColWidth ? prev : { ...prev, status: minStatusColWidth }));
  }, [minStatusColWidth]);

  const [resizingCol, setResizingCol] = useState<string | null>(null);
  const [openMenuCell, setOpenMenuCell] = useState<{ id: string; col: 'status' | 'actions' } | null>(null);
  const [showPinnedShadow, setShowPinnedShadow] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef<number>(0);
  const startWidthRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);

  const updateScrollShadow = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 1;
    const atRightEdge = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    setShowPinnedShadow(hasOverflow && !atRightEdge);
  };

  useEffect(() => {
    updateScrollShadow();
    window.addEventListener('resize', updateScrollShadow);
    const el = scrollContainerRef.current;
    const observer = typeof ResizeObserver !== 'undefined' && el
      ? new ResizeObserver(() => updateScrollShadow())
      : null;
    if (observer && el) observer.observe(el);

    return () => {
      window.removeEventListener('resize', updateScrollShadow);
      observer?.disconnect();
    };
  }, [colWidths, applications.length]);

  const handleMouseDown = (e: React.MouseEvent, col: string) => {
    e.preventDefault();
    e.stopPropagation();
    setResizingCol(col);
    startXRef.current = e.pageX;
    startWidthRef.current = colWidths[col] || 150;
  };

  useEffect(() => {
    if (!resizingCol) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      isDraggingRef.current = true;
      const delta = e.pageX - startXRef.current;
      const minW = resizingCol === 'status' ? minStatusColWidth : 50;
      setColWidths(prev => ({
        ...prev,
        [resizingCol]: Math.max(minW, startWidthRef.current + delta)
      }));
    };
    
    const handleMouseUp = () => {
      setResizingCol(null);
      // use a short timeout to prevent click event triggering requestSort
      setTimeout(() => {
        isDraggingRef.current = false;
      }, 50);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingCol]);

  const totalTableWidth = Object.values(colWidths).reduce((a: number, b: number) => a + b, 0);

  return (
    <div className={`w-full bg-white border border-[#efefef] rounded-2xl shadow-2xs overflow-hidden flex-1 min-h-0 flex flex-col ${resizingCol ? 'select-none' : ''}`}>
      <div
        ref={scrollContainerRef}
        onScroll={updateScrollShadow}
        className="overflow-auto flex-1 min-h-0 scrollbar-thin outline-none focus:outline-none overscroll-contain"
      >
        <table
          className="w-full text-left border-separate border-spacing-0 outline-none focus:outline-none table-fixed"
          style={{ minWidth: applications.length > 0 ? totalTableWidth : '100%' }}
        >
          <thead>
            <tr className="outline-none focus:outline-none border-0">
              <th className="sticky top-0 z-20 bg-[#faf9f7] border-b border-[#efefef] px-6 py-3.5 text-xs font-semibold text-[#777c86] whitespace-nowrap cursor-pointer group hover:bg-[#f2f1ee] transition-colors select-none outline-none focus:outline-none ring-0 focus:ring-0"
                style={{ width: colWidths.position }} onClick={() => requestSort('position')} onMouseDown={(e) => { if ((e.target as HTMLElement).tagName !== 'DIV' || !(e.target as HTMLElement).className.includes('cursor-col-resize')) e.preventDefault(); }}
              >
                <div className="flex items-center">Position {getSortIcon('position')}</div>
                <div className="absolute right-0 top-0 h-full w-2 cursor-col-resize hover:bg-[#0068f9] transition-colors z-20 group-hover:bg-[#efefef]" onMouseDown={(e) => handleMouseDown(e, 'position')} />
              </th>
              <th className="sticky top-0 z-20 bg-[#faf9f7] border-b border-[#efefef] px-6 py-3.5 text-xs font-semibold text-[#777c86] whitespace-nowrap cursor-pointer group hover:bg-[#f2f1ee] transition-colors select-none outline-none focus:outline-none ring-0 focus:ring-0"
                style={{ width: colWidths.company }} onClick={() => requestSort('company')} onMouseDown={(e) => { if ((e.target as HTMLElement).tagName !== 'DIV' || !(e.target as HTMLElement).className.includes('cursor-col-resize')) e.preventDefault(); }}
              >
                <div className="flex items-center">{trackingSystem === 'academic' ? 'Institution' : 'Company'} {getSortIcon('company')}</div>
                <div className="absolute right-0 top-0 h-full w-2 cursor-col-resize hover:bg-[#0068f9] transition-colors z-20 group-hover:bg-[#efefef]" onMouseDown={(e) => handleMouseDown(e, 'company')} />
              </th>
              <th className="sticky top-0 z-20 bg-[#faf9f7] border-b border-[#efefef] px-6 py-3.5 text-xs font-semibold text-[#777c86] whitespace-nowrap cursor-pointer group hover:bg-[#f2f1ee] transition-colors select-none outline-none focus:outline-none ring-0 focus:ring-0"
                style={{ width: colWidths.appliedDate }} onClick={() => requestSort('appliedDate')} onMouseDown={(e) => { if ((e.target as HTMLElement).tagName !== 'DIV' || !(e.target as HTMLElement).className.includes('cursor-col-resize')) e.preventDefault(); }}
              >
                <div className="flex items-center">Applied Date {getSortIcon('appliedDate')}</div>
                <div className="absolute right-0 top-0 h-full w-2 cursor-col-resize hover:bg-[#0068f9] transition-colors z-20 group-hover:bg-[#efefef]" onMouseDown={(e) => handleMouseDown(e, 'appliedDate')} />
              </th>
              <th className="sticky top-0 z-20 bg-[#faf9f7] border-b border-[#efefef] px-6 py-3.5 text-xs font-semibold text-[#777c86] whitespace-nowrap" style={{ width: colWidths.nextInterview }}>
                Next Interview
                <div className="absolute right-0 top-0 h-full w-2 cursor-col-resize hover:bg-[#0068f9] transition-colors z-20 hover:bg-opacity-50" onMouseDown={(e) => handleMouseDown(e, 'nextInterview')} />
              </th>
              <th className="sticky top-0 z-20 bg-[#faf9f7] border-b border-[#efefef] px-6 py-3.5 text-xs font-semibold text-[#777c86]" style={{ width: colWidths.notes }}>
                Notes
                <div className="absolute right-0 top-0 h-full w-2 cursor-col-resize hover:bg-[#0068f9] transition-colors z-20 hover:bg-opacity-50" onMouseDown={(e) => handleMouseDown(e, 'notes')} />
              </th>
              <th
                className={`sticky top-0 z-30 bg-[#faf9f7] border-b border-[#efefef] pl-4 pr-2 py-3.5 text-xs font-semibold text-[#777c86] whitespace-nowrap cursor-pointer group hover:bg-[#f2f1ee] transition-colors select-none outline-none focus:outline-none ring-0 focus:ring-0 ${
                  showPinnedShadow
                    ? "before:content-[''] before:pointer-events-none before:absolute before:inset-y-0 before:-left-4 before:w-4 before:bg-gradient-to-r before:from-transparent before:to-[#121722]/[0.06]"
                    : ''
                }`}
                style={{ width: colWidths.status, right: colWidths.actions }}
                onClick={() => requestSort('status')}
                onMouseDown={(e) => { if ((e.target as HTMLElement).tagName !== 'DIV' || !(e.target as HTMLElement).className.includes('cursor-col-resize')) e.preventDefault(); }}
              >
                <div className="flex items-center">Status {getSortIcon('status')}</div>
                <div className="absolute right-0 top-0 h-full w-2 cursor-col-resize hover:bg-[#0068f9] transition-colors z-20 group-hover:bg-[#efefef]" onMouseDown={(e) => handleMouseDown(e, 'status')} />
              </th>
              <th
                className="sticky top-0 right-0 z-30 bg-[#faf9f7] border-b border-[#efefef] pl-1.5 pr-4 py-3.5 text-xs font-semibold text-[#777c86] whitespace-nowrap text-right"
                style={{ width: colWidths.actions }}
              >
                Actions
                <div className="absolute right-0 top-0 h-full w-2 cursor-col-resize hover:bg-[#0068f9] transition-colors z-20 hover:bg-opacity-50" onMouseDown={(e) => handleMouseDown(e, 'actions')} />
              </th>
            </tr>
          </thead>
          <tbody>
            {applications.length > 0 ? (
              sortedApplications.map((app) => {
                const isFocused = focusedApplicationId === app.id;
                const isStatusMenuOpen = openMenuCell?.id === app.id && openMenuCell?.col === 'status';
                const isActionsMenuOpen = openMenuCell?.id === app.id && openMenuCell?.col === 'actions';
                const pinnedBgClass = isFocused ? 'bg-[#eff6ff]' : 'bg-white group-hover:bg-[#faf9f7]';

                return (
                <tr 
                  key={app.id} 
                  id={`app-row-${app.id}`}
                  onClick={() => {
                    if (isFocused) {
                      onClearFocusedApplication?.();
                    }
                    onEdit(app);
                  }}
                  className={`transition-colors cursor-pointer group ${
                    isFocused 
                      ? 'bg-[#eff6ff] border-y-2 border-[#0068f9]' 
                      : 'hover:bg-[#faf9f7]'
                  }`}
                >
                  <td className="border-b border-[#efefef] px-6 py-4 max-w-0" style={{ width: colWidths.position }}>
                    <div className="font-bold text-sm text-[#121722] truncate block" title={app.position}>{app.position}</div>
                    {(app.location || app.workType) && (
                      <div className="flex items-center gap-1.5 text-xs text-[#777c86] mt-0.5 max-w-full">
                        {app.location && <span className="truncate">{app.location}</span>}
                        {app.workType && (
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-[4px] border whitespace-nowrap flex-shrink-0 ${getWorkTypeBadgeStyle(app.workType)}`}>
                            {app.workType}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="border-b border-[#efefef] px-6 py-4 max-w-0" style={{ width: colWidths.company }}>
                    <div className="text-sm text-[#777c86] truncate block" title={app.company}>{app.company}</div>
                    <ApplicationLinksViewer app={app} />
                  </td>
                  <td className="border-b border-[#efefef] px-6 py-4 max-w-0" style={{ width: colWidths.appliedDate }}>
                    <span className="text-sm text-[#777c86] truncate block">
                      {app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : '-'}
                    </span>
                  </td>
                  <td className="border-b border-[#efefef] px-6 py-4 max-w-0" style={{ width: colWidths.nextInterview }}>
                    {app.nextInterviewDate ? (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0068f9] bg-[#faf9f7] border border-[#efefef] px-2.5 py-1 rounded-[4px] whitespace-nowrap truncate max-w-full">
                        <Calendar size={12} className="flex-shrink-0" />
                        <span className="truncate">{new Date(app.nextInterviewDate).toLocaleDateString()}</span>
                      </div>
                    ) : (
                      <span className="text-[#777c86]">-</span>
                    )}
                  </td>
                  <td className="border-b border-[#efefef] px-6 py-4 max-w-0" style={{ width: colWidths.notes }}>
                    <TruncatedNotes text={app.notes || ''} />
                  </td>
                  <td
                    className={`sticky border-b border-[#efefef] pl-4 pr-2 py-4 transition-colors ${pinnedBgClass} ${
                      isStatusMenuOpen ? 'z-40' : 'z-10'
                    } ${
                      showPinnedShadow
                        ? "before:content-[''] before:pointer-events-none before:absolute before:inset-y-0 before:-left-4 before:w-4 before:bg-gradient-to-r before:from-transparent before:to-[#121722]/[0.06]"
                        : ''
                    }`}
                    style={{ width: colWidths.status, right: colWidths.actions }}
                  >
                    <StatusDropdown 
                      status={app.status} 
                      onChange={(newStatus) => onStatusChange(app.id, newStatus)} 
                      trackingSystem={trackingSystem}
                      onOpenChange={(isOpen) => {
                        setOpenMenuCell((prev) => {
                          if (isOpen) {
                            return prev?.id === app.id && prev?.col === 'status' ? prev : { id: app.id, col: 'status' };
                          }
                          return prev?.id === app.id && prev?.col === 'status' ? null : prev;
                        });
                      }}
                    />
                  </td>
                  <td
                    className={`sticky right-0 border-b border-[#efefef] pl-1.5 pr-4 py-4 text-right transition-colors ${pinnedBgClass} ${
                      isActionsMenuOpen ? 'z-40' : 'z-10'
                    }`}
                    style={{ width: colWidths.actions }}
                  >
                    <ActionDropdown
                      onEdit={() => onEdit(app)}
                      onDelete={() => onDelete(app.id)}
                      onOpenChange={(isOpen) => {
                        setOpenMenuCell((prev) => {
                          if (isOpen) {
                            return prev?.id === app.id && prev?.col === 'actions' ? prev : { id: app.id, col: 'actions' };
                          }
                          return prev?.id === app.id && prev?.col === 'actions' ? null : prev;
                        });
                      }}
                    />
                  </td>
                </tr>
              );
            })
            ) : (
              <tr>
                <td colSpan={7} className="p-0 border-0">
                  <div className="w-full h-[calc(100vh-340px)] min-h-[380px] flex items-center justify-center">
                    <NoDataState 
                      icon="/icons/person-searching-list.svg" 
                      title="No application yet" 
                    />
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
