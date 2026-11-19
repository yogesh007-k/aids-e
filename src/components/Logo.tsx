import React from 'react';

interface LogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
}

export const SeniMateLogo: React.FC<LogoProps> = ({
  size = 32,
  showText = true,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="senimateGrad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="10"
          fill="url(#senimateGrad)"
        />
        {/* Graduation Cap Mortarboard */}
        <path
          d="M20 9L31 14.5L20 20L9 14.5L20 9Z"
          fill="#FFFFFF"
          fillOpacity="0.22"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Cap Base / Neural Arc */}
        <path
          d="M13 17.5V22.5C13 24.5 16.1 26.5 20 26.5C23.9 26.5 27 24.5 27 22.5V17.5"
          stroke="#DBEAFE"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Connection Nodes & AI Spark */}
        <circle cx="11.5" cy="29.5" r="2.2" fill="#FFFFFF" />
        <circle cx="28.5" cy="29.5" r="2.2" fill="#BFDBFE" />
        <path
          d="M13.7 29.5H26.3"
          stroke="#93C5FD"
          strokeWidth="1.25"
          strokeDasharray="2 2"
        />
        {/* Central AI Diamond Spark */}
        <path
          d="M20 27L21.5 29.5L20 32L18.5 29.5L20 27Z"
          fill="#FFFFFF"
        />
        {/* Tassel line */}
        <path d="M30 15V22" stroke="#DBEAFE" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      {showText && (
        <span className="font-display text-lg font-bold tracking-tight text-blue-950 whitespace-nowrap shrink-0">
          SENI MATE
        </span>
      )}
    </div>
  );
};
