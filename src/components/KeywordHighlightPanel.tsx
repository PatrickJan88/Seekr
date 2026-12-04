import React, { useState, useMemo } from 'react';
import { CheckCircle2, AlertTriangle, Tag, Copy } from 'lucide-react';
import { MatchedKeyword, MissingKeyword, KeywordCategory } from '../types';
import { toast } from 'sonner';

interface KeywordHighlightPanelProps {
  matchedKeywords: MatchedKeyword[];
  missingKeywords: MissingKeyword[];
  keywordScore?: number;
  overallScore: number;
  className?: string;
}

const CATEGORIES: ('All' | KeywordCategory)[] = [
  'All',
  'Hard Skills',
  'Tools & Frameworks',
  'Domain Knowledge',
  'Soft Skills'
];

export function KeywordHighlightPanel({
  matchedKeywords = [],
  missingKeywords = [],
  keywordScore = 80,
  overallScore = 85,
  className = ''
}: KeywordHighlightPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | KeywordCategory>('All');

  const filteredMatched = useMemo(() => {
    return matchedKeywords.filter(k => selectedCategory === 'All' || k.category === selectedCategory);
  }, [matchedKeywords, selectedCategory]);

  const filteredMissing = useMemo(() => {
    return missingKeywords.filter(k => selectedCategory === 'All' || k.category === selectedCategory);
  }, [missingKeywords, selectedCategory]);

  const totalMatched = matchedKeywords.length;
  const totalMissing = missingKeywords.length;
  const totalKeywords = totalMatched + totalMissing;

  const copyKeyword = (kw: string) => {
    navigator.clipboard.writeText(kw);
    toast.success(`Copied "${kw}" to clipboard`);
  };

  return (
    <div className={`bg-white border border-[#efefef] rounded-xl p-5 sm:p-6 shadow-2xs space-y-4 ${className}`}>
      {/* Header & Match Score Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#efefef] pb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#e8f1ff] text-[#0068f9] flex items-center justify-center">
            <Tag size={16} />
          </div>
          <h4 className="text-sm font-bold text-[#121722]">
            Resume Scoring & Keyword Highlighting
          </h4>
        </div>

        {/* Score Summary */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-lg bg-[#faf9f7] border border-[#efefef] flex items-center gap-2">
            <span className="text-xs font-semibold text-[#777c86]">Keywords Matched:</span>
            <span className="text-xs font-bold text-[#0068f9]">{totalMatched}</span>
            <span className="text-xs text-[#777c86]">/ {totalKeywords}</span>
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 max-w-full">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`h-7 px-2.5 text-xs rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-[#121722] text-white shadow-2xs font-semibold'
                : 'bg-[#faf9f7] text-[#777c86] hover:bg-[#efefef] border border-[#efefef]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Matched and Missing Keywords */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Matched Keywords Box */}
        <div className="bg-[#faf9f7] border border-[#0068f9]/20 rounded-xl p-4.5 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-[#0068f9] shrink-0" />
            <h5 className="text-xs font-bold text-[#121722]">
              Matched in Resume ({filteredMatched.length})
            </h5>
          </div>

          {filteredMatched.length === 0 ? (
            <p className="text-xs text-[#777c86] italic py-2">No matched keywords found with current filter.</p>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              {filteredMatched.map((kw, idx) => (
                <div
                  key={idx}
                  onClick={() => copyKeyword(kw.keyword)}
                  title={kw.context || 'Matched keyword in CV'}
                  className="group px-2.5 py-1.5 bg-white border border-[#0068f9]/20 text-[#121722] rounded-lg text-xs flex items-center gap-1.5 hover:border-[#0068f9] hover:shadow-2xs transition-all cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0068f9] shrink-0"></span>
                  <span className="font-semibold text-xs">{kw.keyword}</span>
                  <span className="text-[10px] text-[#777c86] bg-[#f4f4f4] px-1.5 py-0.2 rounded-[4px] font-medium">
                    {kw.category}
                  </span>
                  <Copy size={11} className="text-[#a5a5a5] opacity-0 group-hover:opacity-100 transition-opacity ml-0.5" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Missing Keywords Box */}
        <div className="bg-[#faf9f7] border border-red-200/70 rounded-xl p-4.5 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-500 shrink-0" />
            <h5 className="text-xs font-bold text-[#121722]">
              Missing Keywords ({filteredMissing.length})
            </h5>
          </div>

          {filteredMissing.length === 0 ? (
            <p className="text-xs text-[#777c86] italic py-2">No missing keywords found for this selection.</p>
          ) : (
            <div className="space-y-2 pt-1">
              {filteredMissing.map((kw, idx) => (
                <div
                  key={idx}
                  className="p-2.5 bg-white border border-red-100 rounded-lg text-xs flex flex-col gap-1 hover:border-red-300 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0"></span>
                      <span className="font-bold text-xs text-[#121722]">{kw.keyword}</span>
                      <span className="text-[10px] text-[#777c86] bg-[#f4f4f4] px-1.5 py-0.2 rounded-[4px] font-medium">
                        {kw.category}
                      </span>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-[4px] ${
                      kw.importance === 'Critical'
                        ? 'bg-red-50 text-red-700 border border-red-200/60'
                        : 'bg-[#f4f4f4] text-[#555] border border-[#e5e5e5]'
                    }`}>
                      {kw.importance}
                    </span>
                  </div>
                  {kw.suggestion && (
                    <p className="text-xs text-[#555] pl-3.5 leading-relaxed">
                      {kw.suggestion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
