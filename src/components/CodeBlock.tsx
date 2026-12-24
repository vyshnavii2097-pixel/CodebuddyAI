import React from 'react';
import { SupportedLanguage } from '../types/tutor';
import {
  DARK_TOKEN_CLASSES,
  LIGHT_TOKEN_CLASSES,
  tokenizeLine,
} from '../utils/syntaxHighlight';

interface CodeBlockProps {
  code: string;
  language: SupportedLanguage;
  theme?: 'light' | 'dark';
  showLineNumbers?: boolean;
  highlightLines?: number[];
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language,
  theme = 'light',
  showLineNumbers = true,
  highlightLines = [],
  className = '',
}) => {
  const lines = code.split(/\r?\n/);
  const tokenMap = theme === 'dark' ? DARK_TOKEN_CLASSES : LIGHT_TOKEN_CLASSES;
  const highlightSet = new Set(highlightLines);

  return (
    <div
      className={`font-mono text-[13px] leading-6 overflow-x-auto code-scroll rounded-xl border ${
        theme === 'dark'
          ? 'bg-[#0F132E] border-indigo-950 text-slate-100'
          : 'bg-slate-50/80 border-slate-200 text-slate-800'
      } ${className}`}
    >
      <div className="py-3 min-w-max">
        {lines.map((line, index) => {
          const lineNum = index + 1;
          const isHighlighted = highlightSet.has(lineNum);
          const tokens = tokenizeLine(line, language);

          return (
            <div
              key={lineNum}
              className={`flex px-4 ${
                isHighlighted
                  ? theme === 'dark'
                    ? 'bg-violet-500/20'
                    : 'bg-violet-100/70'
                  : ''
              }`}
            >
              {showLineNumbers && (
                <span
                  className={`select-none w-8 shrink-0 pr-4 text-right tabular-nums ${
                    theme === 'dark' ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {lineNum}
                </span>
              )}
              <span className="whitespace-pre">
                {tokens.length === 0 ? (
                  '\u00A0'
                ) : (
                  tokens.map((tok, tIdx) => (
                    <span key={tIdx} className={tokenMap[tok.type]}>
                      {tok.value}
                    </span>
                  ))
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
