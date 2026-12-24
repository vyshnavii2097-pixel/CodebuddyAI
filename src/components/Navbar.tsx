import React from 'react';
import { CodeBuddyMascotIcon } from './CodeBuddyLogo';

interface NavbarProps {
  onExplainClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onExplainClick }) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single line, no subtitle or badge) */}
        <a
          href="#top"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded-lg py-1"
        >
          <CodeBuddyMascotIcon size={34} />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0F1035]">
            CodeBuddy <span className="text-violet-700">AI</span>
          </span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#top"
            className="hover:text-[#0F1035] transition-colors whitespace-nowrap shrink-0 py-1 hover:underline underline-offset-4 decoration-violet-500/60"
          >
            Overview
          </a>
          <a
            href="#studio"
            className="hover:text-[#0F1035] transition-colors whitespace-nowrap shrink-0 py-1 hover:underline underline-offset-4 decoration-violet-500/60"
          >
            Tutor Studio
          </a>
          <a
            href="#features"
            className="hover:text-[#0F1035] transition-colors whitespace-nowrap shrink-0 py-1 hover:underline underline-offset-4 decoration-violet-500/60"
          >
            Capabilities
          </a>
          <a
            href="#languages"
            className="hover:text-[#0F1035] transition-colors whitespace-nowrap shrink-0 py-1 hover:underline underline-offset-4 decoration-violet-500/60"
          >
            Languages
          </a>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExplainClick}
            className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#1E1B4B] via-[#5B21B6] to-[#6D28D9] hover:from-[#17153B] hover:to-[#5B21B6] rounded-xl shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
          >
            Explain My Code
          </button>
        </div>
      </div>
    </header>
  );
};
