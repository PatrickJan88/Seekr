import React, { useState, useMemo } from 'react';
import { JobApplication, JobStatus, getWorkTypeBadgeStyle, getStatusLabel, toCanonicalStatus, isStatusMatching } from '../types';
import { Calendar, Building, LayoutDashboard, List, MapPin, X, Info, Link2, ExternalLink, Sparkles, Building2 } from 'lucide-react';
import { ListView } from './ListView';
import { matchLocation } from './ApplicationMap';
import { Dropdown } from './ui/Dropdown';
import { SlidingTabs } from './ui/sliding-tabs';
import { CollapsibleTabsHeader } from './ui/collapsible-tabs-header';

const STATUSES: JobStatus[] = ['Wishlist', 'Applied', 'Screening', 'Technical', 'Final', 'Offer', 'Rejected', 'Ghosted'];

interface KanbanProps {
  trackingSystem?: 'industry' | 'academic';
  applications: JobApplication[];
  onEdit: (app: JobApplication) => void;
  onStatusChange: (appId: string, status: JobStatus) => void;
  onDelete: (appId: string) => void;
  locationFilter?: string | null;
  onLocationSelect?: (country: string | null) => void;
  initialLayoutMode?: 'kanban' | 'list';
  statusFilter?: JobStatus | null;
  onStatusFilterChange?: (status: JobStatus | null) => void;
  overviewFilter?: { label: string; applicationIds: string[] } | null;
  onClearOverviewFilter?: () => void;
  focusedApplicationId?: string | null;
  onClearFocusedApplication?: () => void;
  requestedTab?: { tab: 'active' | 'inactive' | 'wishlist'; seq: number } | null;
  onTabChange?: (tab: 'active' | 'inactive' | 'wishlist') => void;
}

export function Kanban({ 
  applications, 
  onEdit, 
  onStatusChange, 
  onDelete, 
  locationFilter = null, 
  onLocationSelect, 
  trackingSystem = 'industry',
  initialLayoutMode = 'kanban',
  statusFilter = null,
  onStatusFilterChange,
  overviewFilter = null,
  onClearOverviewFilter,
  focusedApplicationId = null,
  onClearFocusedApplication,
  requestedTab = null,
  onTabChange,
}: KanbanProps) {
  const WISHLIST_STATUSES: JobStatus[] = ['Wishlist'];
  const ACTIVE_STATUSES: JobStatus[] = ['Applied', 'Screening', 'Technical', 'Final', 'Offer'];
  const INACTIVE_STATUSES: JobStatus[] = ['Rejected', 'Ghosted'];

  const getInitialTab = (): 'wishlist' | 'active' | 'inactive' => {
    if (requestedTab) return requestedTab.tab;
    if (focusedApplicationId) return 'inactive';
    if (statusFilter) {
      if (WISHLIST_STATUSES.includes(statusFilter)) return 'wishlist';
      if (INACTIVE_STATUSES.includes(statusFilter)) return 'inactive';
      return 'active';
    }
    return 'active';
  };

  const [activeTab, setActiveTab] = useState<'wishlist' | 'active' | 'inactive'>(getInitialTab);
  const [layoutMode, setLayoutMode] = useState<'kanban' | 'list'>(initialLayoutMode || (statusFilter ? 'list' : 'kanban'));
  const [currentStatusFilter, setCurrentStatusFilter] = useState<JobStatus | null>(statusFilter);
  const [internalFocusedId, setInternalFocusedId] = useState<string | null>(focusedApplicationId);
  const columnScrollRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const [columnScrollState, setColumnScrollState] = useState<Record<string, { top: boolean; bottom: boolean }>>({});

  const updateColumnScrollState = React.useCallback((status: string, el: HTMLDivElement | null) => {
    const top = el ? el.scrollTop > 2 : false;
    const bottom = el ? el.scrollHeight - el.scrollTop - el.clientHeight > 2 : false;
    setColumnScrollState((prev) => {
      const current = prev[status];
      if (current && current.top === top && current.bottom === bottom) {
        return prev;
      }
      return { ...prev, [status]: { top, bottom } };
    });
  }, []);

  React.useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab.tab);
      setCurrentStatusFilter(null);
      onStatusFilterChange?.(null);
      onTabChange?.(requestedTab.tab);
    }
  }, [requestedTab?.seq]);

  React.useEffect(() => {
    if (initialLayoutMode) {
      setLayoutMode(initialLayoutMode);
    }
  }, [initialLayoutMode]);

  React.useEffect(() => {
    setInternalFocusedId(focusedApplicationId || null);
    if (focusedApplicationId) {
      setActiveTab('inactive');
      setCurrentStatusFilter(null);
      onStatusFilterChange?.(null);
    }
  }, [focusedApplicationId]);

  React.useEffect(() => {
    setCurrentStatusFilter(statusFilter);
    if (statusFilter) {
      if (initialLayoutMode) {
        setLayoutMode(initialLayoutMode);
      }
      if (WISHLIST_STATUSES.includes(statusFilter)) {
        setActiveTab('wishlist');
      } else if (INACTIVE_STATUSES.includes(statusFilter)) {
        setActiveTab('inactive');
      } else {
        setActiveTab('active');
      }
    }
  }, [statusFilter, initialLayoutMode]);

  React.useEffect(() => {
    if (internalFocusedId) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`app-card-${internalFocusedId}`) || document.getElementById(`app-row-${internalFocusedId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [internalFocusedId, layoutMode, activeTab]);

  const handleTabChange = (tab: 'wishlist' | 'active' | 'inactive') => {
    setActiveTab(tab);
    onTabChange?.(tab);
    if (currentStatusFilter) {
      const allowedInTab = tab === 'wishlist' ? WISHLIST_STATUSES : tab === 'active' ? ACTIVE_STATUSES : INACTIVE_STATUSES;
      if (!allowedInTab.includes(currentStatusFilter)) {
        setCurrentStatusFilter(null);
        onStatusFilterChange?.(null);
      }
    }
  };

  const [timeFilter, setTimeFilter] = useState<'all' | 'today' | 'weekly' | 'monthly' | 'yearly' | 'custom'>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const uniqueCountries = useMemo(() => {
    const countries = new Set<string>();
    applications.forEach(app => {
      const match = matchLocation(app.location, `${app.company || ''} ${app.notes || ''}`);
      if (match) countries.add(match.country);
    });
    return Array.from(countries).sort();
  }, [applications]);

  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      // 1. Time Filter
      let passTime = true;
      if (timeFilter !== 'all') {
        if (!app.appliedDate) {
          passTime = false;
        } else {
          const appliedTime = new Date(app.appliedDate).getTime();
          const now = new Date();
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
          
          if (timeFilter === 'today') passTime = appliedTime >= today;
          else if (timeFilter === 'weekly') passTime = appliedTime >= new Date(today - 7 * 24 * 60 * 60 * 1000).getTime();
          else if (timeFilter === 'monthly') passTime = appliedTime >= new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()).getTime();
          else if (timeFilter === 'yearly') passTime = appliedTime >= new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()).getTime();
          else if (timeFilter === 'custom') {
            const start = customStartDate ? new Date(customStartDate).getTime() : 0;
            const end = customEndDate ? new Date(customEndDate).getTime() + 24 * 60 * 60 * 1000 - 1 : Infinity;
            passTime = appliedTime >= start && appliedTime <= end;
          }
        }
      }
      
      // 2. Location Filter
      let passLocation = true;
      if (locationFilter) {
        const match = matchLocation(app.location, `${app.company || ''} ${app.notes || ''}`);
        if (!match || match.country !== locationFilter) {
          passLocation = false;
        }
      }
      
      // 3. Overview Industry / Role Filter
      let passOverviewFilter = true;
      if (overviewFilter && overviewFilter.applicationIds.length > 0) {
        passOverviewFilter = overviewFilter.applicationIds.includes(app.id);
      }

      return passTime && passLocation && passOverviewFilter;
    });
  }, [applications, timeFilter, customStartDate, customEndDate, locationFilter, overviewFilter]);

  const prevLocationFilter = React.useRef<string | null | undefined>(undefined);

  React.useEffect(() => {
    if (locationFilter && locationFilter !== prevLocationFilter.current) {
      setLayoutMode('list');
      
      const activeCount = filteredApplications.filter(app => ACTIVE_STATUSES.includes(app.status)).length;
      const inactiveCount = filteredApplications.filter(app => INACTIVE_STATUSES.includes(app.status)).length;
      const wishlistCount = filteredApplications.filter(app => WISHLIST_STATUSES.includes(app.status)).length;
      
      if (activeCount === 0 && inactiveCount === 0 && wishlistCount > 0) {
        setActiveTab('wishlist');
      } else if (activeCount === 0 && inactiveCount > 0) {
        setActiveTab('inactive');
      } else if (activeCount > 0) {
        setActiveTab('active');
      }
    }
    prevLocationFilter.current = locationFilter;
  }, [locationFilter, filteredApplications]);

  const grouped = filteredApplications.reduce((acc, app) => {
    const canon = toCanonicalStatus(app.status);
    if (!acc[canon]) acc[canon] = [];
    acc[canon].push(app);
    return acc;
  }, {} as Record<JobStatus, JobApplication[]>);
  
  const displayStatuses = activeTab === 'wishlist' ? WISHLIST_STATUSES : activeTab === 'active' ? ACTIVE_STATUSES : INACTIVE_STATUSES;

  React.useEffect(() => {
    if (layoutMode !== 'kanban') return;
    const syncAll = () => {
      displayStatuses.forEach((status) => {
        updateColumnScrollState(status, columnScrollRefs.current[status] || null);
      });
    };
    const rafId = window.requestAnimationFrame(syncAll);
    window.addEventListener('resize', syncAll);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncAll);
    };
  }, [layoutMode, activeTab, filteredApplications, updateColumnScrollState]);

  return (
    <div className="relative w-full flex-1 flex flex-col min-h-0">
      <div className="bg-white p-2.5 sm:p-3.5 rounded-xl border border-[#efefef] shadow-2xs w-full flex-1 min-h-0 flex flex-col relative overflow-hidden">
      <CollapsibleTabsHeader className="pb-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <SlidingTabs<'active' | 'inactive' | 'wishlist'>
            value={activeTab}
            onChange={(tab) => handleTabChange(tab)}
            tabClassName="px-4"
            items={[
              { id: 'active', label: 'In Progress' },
              { id: 'inactive', label: 'Closed' },
              { id: 'wishlist', label: 'Wishlist' },
            ]}
          />

          {currentStatusFilter && !internalFocusedId && currentStatusFilter !== 'Ghosted' && (
            <div className="flex items-center gap-1.5 h-[38px] px-3.5 bg-[#e8f1ff] text-[#0068f9] rounded-lg text-[13px] font-semibold border border-[#0068f9]/20 shadow-2xs animate-in fade-in duration-150">
              <span className="whitespace-nowrap">Status: {getStatusLabel(currentStatusFilter, trackingSystem)}</span>
              <button 
                onClick={() => {
                  setCurrentStatusFilter(null);
                  onStatusFilterChange?.(null);
                }}
                className="hover:text-blue-900 cursor-pointer p-0.5 rounded-[4px] hover:bg-blue-200/50 transition-colors shrink-0"
                title="Clear status filter"
              >
                <X size={13} />
              </button>
            </div>
          )}

          {overviewFilter && (
            <div className="flex items-center gap-1.5 h-[38px] px-3.5 bg-[#e8f1ff] text-[#0068f9] rounded-lg text-[13px] font-semibold border border-[#0068f9]/20 shadow-2xs animate-in fade-in duration-150">
              <span className="whitespace-nowrap">{overviewFilter.label}</span>
              <button
                onClick={() => onClearOverviewFilter?.()}
                className="hover:text-blue-900 cursor-pointer p-0.5 rounded-[4px] hover:bg-blue-200/50 transition-colors shrink-0"
                title="Clear industry/role filter"
              >
                <X size={13} />
              </button>
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto max-w-full">
          {uniqueCountries.length > 0 && (
            <Dropdown
              icon={<MapPin size={14} />}
              value={locationFilter || ''}
              onChange={(val) => onLocationSelect?.(val || null)}
              isActive={!!locationFilter}
              activeClassName="bg-[#e8f1ff] text-[#0068f9] border border-[#0068f9]/30"
              onClear={() => onLocationSelect?.(null)}
              searchable={true}
              searchPlaceholder="Filter countries..."
              options={[
                { value: '', label: 'Location' },
                ...uniqueCountries.map(c => ({ value: c, label: c }))
              ]}
            />
          )}

          <Dropdown
            icon={<Calendar size={14} />}
            labelPrefix="Time:"
            value={timeFilter}
            onChange={(val) => setTimeFilter(val as any)}
            options={[
              { value: 'all', label: 'All' },
              { value: 'today', label: 'Today' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
              { value: 'custom', label: 'Custom' }
            ]}
          />
          
          {timeFilter === 'custom' && (
            <div className="flex items-center gap-2 bg-white border border-[#efefef] rounded-lg px-3 shadow-2xs h-[38px] max-w-full overflow-x-auto">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="text-[13px] font-medium bg-transparent border-none focus:outline-none text-[#121722]"
              />
              <span className="text-[#777c86] text-[13px]">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="text-[13px] font-medium bg-transparent border-none focus:outline-none text-[#121722]"
              />
            </div>
          )}

          <SlidingTabs<'kanban' | 'list'>
            value={layoutMode}
            onChange={(mode) => {
              setLayoutMode(mode);
              if (mode === 'kanban') {
                setCurrentStatusFilter(null);
                onStatusFilterChange?.(null);
              }
            }}
            tabClassName="px-2.5"
            items={[
              { id: 'kanban', label: <LayoutDashboard size={14} />, title: 'Kanban View', ariaLabel: 'Kanban View', iconOnly: true },
              { id: 'list', label: <List size={14} />, title: 'List View', ariaLabel: 'List View', iconOnly: true },
            ]}
          />
        </div>
      </div>
      </CollapsibleTabsHeader>
      {layoutMode === 'kanban' ? (
      <div className="flex gap-2.5 overflow-x-auto pb-2 flex-1 min-h-0 snap-x">
        {displayStatuses.map(status => (
        <div key={status} className={`flex-shrink-0 w-[280px] lg:w-[calc(20%-8px)] xl:w-[calc(20%-8px)] lg:min-w-[150px] flex flex-col border rounded-xl p-3 shadow-2xs snap-start ${status === 'Offer' ? 'bg-[#faf9f7] border-[#0068f9]/30' : 'bg-white border-[#efefef]'}`}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
          onDrop={(e) => {
            e.preventDefault();
            const appId = e.dataTransfer.getData('text/plain');
            if (appId) onStatusChange(appId, status);
          }}
        >
          <div className="flex items-center justify-between mb-3 relative z-30 shrink-0">
            <h3 className="text-sm font-bold text-[#121722] flex items-center gap-1.5">
              {getStatusLabel(status, trackingSystem)}
              {status === 'Ghosted' && (
                <div className="group relative flex items-center">
                  <Info size={14} className="text-[#777c86] cursor-pointer hover:text-[#121722] transition-colors" />
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 p-2.5 bg-[#121722] text-white text-xs font-medium leading-relaxed rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-[100] text-center shadow-xl">
                    Applications without manual updates for 30 days are automatically marked as No reply.
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-[5px] border-transparent border-b-[#121722]"></div>
                  </div>
                </div>
              )}
            </h3>
            <span className="bg-[#faf9f7] text-[#121722] text-xs px-2 py-0.5 font-semibold rounded-[4px] border border-[#efefef] tabular-nums">
              {(grouped[status] || []).length}
            </span>
          </div>
          <div className="relative flex-1 min-h-0 flex flex-col">
            <div
              ref={(el) => {
                columnScrollRefs.current[status] = el;
              }}
              onScroll={(e) => updateColumnScrollState(status, e.currentTarget)}
              className="flex-1 overflow-y-auto flex flex-col gap-3 pt-1 pb-6 pr-1 scrollbar-thin min-w-0"
            >
            {(grouped[status] || []).map(app => {
              const isFocused = internalFocusedId === app.id;
              return (
              <div 
                key={app.id} 
                id={`app-card-${app.id}`}
                onClick={() => {
                  if (isFocused) {
                    setInternalFocusedId(null);
                    onClearFocusedApplication?.();
                  }
                  onEdit(app);
                }}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', app.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                className={`p-4 rounded-lg transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer group shadow-2xs cursor-grab active:cursor-grabbing w-full min-w-0 shrink-0 overflow-hidden ${
                  isFocused
                    ? 'border-2 border-[#0068f9] bg-white'
                    : 'border border-[#efefef] bg-[#faf9f7] hover:bg-white hover:border-[#0068f9]/40'
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-2 min-w-0">
                  <h4 className="font-bold text-sm text-[#121722] truncate min-w-0 flex-1">{app.position}</h4>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#777c86] mb-3 flex-wrap min-w-0 max-w-full">
                  <span className="truncate max-w-full" title={app.company}>{app.company}</span>
                  {app.location && (
                    <span className="text-[11px] text-[#777c86] font-medium truncate max-w-full">
                      • {app.location}
                    </span>
                  )}
                  {app.workType && (
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-[4px] border whitespace-nowrap max-w-full truncate ${getWorkTypeBadgeStyle(app.workType)}`}>
                      {app.workType}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap mt-2 min-w-0 w-full">
                  {app.nextInterviewDate && (
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#0068f9] bg-[#faf9f7] border border-[#efefef] max-w-full min-w-0 px-2 py-0.5 rounded-[4px]">
                      <Calendar size={12} className="shrink-0" />
                      <span className="truncate">{new Date(app.nextInterviewDate).toLocaleDateString()}</span>
                    </div>
                  )}

                  {(() => {
                    const allLinks = (app.links && app.links.length > 0)
                      ? app.links.filter(l => l && (l.url?.trim() || l.title?.trim()))
                      : (app.linkUrl ? [{ title: 'Link', url: app.linkUrl }] : []);

                    if (allLinks.length === 0) return null;

                    return (
                      <div className="flex items-center gap-1.5 flex-wrap w-full min-w-0" onClick={e => e.stopPropagation()}>
                        {allLinks.slice(0, 2).map((lnk, i) => {
                          const normalized = lnk.url?.startsWith('http://') || lnk.url?.startsWith('https://')
                            ? lnk.url
                            : `https://${lnk.url || ''}`;
                          return (
                            <a
                              key={i}
                              href={normalized}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`${lnk.title || 'Link'}: ${lnk.url}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-[#0068f9] hover:text-[#024bb1] bg-white hover:bg-[#eef5ff] border border-[#0068f9]/20 rounded-[4px] transition-colors shadow-2xs max-w-full min-w-0 overflow-hidden"
                            >
                              <Link2 size={10} className="shrink-0" />
                              <span className="truncate min-w-0">{lnk.title || 'Link'}</span>
                              <ExternalLink size={9} className="shrink-0 opacity-70" />
                            </a>
                          );
                        })}
                        {allLinks.length > 2 && (
                          <span className="text-[10px] font-medium text-[#777c86] bg-white px-1.5 py-0.5 rounded-[4px] border border-[#efefef] shrink-0">
                            +{allLinks.length - 2}
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
            })}
            </div>

            {(grouped[status] || []).length > 0 && (
              <>
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-10 sm:h-12 z-20 transition-opacity duration-200 ease-out ${
                    columnScrollState[status]?.top ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <div className="absolute inset-0 seekr-progressive-blur-top-1" />
                  <div className="absolute inset-0 seekr-progressive-blur-top-2" />
                  <div className="absolute inset-0 seekr-progressive-blur-top-3" />
                  <div
                    className={`absolute inset-0 ${
                      status === 'Offer'
                        ? 'bg-gradient-to-t from-[#faf9f7]/0 via-[#faf9f7]/70 via-55% to-[#faf9f7]/95'
                        : 'bg-gradient-to-t from-white/0 via-white/70 via-55% to-white/95'
                    }`}
                  />
                </div>

                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-12 sm:h-14 z-20 transition-opacity duration-200 ease-out ${
                    columnScrollState[status]?.bottom ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <div className="absolute inset-0 seekr-progressive-blur-1" />
                  <div className="absolute inset-0 seekr-progressive-blur-2" />
                  <div className="absolute inset-0 seekr-progressive-blur-3" />
                  <div
                    className={`absolute inset-0 ${
                      status === 'Offer'
                        ? 'bg-gradient-to-b from-[#faf9f7]/0 via-[#faf9f7]/70 via-55% to-[#faf9f7]/95'
                        : 'bg-gradient-to-b from-white/0 via-white/70 via-55% to-white/95'
                    }`}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      ))}
          </div>
      ) : (
        <ListView 
          applications={
            overviewFilter
              ? filteredApplications
              : filteredApplications.filter(app => (currentStatusFilter ? isStatusMatching(app.status, currentStatusFilter) : displayStatuses.some(s => isStatusMatching(app.status, s))))
          } 
          onEdit={(app) => {
            if (internalFocusedId === app.id) {
              setInternalFocusedId(null);
              onClearFocusedApplication?.();
            }
            onEdit(app);
          }} 
          onStatusChange={onStatusChange} 
          onDelete={onDelete} 
          trackingSystem={trackingSystem}
          focusedApplicationId={internalFocusedId}
          onClearFocusedApplication={() => {
            setInternalFocusedId(null);
            onClearFocusedApplication?.();
          }} 
        />
      )}
      </div>
    </div>
  );
}
