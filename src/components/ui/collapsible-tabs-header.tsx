import React, { createContext, useContext } from 'react';
import { cn } from '../../lib/utils';

interface WorkspaceTabsVisibilityContextValue {
  tabsHidden: boolean;
  resetTabsVisibility: () => void;
}

export const WorkspaceTabsVisibilityContext = createContext<WorkspaceTabsVisibilityContextValue>({
  tabsHidden: false,
  resetTabsVisibility: () => {},
});

export function useWorkspaceTabsVisibility() {
  return useContext(WorkspaceTabsVisibilityContext);
}

interface CollapsibleTabsHeaderProps {
  children: React.ReactNode;
  className?: string;
  hidden?: boolean;
}

/**
 * Smoothly collapses the workspace tabs/toolbar row when scrolling content upward
 * (scrollTop advancing down a scrollable pane) and reveals it again when scrolling back up.
 * Keeps overflow-visible while open so nested dropdown menus are never clipped.
 */
export function CollapsibleTabsHeader({
  children,
  className,
  hidden: hiddenOverride,
}: CollapsibleTabsHeaderProps) {
  const { tabsHidden } = useWorkspaceTabsVisibility();
  const isHidden = hiddenOverride ?? tabsHidden;

  return (
    <div
      aria-hidden={isHidden || undefined}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-200 ease-out shrink-0',
        isHidden
          ? 'grid-rows-[0fr] opacity-0 pointer-events-none'
          : 'grid-rows-[1fr] opacity-100',
      )}
    >
      <div className={cn('min-h-0', isHidden ? 'overflow-hidden' : 'overflow-visible')}>
        <div className={className}>{children}</div>
      </div>
    </div>
  );
}
