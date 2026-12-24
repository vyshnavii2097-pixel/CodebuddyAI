import React, { useState } from 'react';
import { ArrowRightLeft, Check, CheckCircle2, Copy } from 'lucide-react';
import { ImprovedCodeResult, SupportedLanguage } from '../../types/tutor';
import { CodeBlock } from '../CodeBlock';

interface ImprovedCodeTabProps {
  originalCode: string;
  improved: ImprovedCodeResult;
  language: SupportedLanguage;
  onApplyFix: (correctedCode: string) => void;
}

export const ImprovedCodeTab: React.FC<ImprovedCodeTabProps> = ({
  originalCode,
  improved,
  language,
  onApplyFix,
}) => {
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(improved.correctedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleApply = () => {
    onApplyFix(improved.correctedCode);
    setApplied(true);
    setTimeout(() => setApplied(false), 2000);
  };

  return (
    <div className="space-y-5 animate-panel-enter">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h4 className="font-display text-base font-bold text-[#0F1035]">
            {improved.hasCorrections
              ? 'Corrected & Safe Version'
              : 'Clean Version (Original Intent Preserved)'}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Preserves what your program is meant to do while fixing errors and edge cases.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Copied Code</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Code</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            {applied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Loaded in Editor</span>
              </>
            ) : (
              <>
                <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use in Editor</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-500">Original Code</div>
          <CodeBlock code={originalCode} language={language} theme="light" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-emerald-700">Corrected Code</div>
          <CodeBlock
            code={improved.correctedCode}
            language={language}
            theme="dark"
          />
        </div>
      </div>

      {/* Explanation of Changes */}
      {improved.explanationOfChanges.length > 0 && (
        <div className="rounded-xl bg-[#F8FAFF] border border-slate-200 p-4 space-y-2">
          <h5 className="font-display text-sm font-bold text-[#0F1035]">
            What changed and why
          </h5>
          <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
            {improved.explanationOfChanges.map((change, idx) => (
              <li key={idx} className="leading-relaxed">
                {change}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Why Correction Works */}
      {improved.whyCorrectionWorks && (
        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1">
          <h5 className="font-display text-sm font-bold text-emerald-900">
            Why this correction works
          </h5>
          <p className="text-sm text-emerald-900/90 leading-relaxed">
            {improved.whyCorrectionWorks}
          </p>
        </div>
      )}
    </div>
  );
};
