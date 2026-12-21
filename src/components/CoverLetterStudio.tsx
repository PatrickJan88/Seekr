import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Printer, Copy, Check, FileText, Plus, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Toolbar } from './ui/toolbar';
import { SlidingTabs } from './ui/sliding-tabs';
import { CollapsibleTabsHeader, useWorkspaceTabsVisibility } from './ui/collapsible-tabs-header';
import { markdownOrTextToHtml, executeRichTextCommand, queryEditorState, paginateHtml, normalizeUrl } from '../lib/editor-utils';
import { triggerDirectPdfExport } from '../lib/pdf-export';
import { isGuestSession, getAccountScopeId } from '../lib/accountStorage';
import { formatCoverLetterSpacing } from '../lib/coverLetterFormat';
import { auth } from '../lib/firebase';

interface CoverLetterStudioProps {
  initialText: string;
  companyName?: string;
  targetRole?: string;
  onClose?: () => void;
  embedded?: boolean;
  onSave?: (savedText: string) => void;
  storageKey?: string;
  isDemo?: boolean;
  requestedStyle?: { style: 'modern' | 'classic' | 'executive'; seq: number } | null;
  onStyleChange?: (style: 'modern' | 'classic' | 'executive') => void;
}

type CoverLetterStyle = 'classic' | 'modern' | 'executive' | 'academic';

export function CoverLetterStudio({ 
  initialText, 
  companyName, 
  targetRole: _targetRole, 
  onClose, 
  embedded = false,
  onSave,
  storageKey,
  isDemo = false,
  requestedStyle = null,
  onStyleChange,
}: CoverLetterStudioProps) {
  const [style, setStyle] = useState<CoverLetterStyle>(() => requestedStyle?.style || 'modern');

  useEffect(() => {
    if (requestedStyle) {
      setStyle(requestedStyle.style);
      if (!isDemo) {
        try {
          const scope = getAccountScopeId(auth.currentUser, isDemo);
          const key = storageKey || `studio_cover_letter_${scope}_${(companyName || 'general').replace(/\s+/g, '_')}_${(_targetRole || 'general').replace(/\s+/g, '_')}`;
          localStorage.setItem(`${key}_style`, requestedStyle.style);
        } catch {}
      }
    }
  }, [requestedStyle?.seq]);
  const [copied, setCopied] = useState(false);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('left');
  const [activeButtons, setActiveButtons] = useState<string[]>([]);
  const [wordCount, setWordCount] = useState(0);
  const [pages, setPages] = useState<string[]>([]);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastValidHtmlRef = useRef<string[]>([]);
  const pagesContentRef = useRef<string[]>([]);
  const statsDebounceRef = useRef<any>(null);
  const autoSaveDebounceRef = useRef<any>(null);
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;
  const isInitializedRef = useRef<string | null>(null);

  const accountScope = getAccountScopeId(auth.currentUser, isDemo);
  const fallbackKey = `studio_cover_letter_${accountScope}_${(companyName || 'general').replace(/\s+/g, '_')}_${(_targetRole || 'general').replace(/\s+/g, '_')}`;
  const effectiveStorageKey = storageKey || fallbackKey;

  // Snapshot current DOM innerHTML or ref memory of all pages
  const snapshotDomPages = useCallback((): string[] => {
    let count = pages.length;
    if (count === 0) {
      let fallbackText = initialText || 'Dear Hiring Manager,\n\nI am writing to express my interest in this position.';
      try {
        const saved = localStorage.getItem(effectiveStorageKey);
        if (saved && saved.trim() && saved.length > 10) fallbackText = saved;
      } catch (e) {}
      const fallbackHtml = fallbackText.startsWith('<') ? fallbackText : markdownOrTextToHtml(formatCoverLetterSpacing(fallbackText));
      return [fallbackHtml];
    }
    const result: string[] = [];
    for (let idx = 0; idx < count; idx++) {
      const el = pageRefs.current[idx];
      const domHtml = (el && el.innerHTML && el.innerHTML.trim() !== '<p><br></p>') ? el.innerHTML : null;
      const refHtml = pagesContentRef.current[idx] || lastValidHtmlRef.current[idx];
      const stateHtml = pages[idx];

      const chosen = domHtml || refHtml || stateHtml || '<p><br></p>';
      result.push(chosen);
      pagesContentRef.current[idx] = chosen;
      lastValidHtmlRef.current[idx] = chosen;
    }
    if (result.every(p => !p || p.trim() === '<p><br></p>')) {
      let fallbackText = initialText || 'Dear Hiring Manager,\n\nI am writing to express my interest in this position.';
      try {
        const saved = localStorage.getItem(effectiveStorageKey);
        if (saved && saved.trim() && saved.length > 10) fallbackText = saved;
      } catch (e) {}
      const fallbackHtml = fallbackText.startsWith('<') ? fallbackText : markdownOrTextToHtml(formatCoverLetterSpacing(fallbackText));
      return [fallbackHtml];
    }
    pageRefs.current.length = count;
    pagesContentRef.current.length = count;
    lastValidHtmlRef.current.length = count;
    return result;
  }, [pages, initialText, effectiveStorageKey]);

  // Debounced auto-save engine: persists to localStorage and invokes onSave callback
  const triggerAutoSave = useCallback(() => {
    if (isDemo) return;
    setSaveStatus('saving');
    // Immediate synchronous persistence to localStorage so no quick navigation can ever lose it
    const currentPages = snapshotDomPages();
    const combinedHtml = currentPages.join('');
    try {
      localStorage.setItem(effectiveStorageKey, combinedHtml);
      localStorage.setItem(`${effectiveStorageKey}_style`, style);
      localStorage.setItem(`${effectiveStorageKey}_pages`, JSON.stringify(currentPages));
    } catch (e) {
      console.warn('CoverLetterStudio auto-save to localStorage failed:', e);
    }

    if (autoSaveDebounceRef.current) clearTimeout(autoSaveDebounceRef.current);
    autoSaveDebounceRef.current = setTimeout(() => {
      if (onSaveRef.current) {
        onSaveRef.current(combinedHtml);
      }
      setSaveStatus('saved');
    }, 400);
  }, [effectiveStorageKey, style, snapshotDomPages, isDemo]);

  // Manual save trigger for immediate persistence
  const handleManualSave = useCallback(() => {
    if (isDemo) {
      toast.info('Demo Mode: Saving documents is prohibited in this view-only portfolio showcase.');
      return;
    }
    if (autoSaveDebounceRef.current) clearTimeout(autoSaveDebounceRef.current);
    setSaveStatus('saving');
    const currentPages = snapshotDomPages();
    const combinedHtml = currentPages.join('');
    try {
      localStorage.setItem(effectiveStorageKey, combinedHtml);
      localStorage.setItem(`${effectiveStorageKey}_style`, style);
      localStorage.setItem(`${effectiveStorageKey}_pages`, JSON.stringify(currentPages));
    } catch (e) {}
    if (onSaveRef.current) {
      onSaveRef.current(combinedHtml);
    }
    setSaveStatus('saved');
    toast.success('Draft auto-saved successfully!');
  }, [effectiveStorageKey, style, snapshotDomPages, isDemo]);

  // High-performance debounced stats calculator across all page sheets
  const debouncedUpdateWordCount = useCallback(() => {
    if (statsDebounceRef.current) clearTimeout(statsDebounceRef.current);
    statsDebounceRef.current = setTimeout(() => {
      let totalWords = 0;
      pageRefs.current.forEach(el => {
        if (el) {
          const text = el.innerText || '';
          totalWords += text.trim().split(/\s+/).filter(Boolean).length;
        }
      });
      setWordCount(totalWords);
    }, 250);
  }, []);

  // Undo & Redo History Management
  const historyRef = useRef<{ pages: string[]; activePageIndex: number }[]>([]);
  const redoRef = useRef<{ pages: string[]; activePageIndex: number }[]>([]);
  const isUndoRedoActionRef = useRef(false);

  const recordHistorySnapshot = useCallback(() => {
    if (isUndoRedoActionRef.current) return;
    const currentDomPages = snapshotDomPages();
    const lastSnap = historyRef.current[historyRef.current.length - 1];
    
    if (lastSnap && JSON.stringify(lastSnap.pages) === JSON.stringify(currentDomPages)) {
      return;
    }

    historyRef.current.push({
      pages: [...currentDomPages],
      activePageIndex
    });
    if (historyRef.current.length > 50) {
      historyRef.current.shift();
    }
    redoRef.current = [];
  }, [snapshotDomPages, activePageIndex]);

  // Debounced history snapshot for continuous typing
  const debouncedRecordHistoryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debouncedRecordHistory = useCallback(() => {
    if (debouncedRecordHistoryRef.current) {
      clearTimeout(debouncedRecordHistoryRef.current);
    }
    debouncedRecordHistoryRef.current = setTimeout(() => {
      recordHistorySnapshot();
    }, 450);
  }, [recordHistorySnapshot]);

  const handleUndo = useCallback(() => {
    if (isDemo) {
      toast.info('Demo Mode: Modifying content is restricted in this view-only portfolio preview.');
      return;
    }
    const currentDomPages = snapshotDomPages();
    const lastSnap = historyRef.current[historyRef.current.length - 1];
    if (!lastSnap || JSON.stringify(lastSnap.pages) !== JSON.stringify(currentDomPages)) {
      historyRef.current.push({
        pages: [...currentDomPages],
        activePageIndex
      });
    }

    if (historyRef.current.length <= 1) {
      toast.info('Nothing to undo');
      return;
    }

    isUndoRedoActionRef.current = true;
    const current = historyRef.current.pop()!;
    redoRef.current.push(current);

    const targetState = historyRef.current[historyRef.current.length - 1];
    if (targetState) {
      pageRefs.current.length = targetState.pages.length;
      pagesContentRef.current = [...targetState.pages];
      lastValidHtmlRef.current = [...targetState.pages];
      setPages([...targetState.pages]);
      const targetIdx = Math.min(targetState.activePageIndex, targetState.pages.length - 1);
      setActivePageIndex(targetIdx);

      setTimeout(() => {
        targetState.pages.forEach((html, i) => {
          const el = pageRefs.current[i];
          if (el) el.innerHTML = html;
        });
        const activeEl = pageRefs.current[targetIdx];
        if (activeEl) activeEl.focus();
        debouncedUpdateWordCount();
        triggerAutoSave();
        isUndoRedoActionRef.current = false;
      }, 30);
    } else {
      isUndoRedoActionRef.current = false;
    }
  }, [isDemo, snapshotDomPages, activePageIndex, debouncedUpdateWordCount, triggerAutoSave]);

  const handleRedo = useCallback(() => {
    if (isDemo) {
      toast.info('Demo Mode: Modifying content is restricted in this view-only portfolio preview.');
      return;
    }
    if (redoRef.current.length === 0) {
      toast.info('Nothing to redo');
      return;
    }

    isUndoRedoActionRef.current = true;
    const nextState = redoRef.current.pop()!;
    historyRef.current.push(nextState);

    pageRefs.current.length = nextState.pages.length;
    pagesContentRef.current = [...nextState.pages];
    lastValidHtmlRef.current = [...nextState.pages];
    setPages([...nextState.pages]);
    const targetIdx = Math.min(nextState.activePageIndex, nextState.pages.length - 1);
    setActivePageIndex(targetIdx);

    setTimeout(() => {
      nextState.pages.forEach((html, i) => {
        const el = pageRefs.current[i];
        if (el) el.innerHTML = html;
      });
      const activeEl = pageRefs.current[targetIdx];
      if (activeEl) activeEl.focus();
      debouncedUpdateWordCount();
      triggerAutoSave();
      isUndoRedoActionRef.current = false;
    }, 30);
  }, [isDemo, debouncedUpdateWordCount, triggerAutoSave]);

  // Initialize with initial text or stored draft ONCE per storageKey
  useEffect(() => {
    if (isInitializedRef.current === effectiveStorageKey) {
      return;
    }
    isInitializedRef.current = effectiveStorageKey;

    let textToUse = initialText;
    let savedPagesList: string[] | null = null;
    try {
      const saved = localStorage.getItem(effectiveStorageKey);
      if (saved && saved.trim() && saved.length > 10) {
        textToUse = saved;
      }
      const rawPages = localStorage.getItem(`${effectiveStorageKey}_pages`);
      if (rawPages) {
        const parsed = JSON.parse(rawPages);
        if (Array.isArray(parsed) && parsed.length > 0) {
          savedPagesList = parsed;
        }
      }
      const savedStyle = localStorage.getItem(`${effectiveStorageKey}_style`);
      if (!requestedStyle && savedStyle && ['classic', 'modern', 'executive', 'academic'].includes(savedStyle)) {
        setStyle(savedStyle as CoverLetterStyle);
      }
    } catch (e) {}

    if (savedPagesList && savedPagesList.length > 0) {
      setPages(savedPagesList);
      pagesContentRef.current = [...savedPagesList];
      lastValidHtmlRef.current = [...savedPagesList];
      setActivePageIndex(0);
      historyRef.current = [{
        pages: [...savedPagesList],
        activePageIndex: 0
      }];
      redoRef.current = [];
      setTimeout(() => {
        savedPagesList!.forEach((html, i) => {
          const el = pageRefs.current[i];
          if (el) {
            el.innerHTML = html;
            lastValidHtmlRef.current[i] = html;
            pagesContentRef.current[i] = html;
          }
        });
        debouncedUpdateWordCount();
      }, 30);
      return;
    }

    const initialHtml = textToUse.startsWith('<') ? textToUse : markdownOrTextToHtml(formatCoverLetterSpacing(textToUse));
    setPages([initialHtml]);
    pagesContentRef.current = [initialHtml];
    lastValidHtmlRef.current = [initialHtml];
    setActivePageIndex(0);
    historyRef.current = [{
      pages: [initialHtml],
      activePageIndex: 0
    }];
    redoRef.current = [];

    const timer = setTimeout(() => {
      const el0 = pageRefs.current[0];
      if (el0) {
        const paginatedPages = paginateHtml(el0, initialHtml);
        if (paginatedPages.length > 1) {
          setPages(paginatedPages);
          pagesContentRef.current = [...paginatedPages];
          lastValidHtmlRef.current = [...paginatedPages];
          historyRef.current = [{
            pages: [...paginatedPages],
            activePageIndex: 0
          }];
          redoRef.current = [];
          setTimeout(() => {
            paginatedPages.forEach((html, i) => {
              const el = pageRefs.current[i];
              if (el) {
                el.innerHTML = html;
                lastValidHtmlRef.current[i] = html;
                pagesContentRef.current[i] = html;
              }
            });
            debouncedUpdateWordCount();
          }, 30);
        } else {
          el0.innerHTML = initialHtml;
          lastValidHtmlRef.current[0] = initialHtml;
          pagesContentRef.current[0] = initialHtml;
          debouncedUpdateWordCount();
        }
      }
    }, 40);

    return () => {
      clearTimeout(timer);
      if (statsDebounceRef.current) clearTimeout(statsDebounceRef.current);
    };
  }, [effectiveStorageKey, initialText, fallbackKey]);

  // Flush any pending auto-save on unmount safely using pagesContentRef
  useEffect(() => {
    return () => {
      if (autoSaveDebounceRef.current) {
        clearTimeout(autoSaveDebounceRef.current);
      }
      const count = Math.max(pagesContentRef.current.length, lastValidHtmlRef.current.length, pages.length, 1);
      const currentPages: string[] = [];
      for (let i = 0; i < count; i++) {
        const domEl = pageRefs.current[i];
        if (domEl && domEl.innerHTML && domEl.innerHTML.trim() !== '<p><br></p>') {
          currentPages.push(domEl.innerHTML);
        } else if (pagesContentRef.current[i]) {
          currentPages.push(pagesContentRef.current[i]);
        } else if (lastValidHtmlRef.current[i]) {
          currentPages.push(lastValidHtmlRef.current[i]);
        } else if (pages[i]) {
          currentPages.push(pages[i]);
        }
      }
      const combinedHtml = currentPages.join('');
      if (combinedHtml && combinedHtml.trim() && combinedHtml !== '<p><br></p>') {
        try {
          localStorage.setItem(effectiveStorageKey, combinedHtml);
          localStorage.setItem(`${effectiveStorageKey}_style`, style);
          localStorage.setItem(`${effectiveStorageKey}_pages`, JSON.stringify(currentPages));
        } catch (e) {}
        if (onSaveRef.current) {
          onSaveRef.current(combinedHtml);
        }
      }
    };
  }, [effectiveStorageKey, style, pages]);

  // Synchronize DOM elements when pages array changes length (e.g. on add/remove)
  useEffect(() => {
    pages.forEach((html, idx) => {
      const el = pageRefs.current[idx];
      if (el && (!el.innerHTML || el.innerHTML === '<p><br></p>' || html !== '')) {
        if (el.innerHTML !== html) {
          el.innerHTML = html;
        }
      }
      lastValidHtmlRef.current[idx] = el?.innerHTML || html;
    });
    debouncedUpdateWordCount();
  }, [pages.length]);

  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const updateToolbarSelection = useCallback(() => {
    const activeEditor = pageRefs.current[activePageIndex] || pageRefs.current[0];
    if (!activeEditor) return;
    const state = queryEditorState(activeEditor);
    setActiveButtons(state.activeButtons);
    if (state.textAlign) {
      setTextAlign(state.textAlign);
    }
  }, [activePageIndex]);

  // Smart auto-pagination when content exceeds 1 page
  const autoPaginatePageIfOverflow = useCallback((pageIndex: number) => {
    const el = pageRefs.current[pageIndex];
    if (!el) return;

    const fullHtml = el.innerHTML;
    const paginated = paginateHtml(el, fullHtml);

    if (paginated.length <= 1) {
      lastValidHtmlRef.current[pageIndex] = el.innerHTML;
      pagesContentRef.current[pageIndex] = el.innerHTML;
      debouncedUpdateWordCount();
      triggerAutoSave();
      return;
    }

    const currentDomPages = snapshotDomPages();
    const nextPages = [
      ...currentDomPages.slice(0, pageIndex),
      ...paginated,
      ...currentDomPages.slice(pageIndex + 1)
    ];

    setPages(nextPages);
    pagesContentRef.current = [...nextPages];
    lastValidHtmlRef.current = [...nextPages];

    setTimeout(() => {
      nextPages.forEach((html, i) => {
        const pageEl = pageRefs.current[i];
        if (pageEl) {
          pageEl.innerHTML = html;
        }
      });
      debouncedUpdateWordCount();
      triggerAutoSave();
    }, 40);
  }, [snapshotDomPages, debouncedUpdateWordCount, triggerAutoSave]);

  const handlePageInput = (idx: number) => {
    if (isDemo) {
      toast.info('Demo Mode: Editing document content is restricted in this view-only portfolio preview.', { id: 'demo-edit' });
      return;
    }
    const el = pageRefs.current[idx];
    if (!el) return;

    if (el.scrollHeight > 980) {
      autoPaginatePageIfOverflow(idx);
    } else {
      lastValidHtmlRef.current[idx] = el.innerHTML;
      pagesContentRef.current[idx] = el.innerHTML;
      debouncedUpdateWordCount();
      triggerAutoSave();
      debouncedRecordHistory();
    }
  };

  const handlePaste = (_e: React.ClipboardEvent<HTMLDivElement>, pageIndex: number) => {
    if (isDemo) {
      _e.preventDefault();
      toast.info('Demo Mode: Editing document content is restricted in this view-only portfolio preview.', { id: 'demo-edit' });
      return;
    }
    // Allow native paste, then automatically extend pages if length exceeds 1 page
    setTimeout(() => {
      autoPaginatePageIfOverflow(pageIndex);
    }, 20);
  };

  const handleToolbarAction = (action: string, value?: string) => {
    if (isDemo) {
      toast.info('Demo Mode: Modifying document formatting is prohibited in this view-only portfolio showcase.', { id: 'demo-edit' });
      return;
    }

    if (action === 'undo') {
      handleUndo();
      return;
    }
    if (action === 'redo') {
      handleRedo();
      return;
    }

    recordHistorySnapshot();

    const activeEditor = pageRefs.current[activePageIndex] || pageRefs.current[0];
    if (!activeEditor) return;
    const state = executeRichTextCommand(activeEditor, action, value);
    setActiveButtons(state.activeButtons);
    if (state.textAlign) {
      setTextAlign(state.textAlign);
    }
    pagesContentRef.current[activePageIndex] = activeEditor.innerHTML;
    lastValidHtmlRef.current[activePageIndex] = activeEditor.innerHTML;
    debouncedUpdateWordCount();
    triggerAutoSave();
    if (action === 'link') {
      toast.success(value ? `Link created: ${value}` : 'Link created successfully');
    } else if (action === 'unlink') {
      toast.info('Link removed');
    }
  };

  const handleEditorClick = (e: React.MouseEvent<HTMLDivElement>, pageIndex: number) => {
    setActivePageIndex(pageIndex);
    const target = e.target as HTMLElement;
    const anchor = target.closest('a');
    if (anchor) {
      const rawHref = anchor.getAttribute('href') || anchor.href;
      if (rawHref) {
        const validUrl = normalizeUrl(rawHref);
        try {
          const link = document.createElement('a');
          link.href = validUrl;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } catch {}
      }
    }
    updateToolbarSelection();
  };

  // Add one new page after the current active page (or at the end)
  const handleAddPage = (afterIndex?: number) => {
    if (isDemo) {
      toast.info('Demo Mode: Adding new pages is prohibited in this view-only portfolio showcase.');
      return;
    }
    recordHistorySnapshot();
    const currentDomPages = snapshotDomPages();
    const insertAt = typeof afterIndex === 'number' ? afterIndex + 1 : currentDomPages.length;
    const nextPages = [...currentDomPages];
    nextPages.splice(insertAt, 0, '<p><br></p>');

    pagesContentRef.current = [...nextPages];
    lastValidHtmlRef.current = [...nextPages];
    setPages(nextPages);
    setActivePageIndex(insertAt);
    toast.success(`Page ${insertAt + 1} added below`);

    // Focus and scroll smoothly to the new page sheet
    setTimeout(() => {
      const newEl = pageRefs.current[insertAt];
      if (newEl) {
        newEl.innerHTML = '<p><br></p>';
        newEl.focus();
        newEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      debouncedUpdateWordCount();
      triggerAutoSave();
    }, 100);
  };

  // Remove a specific page sheet
  const handleRemovePage = (indexToRemove: number) => {
    if (isDemo) {
      toast.info('Demo Mode: Deleting pages is prohibited in this view-only portfolio showcase.');
      return;
    }
    if (pages.length <= 1) {
      toast.warning('A document must have at least one page.');
      return;
    }
    recordHistorySnapshot();
    const currentDomPages = snapshotDomPages();
    const nextPages = currentDomPages.filter((_, idx) => idx !== indexToRemove);

    pageRefs.current.length = nextPages.length;
    pagesContentRef.current = [...nextPages];
    lastValidHtmlRef.current = [...nextPages];
    setPages(nextPages);

    const nextActive = Math.max(0, Math.min(activePageIndex, nextPages.length - 1));
    setActivePageIndex(nextActive);

    const combinedHtml = nextPages.join('');
    try {
      localStorage.setItem(effectiveStorageKey, combinedHtml);
      localStorage.setItem(`${effectiveStorageKey}_style`, style);
      localStorage.setItem(`${effectiveStorageKey}_pages`, JSON.stringify(nextPages));
    } catch (e) {}

    if (onSaveRef.current) {
      onSaveRef.current(combinedHtml);
    }

    setTimeout(() => {
      nextPages.forEach((html, i) => {
        const el = pageRefs.current[i];
        if (el) el.innerHTML = html;
      });
      debouncedUpdateWordCount();
    }, 40);

    toast.info(`Page ${indexToRemove + 1} removed`);
  };

  const handleCopy = () => {
    const texts = pageRefs.current
      .map(el => (el ? el.innerText.trim() : ''))
      .filter(Boolean);
    const combined = texts.join('\n\n');
    navigator.clipboard.writeText(combined);
    setCopied(true);
    toast.success('Cover letter copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    if (isDemo) {
      toast.info('Demo Mode: Exporting PDF is prohibited in this view-only portfolio showcase.');
      return;
    }

    let fontStyle = "font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10.5pt; line-height: 1.6; color: #1e293b;";
    let accentHeader = "";

    if (style === 'classic') {
      fontStyle = "font-family: 'Times New Roman', Georgia, serif; font-size: 11pt; line-height: 1.6; color: #111;";
    } else if (style === 'executive') {
      fontStyle = "font-family: 'Georgia', serif; font-size: 10.5pt; line-height: 1.65; color: #0f172a;";
      accentHeader = `<div class="executive-accent-bar" style="border-top: 3px solid #0068f9; margin-bottom: 20px;"></div>`;
    } else if (style === 'academic') {
      fontStyle = "font-family: 'Computer Modern', 'Times New Roman', serif; font-size: 11pt; line-height: 1.7; color: #000;";
    }

    const sanitizePrintHtml = (rawHtml: string): string => {
      if (!rawHtml) return '';
      return rawHtml
        .replace(/<h[1-6][^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/h[1-6]>/gi, '')
        .replace(/<blockquote[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/blockquote>/gi, '')
        .replace(/<li[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/li>/gi, '')
        .replace(/<ul[^>]*>\s*<\/ul>/gi, '')
        .replace(/<ol[^>]*>\s*<\/ol>/gi, '')
        .replace(/(?:<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/p>\s*){2,}/gi, '<p><br></p>')
        .replace(/^(?:\s*<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/p>\s*)+/gi, '')
        .trim();
    };

    const currentDomPages = snapshotDomPages();
    const pagesHtml = currentDomPages.map((content, i) => {
      const sanitized = sanitizePrintHtml(content);
      return `
      <div class="a4-page-sheet" data-style="${style}">
        ${i === 0 ? accentHeader : ''}
        <div class="content">${sanitized}</div>
        <div class="page-footer-print">
          <span>Powered by Seekr <a href="https://seekr-v5am.onrender.com/" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: none;">https://seekr-v5am.onrender.com/</a></span>
          <span>Page ${i + 1} of ${currentDomPages.length}</span>
        </div>
      </div>
    `;
    }).join('');

    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${companyName ? `${companyName} Cover Letter` : 'Cover Letter'} - Seekr</title>
          <meta name="format-detection" content="telephone=no">
          <style>
            @page { 
              size: A4 portrait; 
              margin: 0; 
            }
            * { box-sizing: border-box; }
            html, body { 
              width: 210mm;
              margin: 0; 
              padding: 0;
              background: #ffffff;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            body { 
              ${fontStyle}
            }
            .a4-page-sheet {
              width: 210mm;
              height: 296mm;
              max-height: 296mm;
              padding: 24mm 22mm 18mm 22mm;
              box-sizing: border-box;
              page-break-after: always;
              break-after: page;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              position: relative;
              overflow: hidden;
            }
            .a4-page-sheet:last-child {
              page-break-after: avoid;
              break-after: avoid;
            }
            .content { 
              flex: 1;
              line-height: 1.7;
            }
            .content h1:empty,
            .content h2:empty,
            .content h3:empty,
            .content p:empty,
            .content blockquote:empty,
            .content ul:empty,
            .content ol:empty,
            .content li:empty {
              display: none !important;
              margin: 0 !important;
              padding: 0 !important;
              border: none !important;
              height: 0 !important;
            }
            .content p { 
              margin-top: 0;
              margin-bottom: 1.25em; 
              line-height: 1.7;
            }
            .content p:last-child {
              margin-bottom: 0;
            }
            .content h1 { font-size: 18pt; font-weight: bold; margin: 0.8em 0 0.3em; }
            .content h2 { font-size: 14pt; font-weight: bold; margin: 0.7em 0 0.3em; }
            .content h3 { font-size: 12pt; font-weight: bold; margin: 0.6em 0 0.25em; }
            .content blockquote { border-left: 3.5px solid #0068f9; padding-left: 12px; margin: 0.8em 0; font-style: italic; color: #334155; background-color: #f8fafc; border-radius: 0 4px 4px 0; padding-top: 4px; padding-bottom: 4px; }
            .content mark { background-color: #fef08a; padding: 0 2px; }
            .content a { color: #0068f9; text-decoration: underline; }
            .content ul { list-style-type: disc; margin-left: 1.5rem; margin-bottom: 0.85em; }
            .content ol { list-style-type: decimal; margin-left: 1.5rem; margin-bottom: 0.85em; }
            .page-footer-print {
              display: flex;
              justify-content: space-between;
              font-size: 8.5pt;
              color: #94a3b8;
              border-top: 1px solid #e2e8f0;
              padding-top: 3mm;
            }
            @media print {
              html, body {
                width: 210mm;
              }
            }
          </style>
        </head>
        <body data-studio="cover-letter" data-style="${style}" style="${fontStyle}">
          ${pagesHtml}
          <script>
            window.onload = function() {
              window.focus();
              window.print();
            };
            window.onafterprint = function() {
              window.close();
            };
          </script>
        </body>
      </html>
    `;

    triggerDirectPdfExport(fullHtml, {
      title: `Cover Letter - ${companyName || 'Application'}`,
      filename: `Cover_Letter_${(companyName || 'Document').replace(/\s+/g, '_')}.pdf`,
    });
  };

  const isAtBottomBoundary = (el: HTMLElement, nextRowNeeded: boolean = false): boolean => {
    // If scrollHeight strictly exceeds clientHeight + 2, content has already overflowed
    if (el.scrollHeight > el.clientHeight + 2) {
      return true;
    }

    const elRect = el.getBoundingClientRect();
    if (elRect.height <= 0) return false;

    let contentBottom = elRect.top;

    try {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rangeRect = range.getBoundingClientRect();
      if (rangeRect.height > 0) {
        contentBottom = Math.max(contentBottom, rangeRect.bottom);
      }
    } catch {
      // Ignore if range is empty
    }

    // Check last element child
    const lastChild = el.lastElementChild;
    if (lastChild) {
      const childRect = lastChild.getBoundingClientRect();
      if (childRect.height > 0 || childRect.bottom > 0) {
        contentBottom = Math.max(contentBottom, childRect.bottom);
      }
    }

    // Check current selection/caret
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const selRange = sel.getRangeAt(0);
      const selRect = selRange.getBoundingClientRect();
      if (selRect.bottom > 0) {
        contentBottom = Math.max(contentBottom, selRect.bottom);
      }
    }

    const spaceRemaining = elRect.bottom - contentBottom;

    if (nextRowNeeded) {
      // If we are requesting a new row / line break, check if at least ~18px remains
      return spaceRemaining < 18;
    }

    return spaceRemaining <= 2;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, pageIndex: number) => {
    e.stopPropagation();

    if (isDemo) {
      const isNav = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key) ||
        ((e.ctrlKey || e.metaKey) && ['c', 'a'].includes(e.key.toLowerCase()));
      if (!isNav) {
        e.preventDefault();
        toast.info('Demo Mode: Editing document content is prohibited in this view-only portfolio showcase.', { id: 'demo-edit' });
      }
      return;
    }

    // Undo: Ctrl+Z / Cmd+Z | Redo: Ctrl+Shift+Z / Cmd+Shift+Z / Ctrl+Y
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        handleRedo();
      } else {
        handleUndo();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      handleRedo();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleAddPage(pageIndex);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand('insertText', false, '    ');
      return;
    }
  };

  const { tabsHidden } = useWorkspaceTabsVisibility();

  const studioBody = (
    <div className={`bg-[#faf9f7] rounded-xl w-full flex flex-col overflow-hidden border border-[#efefef] ${
      embedded ? 'h-full min-h-0 flex-1 shadow-2xs' : 'max-w-6xl h-[92vh] shadow-2xl'
    }`}>
      
      {/* Header */}
      <CollapsibleTabsHeader hidden={embedded ? tabsHidden : false}>
      <div className="flex flex-wrap items-center justify-between px-3 sm:px-4 py-2.5 bg-white border-b border-[#efefef] shrink-0 gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#eef5ff] text-[#0068f9] flex items-center justify-center font-bold shrink-0">
            <FileText size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#121722] truncate">Cover Letter Studio</h2>
              <span className="px-2 py-0.5 rounded-[4px] text-[11px] font-bold bg-[#eef5ff] text-[#0068f9] shrink-0">
                Live Document
              </span>
            </div>
            <p className="text-xs text-[#777c86] flex items-center gap-1.5 flex-wrap">
              <span className="truncate max-w-[220px] sm:max-w-none">{companyName ? `Tailored for ${companyName}` : 'Custom cover letter'}</span>
              <span>•</span>
              <span>{wordCount} words</span>
              <span>•</span>
              <span>~{readTime} min read</span>
              <span>•</span>
              <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-[4px] text-[11px] shrink-0">
                {pages.length === 1 ? '1 A4 Page' : `${pages.length} A4 Pages`}
              </span>
              <span>•</span>
              <button
                type="button"
                onClick={handleManualSave}
                title={isDemo ? "Saving is prohibited in Demo Mode" : "Auto-saves automatically. Click to save immediately."}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[4px] text-[11px] font-medium transition-colors select-none ${
                  isDemo
                    ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                    : saveStatus === 'saving' 
                      ? 'bg-amber-50 text-amber-700 border border-amber-200/80 hover:bg-amber-100 cursor-pointer active:scale-95' 
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100/70 cursor-pointer active:scale-95'
                }`}
              >
                {isDemo ? (
                  <>
                    <Check size={11} className="text-zinc-400" />
                    <span>View-only (Demo)</span>
                  </>
                ) : saveStatus === 'saving' ? (
                  <>
                    <Loader2 size={11} className="animate-spin text-amber-600" />
                    <span>Auto-saving...</span>
                  </>
                ) : (
                  <>
                    <Check size={11} className="text-emerald-600" />
                    <span>Auto-saved</span>
                  </>
                )}
              </button>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:ml-auto max-w-full">
          {/* Typography preset pill selector */}
          <SlidingTabs<'modern' | 'classic' | 'executive'>
            value={(style === 'academic' ? 'classic' : style) as 'modern' | 'classic' | 'executive'}
            onChange={(nextStyle) => {
              if (isDemo) {
                toast.info('Demo Mode: Style preset is preview-only in this showcase.');
              }
              setStyle(nextStyle);
              onStyleChange?.(nextStyle);
              triggerAutoSave();
            }}
            tabClassName="px-3.5"
            items={[
              { id: 'modern', label: 'Modern' },
              { id: 'classic', label: 'Classic' },
              { id: 'executive', label: 'Executive' },
            ]}
          />

          <button 
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 h-[38px] px-4 bg-white border border-[#efefef] hover:bg-[#faf9f7] text-[#121722] text-[13px] font-semibold rounded-lg transition-colors shadow-2xs cursor-pointer"
          >
            {copied ? <Check size={14} className="text-[#0068f9]" /> : <Copy size={14} />}
            <span className={copied ? 'text-[#0068f9]' : ''}>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button 
            type="button"
            onClick={handlePrint}
            className={`inline-flex items-center justify-center gap-2 h-[38px] px-4 text-[13px] font-semibold rounded-lg transition-colors shadow-2xs ${
              isDemo
                ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 hover:bg-zinc-100 cursor-not-allowed'
                : 'bg-[#0068f9] text-white hover:bg-[#024bb1] cursor-pointer'
            }`}
            title={isDemo ? "Exporting PDF is prohibited in Demo Mode" : "Export PDF"}
          >
            <Printer size={15} className={isDemo ? "text-zinc-400" : "text-white"} />
            <span>Export PDF</span>
          </button>

          {!embedded && onClose && (
            <button 
              onClick={onClose}
              className="inline-flex items-center justify-center h-[38px] w-[38px] text-[#a5a5a5] hover:text-[#121722] hover:bg-[#efefef] rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>
      </CollapsibleTabsHeader>

      {/* Interactive Text Editor Toolbar */}
      <div className="w-full bg-[#fcfbfa] border-b border-[#efefef] py-1.5 px-3 flex justify-center shrink-0 z-20">
        <Toolbar
          className="relative w-auto flex items-center justify-center"
          textAlign={textAlign}
          activeButtons={activeButtons}
          onTextAlignChange={setTextAlign}
          onAction={handleToolbarAction}
        />
      </div>

      {/* Multi-Page Canvas Area: Renders real individual A4 page sheets */}
      <div className="flex-1 p-2.5 sm:p-4 overflow-y-auto flex flex-col items-center bg-[#f1f3f5] custom-scrollbar gap-3 sm:gap-4">
        {pages.map((_initialHtml, idx) => (
          <div 
            key={idx}
            onClick={() => setActivePageIndex(idx)}
            className={`w-full max-w-[794px] h-[1123px] max-h-[1123px] min-h-[1123px] bg-white shadow-md border ${
              activePageIndex === idx ? 'border-blue-400 ring-2 ring-blue-500/15' : 'border-[#e2e8f0]'
            } p-6 sm:px-12 sm:pt-6 sm:pb-5 relative rounded-xs flex flex-col justify-between overflow-hidden transition-[background-color,border-color,box-shadow]`}
          >
            {/* Top Sheet Header */}
            <div className="shrink-0 flex items-center justify-between text-[11px] text-slate-400 font-medium pb-2 mb-2 border-b border-slate-100 select-none">
              <div className="flex items-center gap-1.5 text-slate-500">
                <FileText size={13} className="text-[#0068f9]" />
                <span>Page {idx + 1} of {pages.length} (A4 • 210 × 297 mm)</span>
              </div>
              <div className="flex items-center gap-2">
                {pages.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemovePage(idx);
                    }}
                    title={isDemo ? "Deleting pages is prohibited in Demo Mode" : `Delete Page ${idx + 1}`}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] transition-colors ${
                      isDemo
                        ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed hover:bg-zinc-100'
                        : 'text-rose-600 hover:bg-rose-50 border border-rose-200 cursor-pointer'
                    }`}
                  >
                    <Trash2 size={11} className={isDemo ? "text-zinc-400" : "text-rose-600"} />
                    <span>Delete Page {idx + 1}</span>
                  </button>
                )}
                <span className="bg-[#f0f4ff] text-[#0068f9] font-bold px-2.5 py-0.5 rounded-[4px] text-[10px]">
                  Page {idx + 1}
                </span>
              </div>
            </div>

            {style === 'executive' && idx === 0 && (
              <div className="w-full h-1 bg-[#0068f9] rounded-full mb-3 shrink-0" />
            )}

            {/* Editable Canvas for this individual page */}
            <div
              ref={(el) => {
                pageRefs.current[idx] = el;
                if (el && (!el.innerHTML || el.innerHTML === '<p><br></p>')) {
                  const content = pagesContentRef.current[idx] || lastValidHtmlRef.current[idx] || pages[idx];
                  if (content) {
                    el.innerHTML = content;
                    lastValidHtmlRef.current[idx] = content;
                    pagesContentRef.current[idx] = content;
                  }
                }
              }}
              contentEditable={!isDemo}
              suppressContentEditableWarning
              onFocus={() => setActivePageIndex(idx)}
              onClick={(e) => handleEditorClick(e, idx)}
              onInput={() => handlePageInput(idx)}
              onPaste={(e) => handlePaste(e, idx)}
              onKeyUp={updateToolbarSelection}
              onMouseUp={updateToolbarSelection}
              onSelect={updateToolbarSelection}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`w-full flex-1 bg-transparent focus:outline-none text-[#121722] text-sm sm:text-base leading-relaxed rich-editor-content ${
                style === 'classic' ? 'font-serif' : style === 'executive' ? 'font-serif' : 'font-sans'
              }`}
              style={{
                minHeight: '940px',
                maxHeight: '975px'
              }}
              spellCheck="false"
            />

            {/* Bottom Sheet Footer */}
            <div className="shrink-0 mt-auto pt-3 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400 select-none">
              <div className="flex items-center gap-1.5 truncate max-w-[480px]">
                <span className="font-medium text-slate-500">Powered by Seekr</span>
                <a
                  href="https://seekr-v5am.onrender.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-[#0068f9] underline underline-offset-2 transition-colors truncate pointer-events-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  https://seekr-v5am.onrender.com/
                </a>
              </div>
              <span className="font-medium text-slate-500 shrink-0">
                Page {idx + 1} of {pages.length}
              </span>
            </div>
          </div>
        ))}

        {/* Bottom Append Page Action */}
        <button
          type="button"
          onClick={() => handleAddPage(pages.length - 1)}
          className={`my-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            isDemo
              ? 'text-zinc-400 border border-zinc-200 bg-zinc-100 cursor-not-allowed hover:bg-zinc-100'
              : 'text-[#121722] hover:text-[#0068f9] hover:bg-black/5 cursor-pointer'
          }`}
          title={isDemo ? "Adding pages is prohibited in Demo Mode" : "Add new page"}
        >
          <Plus size={15} className={isDemo ? "text-zinc-400" : ""} />
          <span>Add new page</span>
        </button>
      </div>

    </div>
  );

  if (embedded) {
    return studioBody;
  }

  return (
    <div className="fixed inset-0 bg-[#121722]/50 backdrop-blur-xs z-[300] flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      {studioBody}
    </div>
  );
}
