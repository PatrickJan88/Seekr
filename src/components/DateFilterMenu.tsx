import React, { useState, useRef } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Clock, Check, ChevronDown, X } from "lucide-react";
import { cn, computeDropdownAlign, DropdownAlign } from "../lib/utils";

interface DateFilterMenuProps {
  dateFilter: string;
  onSelectDate: (dateValue: string) => void;
  className?: string;
  compactToolbar?: boolean;
}

const DATE_OPTIONS = [
  { label: "Past 24 hours", value: "24h" },
  { label: "Past week", value: "7d" },
  { label: "Past 15 days", value: "15d" },
  { label: "Past month", value: "30d" },
];

export function DateFilterMenu({
  dateFilter,
  onSelectDate,
  className,
  compactToolbar = false,
}: DateFilterMenuProps) {
  const [menuAlign, setMenuAlign] = useState<DropdownAlign>("start");
  const triggerRef = useRef<HTMLButtonElement>(null);

  const getDisplayText = () => {
    if (!dateFilter) return "Date Posted";
    const found = DATE_OPTIONS.find(o => o.value === dateFilter);
    return found ? found.label : "Date Posted";
  };

  const isActive = Boolean(dateFilter);

  return (
    <DropdownMenu.Root
      modal={false}
      onOpenChange={(open) => {
        if (open) {
          setMenuAlign(computeDropdownAlign(triggerRef.current, 200));
        }
      }}
    >
      <DropdownMenu.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className={cn(
            "flex items-center rounded-lg shadow-2xs transition-colors h-[38px] w-full max-w-full min-w-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0068f9]",
            compactToolbar
              ? "gap-2 @[680px]:gap-1.5 @[860px]:gap-2 px-3.5 @[680px]:px-2.5 @[860px]:px-3 @[1020px]:px-3.5 text-[13px] @[680px]:text-[12px] @[860px]:text-[13px] @[680px]:max-w-[112px] @[860px]:max-w-[136px] @[1020px]:max-w-[160px] @[1180px]:max-w-[180px]"
              : "gap-2 px-4 text-[13px] sm:w-auto sm:max-w-[160px] xl:max-w-[180px]",
            isActive
              ? "bg-[#e8f1ff] text-[#0068f9] border border-[#0068f9]/30"
              : "bg-white border border-[#efefef] hover:bg-[#faf9f7]",
            className
          )}
        >
          <span className={cn("shrink-0", isActive ? "" : "text-[#777c86]")}>
            <Clock size={14} />
          </span>
          <span className={cn("font-medium whitespace-nowrap truncate flex-1 text-left min-w-0", isActive ? "" : "text-[#121722]")}>
            {getDisplayText()}
          </span>
          {isActive ? (
            <div
              role="button"
              aria-label="Clear date filter"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectDate("");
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
          align={menuAlign}
          collisionPadding={16}
          className="z-[100] min-w-[200px] bg-white rounded-2xl border border-[#efefef] shadow-xl p-1.5 space-y-0.5 origin-[var(--radix-dropdown-menu-content-transform-origin)] animate-in fade-in-80 zoom-in-95 duration-150"
          sideOffset={8}
        >
          <DropdownMenu.Item 
            className={cn(
              "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
              !dateFilter
                ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                : "text-[#121722] hover:bg-[#faf9f7]"
            )}
            onClick={() => onSelectDate("")}
          >
            <span className="truncate pr-2">Any time</span>
            {!dateFilter && <Check size={14} className="text-[#0068f9] shrink-0" />}
          </DropdownMenu.Item>
          
          <DropdownMenu.Separator className="h-px bg-[#efefef] my-1 mx-2" />
          
          {DATE_OPTIONS.map(option => {
            const isSelected = dateFilter === option.value;
            return (
              <DropdownMenu.Item 
                key={option.value}
                className={cn(
                  "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                  isSelected
                    ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                    : "text-[#121722] hover:bg-[#faf9f7]"
                )}
                onClick={() => onSelectDate(option.value)}
              >
                <span className="truncate pr-2">{option.label}</span>
                {isSelected && <Check size={14} className="text-[#0068f9] shrink-0" />}
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
