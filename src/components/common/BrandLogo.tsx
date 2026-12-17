import React, { useId } from 'react';

interface BrandLogoMarkProps {
  size?: number;
  className?: string;
}

export const BrandLogoMark: React.FC<BrandLogoMarkProps> = ({ size = 38, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `tl-bg-${uid}`;
  const glowId = `tl-glow-${uid}`;
  const rimId = `tl-rim-${uid}`;
  const arcId = `tl-arc-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="2" y1="2" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1fc8a2" />
          <stop offset="52%" stopColor="#0f7a66" />
          <stop offset="100%" stopColor="#08483c" />
        </linearGradient>
        <radialGradient id={glowId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(34 8) rotate(130) scale(20)">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={rimId} x1="4" y1="2" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#9bead6" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#042f26" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id={arcId} x1="8" y1="34" x2="36" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9bead6" stopOpacity="0.18" />
          <stop offset="50%" stopColor="#b5f5e5" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#9bead6" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      {/* Main squircle tile */}
      <rect x="1" y="1" width="42" height="42" rx="12" fill={`url(#${bgId})`} />

      {/* Ambient top-right specular sheen (signature TaxLab motif) */}
      <rect x="1" y="1" width="42" height="42" rx="12" fill={`url(#${glowId})`} />

      {/* Subtle architectural corner ledger lines */}
      <path
        d="M8 10.5H13.5M8 13.5H11"
        stroke="#c7f9ec"
        strokeOpacity="0.28"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Crisp inner bezel */}
      <rect
        x="1.6"
        y="1.6"
        width="40.8"
        height="40.8"
        rx="11.4"
        stroke={`url(#${rimId})`}
        strokeWidth="1.2"
      />

      {/* Signature luminous emerald-mint smile arc */}
      <path
        d="M8.5 34.4C15.8 37.5 28.4 37.2 35.5 32.9"
        stroke={`url(#${arcId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Crisp VND ₫ emblem */}
      <text
        x="22"
        y="28.6"
        textAnchor="middle"
        fontFamily="'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, sans-serif"
        fontSize="23"
        fontWeight="800"
        fill="#ffffff"
      >
        ₫
      </text>
    </svg>
  );
};

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`group inline-flex items-center gap-2.5 ${className}`}>
      <div className="rounded-[12px] shadow-[0_4px_12px_rgba(15,122,102,0.28)] transition-transform duration-200 group-hover:scale-[1.03] dark:shadow-[0_4px_14px_rgba(20,184,166,0.22)]">
        <BrandLogoMark size={compact ? 32 : 38} />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[17px] font-extrabold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-50">
            TaxLab
            <span className="ml-1 text-teal-700 dark:text-teal-400">VN</span>
          </span>
          <span className="mt-1 text-[9.5px] font-bold tracking-[0.13em] text-slate-400 uppercase whitespace-nowrap dark:text-slate-500">
            PAYROLL &amp; TAX STUDIO
          </span>
        </div>
      )}
    </div>
  );
};
