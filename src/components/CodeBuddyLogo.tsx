import React from 'react';

interface CodeBuddyLogoProps {
  size?: number;
  className?: string;
}

export const CodeBuddyMascotIcon: React.FC<CodeBuddyLogoProps> = ({
  size = 36,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft lavender halo */}
      <circle cx="32" cy="34" r="28" fill="#EDE9FE" />
      {/* Antenna */}
      <line x1="32" y1="15" x2="32" y2="8" stroke="#1E1B4B" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="32" cy="7" r="4" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2.2" />
      {/* Side headphones */}
      <rect x="6" y="27" width="8" height="16" rx="4" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2.2" />
      <rect x="50" y="27" width="8" height="16" rx="4" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2.2" />
      {/* Robot head */}
      <rect
        x="11"
        y="16"
        width="42"
        height="36"
        rx="16"
        fill="#FFFFFF"
        stroke="#1E1B4B"
        strokeWidth="2.6"
      />
      {/* Dark navy visor */}
      <rect x="16" y="22" width="32" height="24" rx="11" fill="#0F1035" />
      {/* Happy curved eyes */}
      <path
        d="M22 33C23.2 30.2 26.8 30.2 28 33"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M36 33C37.2 30.2 40.8 30.2 42 33"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Friendly smile */}
      <path
        d="M29.5 37.5C30.8 39 33.2 39 34.5 37.5"
        stroke="#C4B5FD"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Rosy cheeks */}
      <ellipse cx="21" cy="37" rx="2.2" ry="1.3" fill="#F472B6" fillOpacity="0.85" />
      <ellipse cx="43" cy="37" rx="2.2" ry="1.3" fill="#F472B6" fillOpacity="0.85" />
    </svg>
  );
};
