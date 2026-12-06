import React, { useState, useRef } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Briefcase, ChevronRight, Check, ChevronDown, X, GraduationCap } from "lucide-react";
import { cn, computeDropdownAlign, DropdownAlign } from "../lib/utils";

interface RoleOption {
  label: string;
  value: string;
}

interface NestedRoleMenuProps {
  roleCategories: Record<string, RoleOption[]>;
  typeFilter: string;
  onSelectType: (typeValue: string) => void;
  multiSelect?: boolean;
  selectedTypes?: string[];
  onToggleMultiType?: (typeValue: string) => void;
  onClearAllTypes?: () => void;
  showNewGradOption?: boolean;
  newGradFilter?: boolean;
  onToggleNewGrad?: () => void;
  onClearNewGrad?: () => void;
  className?: string;
  compactToolbar?: boolean;
  hideIcon?: boolean;
  emptyLabel?: string;
  hasSelection?: boolean;
}

export function NestedRoleMenu({
  roleCategories,
  typeFilter,
  onSelectType,
  multiSelect = false,
  selectedTypes = [],
  onToggleMultiType,
  onClearAllTypes,
  showNewGradOption = false,
  newGradFilter = false,
  onToggleNewGrad,
  onClearNewGrad,
  className,
  compactToolbar = false,
  hideIcon = false,
  emptyLabel = "All Roles",
  hasSelection = true,
}: NestedRoleMenuProps) {
  const [menuAlign, setMenuAlign] = useState<DropdownAlign>("start");
  const triggerRef = useRef<HTMLButtonElement>(null);

  const findRoleLabel = (value: string) => {
    if (!value) return "";
    for (const cat of Object.values(roleCategories)) {
      const found = cat.find(r => r.value === value);
      if (found) return found.label;
    }
    return "";
  };

  const activeValues = multiSelect ? selectedTypes : (typeFilter ? [typeFilter] : []);
  const selectedRoleLabel = activeValues.length === 1 ? findRoleLabel(activeValues[0]) : "";
  const hasNewGrad = Boolean(showNewGradOption && newGradFilter);

  const getDisplayText = () => {
    if (multiSelect && activeValues.length > 1) {
      return `${activeValues.length} roles selected`;
    }
    if (selectedRoleLabel && hasNewGrad) return `${selectedRoleLabel} · New Grad`;
    if (hasNewGrad) return "New Grad";
    if (selectedRoleLabel) return selectedRoleLabel;
    return emptyLabel;
  };

  const isActive = activeValues.length > 0 || hasNewGrad;

  return (
    <DropdownMenu.Root onOpenChange={(open) => {
      if (open) {
        setMenuAlign(computeDropdownAlign(triggerRef.current, 260));
      }
    }}>
      <DropdownMenu.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className={cn(
            "flex items-center rounded-lg shadow-2xs transition-colors h-[38px] w-full max-w-full min-w-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0068f9]",
            compactToolbar
              ? "gap-2 @[680px]:gap-1.5 @[860px]:gap-2 px-3.5 @[680px]:px-2.5 @[860px]:px-3 @[1020px]:px-3.5 text-[13px] @[680px]:text-[12px] @[860px]:text-[13px] @[680px]:max-w-[108px] @[860px]:max-w-[138px] @[1020px]:max-w-[172px] @[1180px]:max-w-[205px]"
              : "gap-2 px-4 text-[13px] sm:w-auto sm:max-w-[180px] xl:max-w-[220px]",
            isActive
              ? "bg-[#e8f1ff] text-[#0068f9] border border-[#0068f9]/30"
              : "bg-white border border-[#efefef] hover:bg-[#faf9f7]",
            className
          )}
        >
          {!hideIcon && (
            <span className={cn("shrink-0", isActive ? "" : "text-[#777c86]")}>
              <Briefcase size={14} />
            </span>
          )}
          <span className={cn("font-medium whitespace-nowrap truncate flex-1 text-left min-w-0", isActive ? "" : "text-[#121722]")}>
            {getDisplayText()}
          </span>
          {isActive ? (
            <div
              role="button"
              aria-label="Clear role filter"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (multiSelect) {
                  onClearAllTypes?.();
                } else {
                  onSelectType("");
                }
                onClearNewGrad?.();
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
          className="z-[100] min-w-[260px] max-h-[50vh] overflow-y-auto bg-white rounded-2xl border border-[#efefef] shadow-xl p-1.5 space-y-0.5 animate-in fade-in-80 zoom-in-95 custom-scrollbar"
          sideOffset={8}
        >
          <DropdownMenu.Item 
            className={cn(
              "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
              hasSelection && activeValues.length === 0 && !hasNewGrad
                ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                : "text-[#121722] hover:bg-[#faf9f7]"
            )}
            onSelect={() => {
              if (multiSelect) {
                onClearAllTypes?.();
              } else {
                onSelectType("");
              }
              onClearNewGrad?.();
            }}
          >
            <span className="truncate pr-2">All Roles</span>
            {hasSelection && activeValues.length === 0 && !hasNewGrad && <Check size={14} className="text-[#0068f9] shrink-0" />}
          </DropdownMenu.Item>

          {showNewGradOption && onToggleNewGrad && (
            <DropdownMenu.Item
              className={cn(
                "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                hasNewGrad
                  ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                  : "text-[#121722] hover:bg-[#faf9f7]"
              )}
              onSelect={(e) => {
                if (multiSelect) e.preventDefault();
                onToggleNewGrad();
              }}
            >
              <span className="flex items-center gap-2 truncate pr-2">
                {!hideIcon && (
                  <GraduationCap size={14} className={hasNewGrad ? "text-[#0068f9] shrink-0" : "text-[#777c86] shrink-0"} />
                )}
                <span>New Grad</span>
              </span>
              {hasNewGrad && <Check size={14} className="text-[#0068f9] shrink-0" />}
            </DropdownMenu.Item>
          )}
          
          <DropdownMenu.Separator className="h-px bg-[#efefef] my-1 mx-2" />

          {Object.entries(roleCategories).map(([category, roles]) => {
            const hasActiveRole = roles.some(r => activeValues.includes(r.value));

            return (
              <DropdownMenu.Sub key={category}>
                <DropdownMenu.SubTrigger className="flex items-center px-3 py-1.5 text-[13px] font-medium text-[#121722] rounded-[10px] cursor-pointer hover:bg-[#faf9f7] outline-none select-none data-[state=open]:bg-[#faf9f7]">
                  <span>{category}</span>
                  {hasActiveRole && <Check size={14} className="ml-auto text-[#0068f9] mr-2" />}
                  <ChevronRight size={14} className="ml-auto text-[#a5a5a5]" />
                </DropdownMenu.SubTrigger>
                
                <DropdownMenu.Portal>
                  <DropdownMenu.SubContent 
                    className="z-[100] min-w-[260px] max-h-[50vh] overflow-y-auto bg-white rounded-2xl border border-[#efefef] shadow-xl p-1.5 space-y-0.5 animate-in fade-in-80 zoom-in-95 custom-scrollbar"
                    sideOffset={4}
                  >
                    {roles.map(role => {
                      const isSelected = activeValues.includes(role.value);
                      return (
                        <DropdownMenu.Item 
                          key={role.value}
                          className={cn(
                            "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                            isSelected
                              ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                              : "text-[#121722] hover:bg-[#faf9f7]"
                          )}
                          onSelect={(e) => {
                            if (multiSelect) {
                              e.preventDefault();
                              onToggleMultiType?.(role.value);
                            } else {
                              onSelectType(role.value);
                            }
                          }}
                        >
                          <span className="truncate pr-2">{role.label}</span>
                          {isSelected && <Check size={14} className="text-[#0068f9] shrink-0" />}
                        </DropdownMenu.Item>
                      );
                    })}
                  </DropdownMenu.SubContent>
                </DropdownMenu.Portal>
              </DropdownMenu.Sub>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
