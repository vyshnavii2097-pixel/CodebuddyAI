import React, { useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  ListTree,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  AnalysisResult,
  ChatMessage,
  DifficultyLevel,
  ResultTab,
  SupportedLanguage,
} from '../types/tutor';
import { CodeBuddyMascotIcon } from './CodeBuddyLogo';
import { CodeExplanationTab } from './tabs/CodeExplanationTab';
import { ErrorsFixesTab } from './tabs/ErrorsFixesTab';
import { ImprovedCodeTab } from './tabs/ImprovedCodeTab';
import { LearnConceptsTab } from './tabs/LearnConceptsTab';
import { AskCodeBuddyTab } from './tabs/AskCodeBuddyTab';

interface ResultsDashboardProps {
  language: SupportedLanguage;
  submittedCode: string;
  analysis: AnalysisResult | null;
  isAnalyzing: boolean;
  apiError: string | null;
  activeTab: ResultTab;
  activeLine: number | null;
  chatMessages: ChatMessage[];
  isChatStreaming: boolean;
  onTabChange: (tab: ResultTab) => void;
  onSelectLine: (lineNumber: number | null) => void;
  onApplyFix: (correctedCode: string) => void;
  onSendChat: (question: string) => void;
  onRunAnalysis: () => void;
}

const DIFFICULTY_STYLES: Record<
  DifficultyLevel,
  { text: string; bg: string; border: string }
> = {
  Beginner: {
    text: 'text-emerald-800',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  Intermediate: {
    text: 'text-indigo-800',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
  },
  Advanced: {
    text: 'text-violet-900',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
  },
};

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  language,
  submittedCode,
  analysis,
  isAnalyzing,
  apiError,
  activeTab,
  activeLine,
  chatMessages,
  isChatStreaming,
  onTabChange,
  onSelectLine,
  onApplyFix,
  onSendChat,
  onRunAnalysis,
}) => {
  const [copiedExplanation, setCopiedExplanation] = useState(false);

  const handleCopyExplanation = async () => {
    if (!analysis) return;
    const text = [
      `CodeBuddy AI — ${language} Explanation (${analysis.difficulty})`,
      '',
      `Summary: ${analysis.summary}`,
      '',
      'Line-by-Line Explanation:',
      ...analysis.lineByLine.map(
        (item) =>
          `Line ${item.lineNumber}: ${item.originalCode}\n  -> ${item.simpleExplanation}`
      ),
      '',
      analysis.errors.length > 0
        ? `Issues Found (${analysis.errors.length}):\n` +
          analysis.errors
            .map(
              (err) =>
                `- ${err.errorName}${err.lineNumber > 0 ? ` (Line ${err.lineNumber})` : ''}: ${err.whyItOccurs} Fix: ${err.howToFix}`
            )
            .join('\n')
        : 'Errors: No errors detected.',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedExplanation(true);
      setTimeout(() => setCopiedExplanation(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  // 1. Loading State
  if (isAnalyzing) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 min-h-[520px] flex flex-col items-center justify-center text-center">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-violet-100/80 flex items-center justify-center animate-pulse">
            <CodeBuddyMascotIcon size={56} />
          </div>
        </div>
        <h3 className="mt-5 font-display text-lg font-bold text-[#0F1035]">
          CodeBuddy is reading your {language} code...
        </h3>
        <p className="mt-2 text-sm text-slate-600 max-w-sm leading-relaxed">
          Breaking down every line in simple English, checking for bugs, preparing safe
          corrections, and gathering beginner concepts.
        </p>

        <div className="mt-6 w-full max-w-xs space-y-2.5 text-left">
          {[
            'Tracing line-by-line logic',
            'Checking syntax and runtime edge cases',
            'Preparing beginner concepts and analogies',
          ].map((stepLabel) => (
            <div
              key={stepLabel}
              className="flex items-center gap-2.5 text-xs font-medium text-slate-600 bg-[#F8FAFF] border border-slate-200/80 rounded-lg px-3 py-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-600 shrink-0" />
              <span>{stepLabel}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. API Error State
  if (apiError) {
    return (
      <div className="rounded-2xl bg-white border border-rose-200 shadow-sm p-8 min-h-[520px] flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
          <AlertCircle className="w-6 h-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-lg font-bold text-[#0F1035]">
          Unable to complete analysis
        </h3>
        <p className="mt-2 text-sm text-slate-600 max-w-md leading-relaxed">
          {apiError}
        </p>
        <button
          type="button"
          onClick={onRunAnalysis}
          className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-xl transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  // 3. Initial Empty / Ready State
  if (!analysis) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 min-h-[520px] flex flex-col items-center justify-center text-center">
        <CodeBuddyMascotIcon size={68} />
        <h3 className="mt-4 font-display text-xl font-bold text-[#0F1035]">
          Ready when you are
        </h3>
        <p className="mt-2 text-sm text-slate-600 max-w-md leading-relaxed">
          We preloaded a beginner Python example on the left. Click{' '}
          <strong className="font-semibold text-[#0F1035]">Explain My Code</strong>{' '}
          to inspect the line-by-line guide, spot the hidden bug, and learn the concepts.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg text-left">
          {[
            {
              title: '1. Code Explanation',
              desc: 'Every line translated into plain English.',
            },
            {
              title: '2. Errors & Fixes',
              desc: 'Clear bug diagnostics and repair steps.',
            },
            {
              title: '3. Improved Code',
              desc: 'Safe corrected code ready to copy.',
            },
            {
              title: '4. Concepts & Chat',
              desc: 'Real-world analogies plus Q&A.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-[#F8FAFF] border border-slate-200/80 p-3.5"
            >
              <div className="text-xs font-bold text-[#0F1035]">{item.title}</div>
              <div className="text-xs text-slate-600 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onRunAnalysis}
          className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#1E1B4B] via-[#5B21B6] to-[#6D28D9] hover:from-[#17153B] hover:to-[#5B21B6] rounded-xl shadow-sm transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Explain My Code Now</span>
        </button>
      </div>
    );
  }

  // 4. Populated 5-Tab Results Dashboard
  const diffStyle = DIFFICULTY_STYLES[analysis.difficulty];
  const issueCount = analysis.errors.length;

  const tabs: Array<{
    id: ResultTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    {
      id: 'explanation',
      label: 'Code Explanation',
      icon: <ListTree className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'errors',
      label: 'Errors & Fixes',
      icon: <AlertOctagon className="w-4 h-4" aria-hidden="true" />,
      count: issueCount,
    },
    {
      id: 'improved',
      label: 'Improved Code',
      icon: <Wrench className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'concepts',
      label: 'Learn Concepts',
      icon: <BookOpen className="w-4 h-4" aria-hidden="true" />,
    },
    {
      id: 'chat',
      label: 'Ask CodeBuddy',
      icon: <MessageSquareText className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col overflow-hidden">
      {/* Analysis Overview Header */}
      <div className="p-5 bg-gradient-to-r from-[#F8FAFF] to-[#F3F0FF]/55 border-b border-slate-200 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 flex-1 min-w-[220px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
              {/* Difficulty Indicator */}
              <span
                className={`inline-flex items-center gap-1.5 font-semibold px-2.5 py-0.5 rounded-md border ${diffStyle.bg} ${diffStyle.text} ${diffStyle.border}`}
              >
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{analysis.difficulty} Level</span>
              </span>

              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>

              {/* Issue Summary Status (Color + Icon + Text) */}
              {issueCount === 0 ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>No errors detected</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700">
                  <AlertOctagon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    {issueCount} {issueCount === 1 ? 'issue' : 'issues'} detected
                  </span>
                </span>
              )}

              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-500 hidden sm:inline">
                {analysis.difficultyReason}
              </span>
            </div>

            <p className="text-sm sm:text-base font-medium text-[#0F1035] leading-relaxed pt-1">
              {analysis.summary}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyExplanation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            {copiedExplanation ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Copied Explanation</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Explanation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 5 Organized Navigation Tabs */}
      <div
        role="tablist"
        aria-label="CodeBuddy AI Analysis Tabs"
        className="px-3 pt-2.5 bg-slate-50/70 border-b border-slate-200 flex items-center gap-1 overflow-x-auto"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl border-b-2 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                isActive
                  ? 'bg-white text-violet-800 border-violet-700'
                  : 'border-transparent text-slate-600 hover:text-[#0F1035] hover:bg-white/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span
                  className={`tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Viewport */}
      <div className="p-5 flex-1 bg-white">
        {activeTab === 'explanation' && (
          <CodeExplanationTab
            lines={analysis.lineByLine}
            language={language}
            activeLine={activeLine}
            onSelectLine={onSelectLine}
          />
        )}

        {activeTab === 'errors' && (
          <ErrorsFixesTab
            errorStatus={analysis.errorStatus}
            statusMessage={analysis.statusMessage}
            errors={analysis.errors}
            language={language}
            onSelectLine={onSelectLine}
          />
        )}

        {activeTab === 'improved' && (
          <ImprovedCodeTab
            originalCode={submittedCode}
            improved={analysis.improvedCode}
            language={language}
            onApplyFix={onApplyFix}
          />
        )}

        {activeTab === 'concepts' && (
          <LearnConceptsTab concepts={analysis.concepts} language={language} />
        )}

        {activeTab === 'chat' && (
          <AskCodeBuddyTab
            messages={chatMessages}
            isStreaming={isChatStreaming}
            hasErrors={analysis.errors.length > 0}
            language={language}
            onSendMessage={onSendChat}
          />
        )}
      </div>
    </div>
  );
};
