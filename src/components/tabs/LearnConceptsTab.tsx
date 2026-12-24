import React from 'react';
import { BookOpen, Compass } from 'lucide-react';
import { ConceptCard, SupportedLanguage } from '../../types/tutor';
import { CodeBlock } from '../CodeBlock';

interface LearnConceptsTabProps {
  concepts: ConceptCard[];
  language: SupportedLanguage;
}

export const LearnConceptsTab: React.FC<LearnConceptsTabProps> = ({
  concepts,
  language,
}) => {
  if (concepts.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        No concepts were extracted for this snippet.
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-panel-enter">
      <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
        <span>Concepts spotted automatically in your {language} program</span>
        <span className="tabular-nums">{concepts.length} concepts</span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {concepts.map((concept, idx) => (
          <article
            key={`${concept.name}-${idx}`}
            className="rounded-xl bg-white border border-slate-200 p-5 space-y-3.5"
          >
            {/* Header with clean unboxed metadata */}
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BookOpen
                  className="w-4 h-4 text-violet-700 shrink-0"
                  aria-hidden="true"
                />
                <h4 className="font-display text-base font-bold text-[#0F1035]">
                  {concept.name}
                </h4>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {concept.category}
              </span>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {concept.simpleExplanation}
            </p>

            {/* Real-World Analogy */}
            <div className="rounded-xl bg-[#F3F0FF]/65 border border-violet-200/70 px-4 py-3 flex items-start gap-2.5">
              <Compass
                className="w-4 h-4 text-violet-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm text-[#1E1B4B] leading-relaxed">
                <span className="font-semibold">Real-world analogy: </span>
                {concept.realWorldAnalogy}
              </div>
            </div>

            {/* Code Example */}
            {concept.codeExample && concept.codeExample.trim().length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-500">
                  Simple {language} example
                </div>
                <CodeBlock
                  code={concept.codeExample}
                  language={language}
                  theme="light"
                  showLineNumbers={false}
                />
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};
