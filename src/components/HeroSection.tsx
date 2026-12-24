import React from 'react';
import {
  AlertOctagon,
  ArrowRight,
  BookOpen,
  Bug,
  CheckCircle2,
  Code2,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { SupportedLanguage } from '../types/tutor';
import { SUPPORTED_LANGUAGES } from '../data/samples';

interface HeroSectionProps {
  onGetStarted: () => void;
  onExplainDemo: () => void;
  onSelectLanguageSample: (lang: SupportedLanguage) => void;
}

const LANGUAGE_DESCRIPTIONS: Record<SupportedLanguage, string> = {
  Python: 'Indentation, variables, loops, and clean beginner syntax.',
  Java: 'Classes, types, arrays, and common boundary checks.',
  C: 'Pointers, memory initialization, and foundational control flow.',
  'C++': 'Standard I/O streams, loops, conditionals, and strong typing.',
  JavaScript: 'Functions, dynamic types, equality traps, and logic.',
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  onGetStarted,
  onExplainDemo,
  onSelectLanguageSample,
}) => {
  return (
    <div id="top">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFF] to-[#F3F0FF]/55 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-semibold tracking-wide text-violet-700 mb-3">
                Don&apos;t just run code. Understand it.
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[#0F1035] leading-[1.1] max-w-2xl [text-wrap:balance]">
                Understand Code Like Never Before.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Your personal AI coding tutor that explains, detects, corrects and
                teaches. Paste any beginner snippet to read line-by-line explanations,
                catch hidden bugs, and master core concepts in plain English.
              </p>

              {/* CTA Row */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExplainDemo}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-[#1E1B4B] via-[#5B21B6] to-[#6D28D9] hover:from-[#17153B] hover:to-[#5B21B6] rounded-xl shadow-md shadow-violet-900/15 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Explain My Code</span>
                </button>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-[#0F1035] bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 text-violet-700" aria-hidden="true" />
                </button>
              </div>

              {/* Clean unboxed metadata strip */}
              <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-500">
                <span className="font-medium text-slate-700">Supported languages:</span>
                {SUPPORTED_LANGUAGES.map((lang, idx) => (
                  <React.Fragment key={lang}>
                    <button
                      type="button"
                      onClick={() => onSelectLanguageSample(lang)}
                      className="font-medium text-slate-700 hover:text-violet-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {lang}
                    </button>
                    {idx < SUPPORTED_LANGUAGES.length - 1 && (
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Right Modern Coding Illustration Card */}
            <div className="lg:col-span-5 flex items-center">
              <div className="w-full rounded-2xl bg-gradient-to-br from-[#0F1035] via-[#1E1B4B] to-[#3B1D7A] p-5 shadow-xl shadow-indigo-950/15 border border-indigo-900/40 text-white">
                {/* Code Window Header */}
                <div className="flex items-center justify-between pb-3.5 border-b border-white/10 text-xs text-indigo-200">
                  <div className="flex items-center gap-2 font-mono">
                    <Code2 className="w-4 h-4 text-violet-300" aria-hidden="true" />
                    <span>lesson_01.py</span>
                  </div>
                  <span className="font-medium text-violet-200">Python · Beginner</span>
                </div>

                {/* Illustrated Code Snippet */}
                <div className="mt-4 rounded-xl bg-[#0B0E24] border border-white/10 p-4 font-mono text-[13px] leading-6 space-y-1">
                  <div className="flex gap-3">
                    <span className="text-slate-500 select-none tabular-nums w-4 text-right">1</span>
                    <span>
                      <span className="text-slate-100">a</span>{' '}
                      <span className="text-indigo-300">=</span>{' '}
                      <span className="text-amber-300">10</span>
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-slate-500 select-none tabular-nums w-4 text-right">2</span>
                    <span>
                      <span className="text-slate-100">b</span>{' '}
                      <span className="text-indigo-300">=</span>{' '}
                      <span className="text-amber-300">0</span>
                    </span>
                  </div>
                  <div className="flex gap-3 bg-rose-500/15 -mx-4 px-4 py-0.5">
                    <span className="text-rose-300 select-none tabular-nums w-4 text-right font-semibold">3</span>
                    <span>
                      <span className="text-slate-100">result</span>{' '}
                      <span className="text-indigo-300">=</span>{' '}
                      <span className="text-slate-100">a</span>{' '}
                      <span className="text-indigo-300">/</span>{' '}
                      <span className="text-slate-100">b</span>
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-slate-500 select-none tabular-nums w-4 text-right">4</span>
                    <span>
                      <span className="text-sky-300">print</span>
                      <span className="text-slate-300">(</span>
                      <span className="text-slate-100">result</span>
                      <span className="text-slate-300">)</span>
                    </span>
                  </div>
                </div>

                {/* Tutor Insight Callouts */}
                <div className="mt-4 space-y-2.5">
                  <div className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-3 flex items-start gap-2.5">
                    <AlertOctagon className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-xs leading-relaxed">
                      <span className="font-semibold text-white">Line 3 · ZeroDivisionError: </span>
                      <span className="text-indigo-100/90">
                        Dividing by zero stops your program. Guard with an{' '}
                        <code className="font-mono text-violet-200">if b != 0</code> check first.
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/25 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-emerald-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                      <span>Safe fix &amp; 4 concept lessons ready below</span>
                    </div>
                    <span className="font-mono text-emerald-200 whitespace-nowrap shrink-0">
                      5 Tabs
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Languages & Capabilities Band */}
      <section className="py-12 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Supported Languages Section */}
          <div id="languages" className="scroll-mt-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1035]">
                  Supported Languages
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
                  Pick any language below to load a starter example directly into the Tutor Studio.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onSelectLanguageSample(lang)}
                  className="text-left p-4 rounded-xl bg-[#F8FAFF] hover:bg-[#F3F0FF] border border-slate-200 hover:border-violet-300 transition-colors duration-150 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-[#0F1035] group-hover:text-violet-800">
                      {lang}
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-slate-400 group-hover:text-violet-600 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {LANGUAGE_DESCRIPTIONS[lang]}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Capabilities Section (Below Languages) */}
          <div id="features" className="mt-10 pt-10 border-t border-slate-200/80 scroll-mt-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1035]">
                  Built to turn confusion into clarity
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
                  Every submission gives you five structured learning views—not just a generic answer.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Marquee Wide Card */}
              <div className="md:col-span-7 rounded-2xl bg-[#F8FAFF] border border-slate-200 p-6 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center mb-4">
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0F1035]">
                    01. Line-by-Line English Explanations
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-xl">
                    See exactly what each line does in simple everyday English. Variables, loops,
                    conditionals, and output statements are unpacked one row at a time with
                    relatable examples.
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-200/80 font-mono text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>Line 03 · result = a / b</span>
                  <span className="text-slate-300" aria-hidden="true">/</span>
                  <span className="text-violet-700 font-sans font-medium">
                    Divides variable a by b and stores the answer in result
                  </span>
                </div>
              </div>

              {/* Error Detection Card */}
              <div className="md:col-span-5 rounded-2xl bg-white border border-slate-200 p-6">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                  <Bug className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0F1035]">
                  02. Honest Error Detection
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Separates confirmed syntax and runtime crashes from potential warnings, explains
                  why they happen, and never invents fake bugs on clean code.
                </p>
              </div>

              {/* Safe Correction Card */}
              <div className="md:col-span-5 rounded-2xl bg-white border border-slate-200 p-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0F1035]">
                  03. Safe Corrections &amp; Analogies
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Compare your original program side-by-side with corrected code, apply fixes in
                  one click, and learn the underlying concepts with real-world analogies.
                </p>
              </div>

              {/* Interactive Tutor Chat Card */}
              <div className="md:col-span-7 rounded-2xl bg-gradient-to-br from-[#0F1035] to-[#2E1065] text-white p-6 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white/10 text-violet-200 flex items-center justify-center mb-4">
                    <MessageSquareText className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">
                    04. Ask CodeBuddy Anything
                  </h3>
                  <p className="mt-2 text-sm text-indigo-100/90 leading-relaxed max-w-xl">
                    Still unsure why a loop runs or how an <code className="font-mono text-violet-200">if</code> guard stops a crash? Ask follow-up questions in the built-in tutor chat—CodeBuddy remembers your exact code and analysis.
                  </p>
                </div>
                <p className="mt-5 text-xs text-violet-200/90">
                  Try asking: &ldquo;Explain this code more simply&rdquo; or &ldquo;Give me another example&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
