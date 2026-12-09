import React from 'react';

/**
 * Editorial bronze & cream geometric monogram for Alumni Connect.
 */
export default function AlumniConnectLogo({
  className = 'w-9 h-9',
  showText = false,
  textClassName = '',
  subtitle = 'Institutional Fellowship',
}) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`relative flex items-center justify-center rounded-xl shrink-0 border border-[#C9A46B]/35 bg-[#181512] text-[#E2C899] ${className}`}
      >
        <svg viewBox="0 0 36 36" fill="none" className="w-[62%] h-[62%]" aria-hidden="true">
          <path
            d="M7 24.5L14.5 11.5L21.5 24.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.2 19.5H18.8"
            stroke="#C9A46B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M28.5 13.5C27 11.6 24.5 11.4 22.8 13C21 14.7 21 21.3 22.8 23C24.5 24.6 27 24.4 28.5 22.5"
            stroke="#F5EFE6"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="14.5" cy="11.5" r="1.85" fill="#F5EFE6" />
          <circle cx="28.5" cy="13.5" r="1.6" fill="#C9A46B" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-serif-editorial text-[21px] tracking-tight text-[#F5EFE6] ${textClassName}`}
          >
            Alumni <span className="italic text-[#C9A46B]">Connect</span>
          </span>
          {subtitle && (
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#827A6E] mt-1">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
