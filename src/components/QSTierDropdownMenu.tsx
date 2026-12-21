import React, { useState, useRef } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { GraduationCap, ChevronDown, X } from 'lucide-react';
import { cn, computeDropdownAlign, DropdownAlign } from '../lib/utils';

export type QSTier = 'all' | 'top50' | 'top100' | 'top250' | 'top500';

interface QSTierDropdownMenuProps {
  selectedTier: QSTier;
  onSelectTier: (tier: QSTier) => void;
  className?: string;
}

const TIER_OPTIONS: { label: string; value: QSTier }[] = [
  { label: 'All (2,000)', value: 'all' },
  { label: 'Top 50', value: 'top50' },
  { label: 'Top 100', value: 'top100' },
  { label: 'Top 250', value: 'top250' },
  { label: 'Top 500', value: 'top500' },
];

export function QSTierDropdownMenu({
  selectedTier,
  onSelectTier,
  className,
}: QSTierDropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuAlign, setMenuAlign] = useState<DropdownAlign>('start');
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Trigger button label
  const getDisplayText = () => {
    if (selectedTier === 'top50') return 'QS: Top 50';
    if (selectedTier === 'top100') return 'QS: Top 100';
    if (selectedTier === 'top250') return 'QS: Top 250';
    if (selectedTier === 'top500') return 'QS: Top 500';
    return 'QS Tiers';
  };

  const isActive = selectedTier !== 'all';

  return (
    <DropdownMenu.Root
      modal={false}
      open={isOpen}
      onOpenChange={(open) => {
        if (open) {
          setMenuAlign(computeDropdownAlign(triggerRef.current, 360));
        }
        setIsOpen(open);
      }}
    >
      <DropdownMenu.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className={cn(
            'flex items-center gap-2 rounded-lg px-4 shadow-2xs transition-colors h-[38px] w-full sm:w-auto max-w-full min-w-0 sm:max-w-[170px] xl:max-w-[190px] cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#0068f9]',
            isActive
              ? 'bg-[#e8f1ff] text-[#0068f9] border border-[#0068f9]/30'
              : 'bg-white border border-[#efefef] hover:bg-[#faf9f7]',
            className
          )}
          title={
            selectedTier !== 'all'
              ? `Filtered by QS ${selectedTier.toUpperCase()}`
              : 'Filter by QS World University Rank Tier'
          }
        >
          <span className={cn('shrink-0', isActive ? '' : 'text-[#777c86]')}>
            <GraduationCap size={14} />
          </span>
          <span className={cn('text-[13px] font-medium whitespace-nowrap truncate flex-1 text-left min-w-0', isActive ? '' : 'text-[#121722]')}>
            {getDisplayText()}
          </span>
          {isActive ? (
            <div
              role="button"
              aria-label="Clear QS tier filter"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectTier('all');
              }}
              className="hover:bg-black/10 rounded-[4px] p-0.5 -mr-1 transition-colors shrink-0 cursor-pointer"
            >
              <X size={14} />
            </div>
          ) : (
            <ChevronDown size={14} className="shrink-0 text-[#777c86]" />
          )}
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="z-[100] w-[320px] sm:w-[360px] bg-white rounded-2xl border border-[#efefef] shadow-xl p-2 origin-[var(--radix-dropdown-menu-content-transform-origin)] animate-in fade-in-80 zoom-in-95 duration-150 outline-none select-none flex flex-col gap-2"
          sideOffset={8}
          align={menuAlign}
          collisionPadding={16}
        >
          {/* Rank Tier Section */}
          <div>
            <div className="flex items-center justify-between mb-2 px-1 pt-0.5">
              <span className="text-[13px] font-semibold text-[#777c86]">Rank Tier:</span>
              {selectedTier !== 'all' && (
                <button
                  type="button"
                  onClick={() => onSelectTier('all')}
                  className="text-xs font-semibold text-[#0068f9] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Tier Buttons: 16px outer - 8px (p-2) padding = 8px (rounded-lg) */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {TIER_OPTIONS.map((tier) => {
                const isSelected = selectedTier === tier.value;
                return (
                  <button
                    key={tier.value}
                    type="button"
                    onClick={() => {
                      onSelectTier(tier.value);
                      setIsOpen(false);
                    }}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer border select-none',
                      isSelected
                        ? 'bg-[#0068f9] text-white border-[#0068f9] shadow-2xs font-semibold'
                        : 'bg-[#faf9f7] text-[#555a64] border-[#efefef] hover:bg-[#efefef] hover:text-[#121722]'
                    )}
                  >
                    {tier.label}
                  </button>
                );
              })}
            </div>
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
