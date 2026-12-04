import React, { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ExpandableSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  compactPlaceholder?: string;
  className?: string;
  inputBgClassName?: string;
  onFocus?: () => void;
  onCollapse?: () => void;
  onClear?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  ariaLabel?: string;
  fluid?: boolean;
  children?: React.ReactNode;
}

export function ExpandableSearchInput({
  value,
  onChange,
  placeholder,
  compactPlaceholder = 'Search...',
  className,
  inputBgClassName = 'bg-white',
  onFocus,
  onCollapse,
  onClear,
  onKeyDown,
  ariaLabel,
  fluid = false,
  children,
}: ExpandableSearchInputProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const onCollapseRef = useRef(onCollapse);
  onCollapseRef.current = onCollapse;

  useEffect(() => {
    if (!isExpanded) return;

    const handleOutsidePointer = (event: MouseEvent | TouchEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
        inputRef.current?.blur();
        onCollapseRef.current?.();
      }
    };

    document.addEventListener('mousedown', handleOutsidePointer);
    document.addEventListener('touchstart', handleOutsidePointer);

    return () => {
      document.removeEventListener('mousedown', handleOutsidePointer);
      document.removeEventListener('touchstart', handleOutsidePointer);
    };
  }, [isExpanded]);

  const handleExpandAndFocus = () => {
    setIsExpanded(true);
    inputRef.current?.focus();
  };

  return (
    <div
      ref={wrapperRef}
      className={cn(
        'relative h-[38px]',
        fluid ? 'w-full min-w-[84px] flex-1' : 'w-[124px] shrink-0',
        isExpanded ? 'z-[60]' : 'z-20',
        className
      )}
    >
      <div
        onClick={handleExpandAndFocus}
        className={cn(
          'absolute right-0 top-0 h-[38px] max-w-[calc(100vw-48px)] transition-[width] duration-200 ease-out',
          isExpanded
            ? 'w-[max(100%,260px)] sm:w-[max(100%,300px)]'
            : fluid
              ? 'w-full'
              : 'w-[124px]'
        )}
      >
        <div className="relative w-full h-full">
          <Search
            className={cn(
              'absolute top-1/2 -translate-y-1/2 pointer-events-none transition-colors',
              fluid ? 'left-2.5 @[860px]:left-3' : 'left-3',
              isExpanded ? 'text-[#0068f9]' : 'text-[#a5a5a5]'
            )}
            size={14}
          />
          <input
            ref={inputRef}
            type="text"
            value={value}
            aria-label={ariaLabel || placeholder}
            placeholder={isExpanded ? placeholder : compactPlaceholder}
            onFocus={() => {
              setIsExpanded(true);
              onFocus?.();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsExpanded(false);
                inputRef.current?.blur();
                onCollapse?.();
              }
              onKeyDown?.(e);
            }}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              'w-full h-[38px] rounded-lg font-medium text-[#121722] outline-none transition-all truncate placeholder:font-normal placeholder:text-[#a5a5a5]',
              fluid ? 'pl-7 @[860px]:pl-8 text-[12px] @[860px]:text-[13px]' : 'pl-8 text-[13px]',
              value ? (fluid ? 'pr-7 @[860px]:pr-8' : 'pr-8') : (fluid ? 'pr-2 @[860px]:pr-3' : 'pr-3'),
              isExpanded
                ? 'bg-white border border-[#0068f9] ring-2 ring-[#0068f9]/15 shadow-md cursor-text'
                : cn(
                    inputBgClassName,
                    'border border-[#efefef] shadow-2xs hover:bg-[#faf9f7] cursor-pointer'
                  )
            )}
          />
          {value && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
                onClear?.();
                inputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-[4px] text-[#a5a5a5] hover:text-[#121722] cursor-pointer"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
