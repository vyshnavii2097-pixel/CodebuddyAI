import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  FileCode2,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CodeIssue, SupportedLanguage } from '../types/tutor';
import { CODE_SAMPLES, CodeSample, SUPPORTED_LANGUAGES } from '../data/samples';
import { DARK_TOKEN_CLASSES, tokenizeLine } from '../utils/syntaxHighlight';

interface CodeEditorPaneProps {
  language: SupportedLanguage;
  code: string;
  isAnalyzing: boolean;
  validationError: string | null;
  issues: CodeIssue[];
  activeLine: number | null;
  editorRef: React.RefObject<HTMLTextAreaElement | null>;
  onLanguageChange: (language: SupportedLanguage) => void;
  onCodeChange: (code: string) => void;
  onLoadSample: (sample: CodeSample) => void;
  onClear: () => void;
  onAnalyze: () => void;
}

export const CodeEditorPane: React.FC<CodeEditorPaneProps> = ({
  language,
  code,
  isAnalyzing,
  validationError,
  issues,
  activeLine,
  editorRef,
  onLanguageChange,
  onCodeChange,
  onLoadSample,
  onClear,
  onAnalyze,
}) => {
  const [copied, setCopied] = useState(false);
  const [sampleMenuOpen, setSampleMenuOpen] = useState(false);
  const highlightRef = useRef<HTMLDivElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lines = code.split(/\r?\n/);
  const lineCount = Math.max(lines.length, 1);

  const issueByLine = new Map<number, 'error' | 'warning'>();
  for (const issue of issues) {
    if (issue.lineNumber > 0) {
      const existing = issueByLine.get(issue.lineNumber);
      if (existing !== 'error') {
        issueByLine.set(issue.lineNumber, issue.severity);
      }
    }
  }

  const handleScroll = () => {
    const textarea = editorRef.current;
    if (!textarea) return;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = textarea.scrollTop;
      highlightRef.current.scrollLeft = textarea.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = textarea.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const indent = language === 'Python' ? '    ' : '  ';
      const nextValue = code.slice(0, start) + indent + code.slice(end);
      onCodeChange(nextValue);
      requestAnimationFrame(() => {
        target.selectionStart = start + indent.length;
        target.selectionEnd = start + indent.length;
      });
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isAnalyzing) {
        onAnalyze();
      }
    }
  };

  const handleCopy = async () => {
    if (!code.trim()) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col overflow-hidden">
      {/* Top Language & Actions Toolbar */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
        {/* Language Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Programming language"
          className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto max-w-full"
        >
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = language === lang;
            return (
              <button
                key={lang}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onLanguageChange(lang)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                  active
                    ? 'bg-[#0F1035] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0F1035] hover:bg-white/60'
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        {/* Utility Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Load Sample Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSampleMenuOpen((prev) => !prev)}
              aria-expanded={sampleMenuOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-violet-800 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
            >
              <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Load Sample</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {sampleMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setSampleMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-slate-200 shadow-lg z-20 py-1.5 overflow-hidden">
                  <div className="px-3 py-1.5 text-xs font-semibold text-slate-500 border-b border-slate-100">
                    Choose a beginner example
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {CODE_SAMPLES.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => {
                          onLoadSample(sample);
                          setSampleMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-violet-50/70 transition-colors cursor-pointer flex items-start justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#0F1035]">
                            {sample.title}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {sample.subtitle}
                          </div>
                        </div>
                        <span className="text-xs font-mono font-medium text-violet-700 shrink-0">
                          {sample.language}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            disabled={!code.trim()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 disabled:opacity-40 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={!code}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-rose-700 bg-white hover:bg-rose-50 disabled:opacity-40 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Synchronized Dark Navy Syntax-Highlighted Editor */}
      <div className="relative flex bg-[#0F132E] text-slate-100 h-[360px] sm:h-[420px] font-mono text-[14px] leading-6">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-12 shrink-0 py-4 bg-[#0B0E24] border-r border-indigo-950/80 overflow-hidden select-none text-right"
        >
          {Array.from({ length: lineCount }, (_, idx) => {
            const lineNum = idx + 1;
            const severity = issueByLine.get(lineNum);
            const isSelected = activeLine === lineNum;
            let rowClass = 'text-slate-500';
            if (severity === 'error') {
              rowClass = 'bg-rose-500/20 text-rose-300 font-semibold';
            } else if (severity === 'warning') {
              rowClass = 'bg-amber-500/20 text-amber-300 font-semibold';
            } else if (isSelected) {
              rowClass = 'bg-violet-500/25 text-violet-200 font-semibold';
            }

            return (
              <div key={lineNum} className={`px-3 tabular-nums ${rowClass}`}>
                {lineNum}
              </div>
            );
          })}
        </div>

        {/* Highlight + Editable Textarea Stack */}
        <div className="relative flex-1 overflow-hidden">
          {/* Syntax Highlighted Backdrop */}
          <div
            ref={highlightRef}
            aria-hidden="true"
            className="absolute inset-0 py-4 px-4 overflow-hidden pointer-events-none whitespace-pre"
          >
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const severity = issueByLine.get(lineNum);
              const isSelected = activeLine === lineNum;
              const tokens = tokenizeLine(line, language);

              let lineBg = '';
              if (severity === 'error') {
                lineBg = 'bg-rose-500/12';
              } else if (severity === 'warning') {
                lineBg = 'bg-amber-500/12';
              } else if (isSelected) {
                lineBg = 'bg-violet-500/15';
              }

              return (
                <div key={lineNum} className={`min-h-[24px] -mx-4 px-4 ${lineBg}`}>
                  {tokens.length === 0 ? (
                    '\u00A0'
                  ) : (
                    tokens.map((tok, tIdx) => (
                      <span key={tIdx} className={DARK_TOKEN_CLASSES[tok.type]}>
                        {tok.value}
                      </span>
                    ))
                  )}
                </div>
              );
            })}
          </div>

          {/* Transparent Editable Textarea */}
          <textarea
            ref={editorRef}
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label={`${language} code editor`}
            placeholder={`Paste or type your ${language} code here...`}
            className="relative z-10 w-full h-full py-4 px-4 bg-transparent text-transparent caret-violet-300 placeholder:text-slate-400 resize-none focus:outline-none code-scroll overflow-auto whitespace-pre font-mono text-[14px] leading-6 selection:bg-violet-500/35"
          />
        </div>
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div
          role="alert"
          className="px-4 py-2.5 bg-rose-50 border-t border-rose-200 flex items-center gap-2 text-xs sm:text-sm text-rose-700 font-medium"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Footer Metadata & Primary Explain Button */}
      <div className="px-4 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
          <span>{language}</span>
          <span aria-hidden="true">·</span>
          <span>
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline">Ctrl/Cmd + Enter to explain</span>
        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#1E1B4B] via-[#5B21B6] to-[#6D28D9] hover:from-[#17153B] hover:to-[#5B21B6] disabled:opacity-70 rounded-xl shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Analyzing Code...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Explain My Code</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
