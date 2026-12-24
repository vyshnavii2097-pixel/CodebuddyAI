import React from 'react';
import { Lightbulb } from 'lucide-react';
import { LineExplanation, SupportedLanguage } from '../../types/tutor';
import { LIGHT_TOKEN_CLASSES, tokenizeLine } from '../../utils/syntaxHighlight';

interface CodeExplanationTabProps {
  lines: LineExplanation[];
  language: SupportedLanguage;
  activeLine: number | null;
  onSelectLine: (lineNumber: number | null) => void;
}

export const CodeExplanationTab: React.FC<CodeExplanationTabProps> = ({
  lines,
  language,
  activeLine,
  onSelectLine,
}) => {
  if (lines.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        No line-by-line breakdown was returned for this snippet.
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-panel-enter">
      <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
        <span>Click any line card to highlight it in the editor.</span>
        <span className="tabular-nums">{lines.length} lines explained</span>
      </div>

      <div className="space-y-3">
        {lines.map((item) => {
          const isSelected = activeLine === item.lineNumber;
          const tokens = tokenizeLine(item.originalCode, language);

          return (
            <button
              key={`${item.lineNumber}-${item.originalCode}`}
              type="button"
              onClick={() =>
                onSelectLine(isSelected ? null : item.lineNumber)
              }
              className={`w-full text-left rounded-xl border p-4 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${
                isSelected
                  ? 'bg-violet-50/70 border-violet-300 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-violet-200 hover:bg-[#F8FAFF]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                {/* Line number */}
                <div className="flex items-center gap-2 shrink-0 sm:w-16">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums px-2 py-1 rounded-md ${
                      isSelected
                        ? 'bg-violet-700 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Line {item.lineNumber}
                  </span>
                </div>

                {/* Code + Explanation */}
                <div className="flex-1 min-w-0 space-y-2.5">
                  <div className="font-mono text-[13px] leading-5 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 overflow-x-auto whitespace-pre">
                    {tokens.length === 0
                      ? '\u00A0'
                      : tokens.map((tok, idx) => (
                          <span
                            key={idx}
                            className={LIGHT_TOKEN_CLASSES[tok.type]}
                          >
                            {tok.value}
                          </span>
                        ))}
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {item.simpleExplanation}
                  </p>

                  {item.example && item.example.trim().length > 0 && (
                    <div className="flex items-start gap-2 text-xs text-slate-600 bg-[#F8FAFF] border border-slate-200/70 rounded-lg px-3 py-2">
                      <Lightbulb
                        className="w-3.5 h-3.5 text-violet-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[#0F1035]">
                          Example:{' '}
                        </strong>
                        {item.example}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
