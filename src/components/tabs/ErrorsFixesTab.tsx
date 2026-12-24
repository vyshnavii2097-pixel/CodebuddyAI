import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Wrench,
} from 'lucide-react';
import { CodeIssue, SupportedLanguage } from '../../types/tutor';
import { CodeBlock } from '../CodeBlock';

interface ErrorsFixesTabProps {
  errorStatus: 'clean' | 'warnings_only' | 'errors_found';
  statusMessage: string;
  errors: CodeIssue[];
  language: SupportedLanguage;
  onSelectLine: (lineNumber: number | null) => void;
}

export const ErrorsFixesTab: React.FC<ErrorsFixesTabProps> = ({
  errorStatus,
  statusMessage,
  errors,
  language,
  onSelectLine,
}) => {
  const confirmedCount = errors.filter((e) => e.severity === 'error').length;
  const warningCount = errors.filter((e) => e.severity === 'warning').length;

  return (
    <div className="space-y-4 animate-panel-enter">
      {/* Status Banner */}
      {errorStatus === 'clean' || errors.length === 0 ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
          <CheckCircle2
            className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h4 className="font-display text-sm font-bold text-emerald-900">
              Clean Code — No Errors Detected
            </h4>
            <p className="mt-1 text-sm text-emerald-800 leading-relaxed">
              {statusMessage ||
                'Your code looks structurally sound with no syntax or runtime errors spotted.'}
            </p>
          </div>
        </div>
      ) : (
        <div
          className={`rounded-xl border p-4 flex items-start gap-3 ${
            confirmedCount > 0
              ? 'bg-rose-50 border-rose-200'
              : 'bg-amber-50 border-amber-200'
          }`}
        >
          {confirmedCount > 0 ? (
            <AlertOctagon
              className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          ) : (
            <AlertTriangle
              className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h4
                className={`font-display text-sm font-bold ${
                  confirmedCount > 0 ? 'text-rose-900' : 'text-amber-900'
                }`}
              >
                {confirmedCount > 0
                  ? `${confirmedCount} ${
                      confirmedCount === 1 ? 'Error' : 'Errors'
                    } Found`
                  : `${warningCount} ${
                      warningCount === 1 ? 'Possible Issue' : 'Possible Issues'
                    }`}
              </h4>
              {confirmedCount > 0 && warningCount > 0 && (
                <span className="text-xs font-medium text-amber-800">
                  · {warningCount}{' '}
                  {warningCount === 1 ? 'warning' : 'warnings'}
                </span>
              )}
            </div>
            <p
              className={`mt-1 text-sm leading-relaxed ${
                confirmedCount > 0 ? 'text-rose-800' : 'text-amber-800'
              }`}
            >
              {statusMessage}
            </p>
          </div>
        </div>
      )}

      {/* Individual Error / Warning Cards */}
      {errors.map((issue, idx) => {
        const isError = issue.severity === 'error';
        return (
          <div
            key={`${issue.errorName}-${issue.lineNumber}-${idx}`}
            className={`rounded-xl border p-5 space-y-4 ${
              isError
                ? 'bg-white border-rose-200'
                : 'bg-white border-amber-200'
            }`}
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                {isError ? (
                  <AlertOctagon
                    className="w-4 h-4 text-rose-600 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-4 h-4 text-amber-600 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`text-xs font-bold uppercase tracking-wide ${
                    isError ? 'text-rose-700' : 'text-amber-700'
                  }`}
                >
                  {isError ? 'Error' : 'Possible Issue'}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <h5 className="font-display text-base font-bold text-[#0F1035]">
                  {issue.errorName}
                </h5>
              </div>

              {issue.lineNumber > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectLine(issue.lineNumber)}
                  className="font-mono text-xs font-semibold tabular-nums text-violet-700 hover:text-violet-900 hover:underline cursor-pointer"
                >
                  Line {issue.lineNumber}
                </button>
              )}
            </div>

            {/* Why it occurs */}
            <div className="space-y-1">
              <h6 className="text-xs font-bold text-slate-500">
                Why this occurs
              </h6>
              <p className="text-sm text-slate-700 leading-relaxed">
                {issue.whyItOccurs}
              </p>
            </div>

            {/* How to fix it */}
            <div className="space-y-1">
              <h6 className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>How to fix it</span>
              </h6>
              <p className="text-sm text-slate-700 leading-relaxed">
                {issue.howToFix}
              </p>
            </div>

            {/* Corrected snippet */}
            {issue.correctedSnippet && issue.correctedSnippet.trim().length > 0 && (
              <div className="space-y-1.5">
                <h6 className="text-xs font-bold text-emerald-700">
                  Corrected code
                </h6>
                <CodeBlock
                  code={issue.correctedSnippet}
                  language={language}
                  theme="light"
                  showLineNumbers={false}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
