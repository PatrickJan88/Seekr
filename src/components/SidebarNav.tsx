import React, { useState, useRef, useEffect } from 'react';
import { auth, logout } from '../lib/firebase';
import { Kbd } from './ui/kbd';
import { 
  Search, 
  LayoutDashboard, 
  FolderKanban, 
  Settings, 
  ChevronDown,
  ChevronRight,
  Activity,
  Globe,
  Sparkles,
  Building2,
  Plus,
  Download,
  Upload,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
  FileText,
  BookOpen,
  Layout
} from 'lucide-react';

export type NavItemData = {
  id: string;
  title: string;
  icon: React.ElementType;
  badge?: number | string;
  shortcut?: string;
  children?: NavItemData[];
  onClick?: () => void;
};

export type NavGroupData = {
  heading?: string;
  items: NavItemData[];
};

const NavItem: React.FC<{ 
  item: NavItemData; 
  activeId: string; 
  onSelect: (id: string) => void;
  level?: number;
}> = ({ 
  item, 
  activeId, 
  onSelect,
  level = 0
}) => {
  const isActive = activeId === item.id;
  const hasChildren = !!item.children;
  const isChildActive = item.children?.some(c => c.id === activeId);
  const [isOpen, setIsOpen] = useState(Boolean(isChildActive || isActive));

  useEffect(() => {
    if (isChildActive || activeId === item.id) {
      setIsOpen(true);
    }
  }, [isChildActive, activeId, item.id]);

  const handleClick = () => {
    if (item.onClick) {
      item.onClick();
      return;
    }
    if (hasChildren) {
      setIsOpen(prev => !prev);
    } else {
      onSelect(item.id);
    }
  };

  return (
    <div className="flex flex-col w-full">
      <div 
        className={`group flex items-center justify-between px-2.5 py-[7px] rounded-lg cursor-pointer transition-colors duration-150 select-none
          ${isActive 
            ? 'bg-[#f4f4f5] text-[#121722] font-semibold' 
            : 'text-[#525866] font-normal hover:bg-[#faf9f7] hover:text-[#121722]'
          }
        `}
        style={{ paddingLeft: `${level * 12 + 10}px` }}
        onClick={handleClick}
      >
        <div className="flex items-center gap-2.5">
          <item.icon 
            className={`w-4 h-4 transition-colors
              ${isActive ? 'text-[#121722]' : 'text-[#525866] group-hover:text-[#121722]'}
            `} 
            strokeWidth={isActive ? 2 : 1.5} 
          />
          <span className="text-[13px] tracking-wide truncate">
            {item.title}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {item.shortcut && (
            <Kbd size="xs" className="text-[#777c86] font-mono text-[10px] bg-white border border-[#efefef] shadow-2xs">
              {item.shortcut}
            </Kbd>
          )}
          {item.badge && (
            <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-medium rounded-full bg-[#e4e4e7] text-[#121722]">
              {item.badge}
            </span>
          )}
          {hasChildren && (
            <ChevronDown 
              size={14}
              className={`text-[#a5a5a5] transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#121722]' : ''}`} 
            />
          )}
        </div>
      </div>

      {hasChildren && (
        <div 
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
            isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden min-h-0 relative flex flex-col gap-0.5 mt-0.5">
            <div 
              className="absolute top-0 bottom-0 border-l border-[#efefef]"
              style={{ left: `${level * 12 + 17.5}px` }}
            />
            {item.children!.map(child => (
              <NavItem 
                key={child.id} 
                item={child} 
                activeId={activeId} 
                onSelect={onSelect} 
                level={level + 1} 
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SidebarNav({
  trackingSystem = 'industry',
  setTrackingSystem, 
  className = '',
  activeId,
  onSelect,
  isDemo,
  onImport,
  onExport,
  onNew,
  applicationCount,
  onOpenStudio
}: { 
  className?: string;
  activeId: string;
  onSelect: (id: string) => void;
  isDemo: boolean;
  onImport: () => void;
  onExport: () => void;
  onNew: () => void;
  applicationCount?: number;
  trackingSystem?: 'industry' | 'academic';
  setTrackingSystem?: (sys: 'industry' | 'academic') => void;
  onOpenStudio?: (studio: 'cover-letter' | 'interview-prep' | 'resume') => void;
}) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('pointerdown', handleClickOutside, true);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);
  
  const topGroups: NavGroupData[] = [
    {
      items: [
        { id: 'sankey', title: 'Overview', icon: LayoutDashboard },
        { id: 'global-market', title: 'Job Market', icon: Globe },
        { id: 'kanban', title: 'My Applications', icon: FolderKanban, badge: applicationCount ? applicationCount : undefined },
        { id: 'analytics', title: 'Analytics', icon: Activity },
        { id: 'cv-match', title: 'AI Evaluator', icon: Sparkles },
        { id: 'company-intel', title: 'Company 360', icon: Building2 },
      ]
    },
    {
      heading: 'WORKSPACE',
      items: [
        { id: 'new-app', title: 'New Application', icon: Plus, onClick: onNew, shortcut: 'N' },
        { 
          id: 'application-studio', 
          title: 'Application Studio', 
          icon: Layers,
          children: [
            { id: 'studio-cover-letter', title: 'Cover Letter Studio', icon: FileText },
            { id: 'studio-interview-prep', title: 'Interview Prep Studio', icon: BookOpen },
            { id: 'studio-resume', title: 'Resume Studio', icon: Layout },
          ]
        },
        { id: 'import', title: 'Import Applications', icon: Upload, onClick: onImport },
        { id: 'export', title: 'Export Applications', icon: Download, onClick: onExport },
      ]
    }
  ];

  const bottomItems: NavItemData[] = [
    { id: 'settings', title: 'Settings', icon: Settings },
    
  ];

  return (
    <div className={`flex flex-col w-[260px] h-full bg-white border-r border-[#efefef] p-4 font-sans ${className}`}>
      <div className="flex items-center gap-2 px-2.5 mb-6 mt-2">
        <img src="/assets/seekr%20logo%201.webp" alt="Seekr Logo" className="w-auto h-6 object-contain" />
      </div>

      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span className="px-2.5 mb-1 text-[11px] font-bold tracking-wider text-[#a5a5a5] uppercase">
            I AM
          </span>
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              id="sidebar-iam-dropdown-btn"
              onClick={() => setIsDropdownOpen(prev => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isDropdownOpen}
              className={`w-full h-[38px] flex items-center justify-between px-2.5 text-[#525866] font-normal hover:bg-[#faf9f7] hover:text-[#121722] rounded-lg cursor-pointer transition-[background-color,border-color,color] duration-150 border ${
                isDropdownOpen ? 'bg-[#faf9f7] text-[#121722] border-[#efefef]' : 'border-transparent'
              }`}
            >
              <span className="text-[13px] tracking-wide truncate">
                {trackingSystem === 'academic' ? 'Academic Seekr' : 'Industry Seekr'}
              </span>
              <ChevronDown 
                size={14} 
                className={`text-[#a5a5a5] transition-transform duration-150 ${isDropdownOpen ? 'rotate-180 text-[#121722]' : ''}`} 
              />
            </button>
            
            {isDropdownOpen && (
              <div 
                id="sidebar-iam-dropdown-menu"
                role="listbox"
                className="absolute top-full mt-1.5 left-0 right-0 origin-top bg-white border border-[#efefef] rounded-2xl shadow-xl z-50 overflow-hidden p-1.5 animate-in fade-in zoom-in-95 duration-150"
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={trackingSystem === 'industry'}
                  id="select-industry-seekr"
                  onClick={() => { 
                    setTrackingSystem?.('industry'); 
                    setIsDropdownOpen(false); 
                  }} 
                  className={`w-full flex items-center justify-between px-3 py-2 text-[13px] rounded-[10px] font-medium transition-colors cursor-pointer text-left ${
                    trackingSystem === 'industry'
                      ? 'text-[#121722] bg-[#faf9f7]'
                      : 'text-[#525866] hover:bg-[#faf9f7] hover:text-[#121722]'
                  }`}
                >
                  <span>Industry Seekr</span>
                  {trackingSystem === 'industry' && (
                    <span className="w-2 h-2 rounded-full bg-[#0068f9] shrink-0 ml-2" />
                  )}
                </button>
                <button
                  type="button"
                  role="option"
                  aria-selected={trackingSystem === 'academic'}
                  id="select-academic-seekr"
                  onClick={() => { 
                    setTrackingSystem?.('academic'); 
                    setIsDropdownOpen(false); 
                  }} 
                  className={`w-full flex items-center justify-between px-3 py-2 text-[13px] rounded-[10px] font-medium transition-colors cursor-pointer text-left ${
                    trackingSystem === 'academic'
                      ? 'text-[#121722] bg-[#faf9f7]'
                      : 'text-[#525866] hover:bg-[#faf9f7] hover:text-[#121722]'
                  }`}
                >
                  <span>Academic Seekr</span>
                  {trackingSystem === 'academic' && (
                    <span className="w-2 h-2 rounded-full bg-[#0068f9] shrink-0 ml-2" />
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
        {topGroups.map((group, idx) => (
          <div key={idx} className="flex flex-col gap-1">
            {group.heading && (
              <span className="px-2.5 mb-1 text-[11px] font-bold tracking-wider text-[#a5a5a5] uppercase">
                {group.heading}
              </span>
            )}
            {group.items.map(item => (
              <NavItem 
                key={item.id} 
                item={item} 
                activeId={activeId} 
                onSelect={onSelect} 
              />
            ))}
          </div>
        ))}
      </div>

      <div className="mt-auto pt-4 border-t border-[#efefef] flex flex-col gap-1">

        {bottomItems.map(item => (
          <NavItem 
            key={item.id} 
            item={item} 
            activeId={activeId} 
            onSelect={onSelect} 
          />
        ))}

        <div className="flex items-center gap-3 px-2.5 py-[7px] mt-2 rounded-lg cursor-pointer transition-colors hover:bg-[#faf9f7]">
          {(() => {
            const isAnon = auth.currentUser?.isAnonymous;
            const email = auth.currentUser?.email;
            let initial = 'U';
            let name = 'User';
            if (isAnon) { initial = 'G'; name = 'Guest'; }
            else if (email) { initial = email.charAt(0).toUpperCase(); name = email.split('@')[0]; }
            return (
              <>
                <div className="w-6 h-6 rounded-full bg-[#e8f1ff] text-[#0068f9] flex items-center justify-center font-bold text-[11px] shrink-0">
                  {initial}
                </div>
                <span className="text-[13px] font-medium text-[#121722] truncate capitalize">
                  {name}
                </span>
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
