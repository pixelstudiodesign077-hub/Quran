import React from 'react';
import {toArabicDigits} from '../utils/quranLoader';

/** Small ornate golden frame for Ayah number inside Quran reading text */
export const AyahEndMarker: React.FC<{number: number; isBookmarked?: boolean; isPlaying?: boolean}> = ({
  number,
  isBookmarked,
  isPlaying,
}) => {
  return (
    <span
      className={`inline-flex items-center justify-center align-middle mx-1.5 relative select-none transition-transform ${
        isPlaying ? 'scale-110' : ''
      }`}
      aria-label={`آية ${number}`}
    >
      <svg width="32" height="32" viewBox="0 0 36 36" className="shrink-0">
        <path
          d="M18 2l3.8 4.4 5.8-.5.9 5.7 5.2 2.6-2.2 5.4 2.2 5.4-5.2 2.6-.9 5.7-5.8-.5L18 34l-3.8-4.4-5.8.5-.9-5.7-5.2-2.6L4.5 18l-2.2-5.4 5.2-2.6.9-5.7 5.8.5L18 2z"
          fill={isPlaying ? 'rgba(192, 0, 255, 0.35)' : isBookmarked ? 'rgba(255, 215, 0, 0.25)' : 'rgba(114, 0, 216, 0.14)'}
          stroke={isPlaying ? '#C000FF' : '#FFD700'}
          strokeWidth="1.5"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-ui font-bold text-[#7200D8] dark:text-[#FFD700] tabular-nums leading-none">
        {toArabicDigits(number)}
      </span>
    </span>
  );
};

/** Eight-pointed Islamic star badge for Surah index numbers */
export const SurahNumberMedallion: React.FC<{number: number}> = ({number}) => (
  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
    <svg viewBox="0 0 44 44" className="h-full w-full text-[#7200D8] dark:text-[#FFD700]">
      <rect
        x="9"
        y="9"
        width="26"
        height="26"
        rx="2"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="9"
        y="9"
        width="26"
        height="26"
        rx="2"
        transform="rotate(45 22 22)"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums text-[#240044] dark:text-[#FFD700]">
      {toArabicDigits(number)}
    </span>
  </div>
);

/** Decorative golden ornamental horizontal divider */
export const GoldOrnamentDivider: React.FC<{className?: string}> = ({className = ''}) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <div className="h-px flex-1 bg-gradient-to-l from-[#FFD700]/60 via-[#7200D8]/30 to-transparent dark:from-[#FFD700]/60 dark:via-[#C000FF]/25" />
    <svg width="22" height="14" viewBox="0 0 24 16" className="text-[#8C6B00] dark:text-[#FFD700] shrink-0">
      <path
        d="M12 1l3 7-3 7-3-7 3-7zM4 8l3-2.5L4 8l3 2.5L4 8zm16 0l-3-2.5L20 8l-3 2.5L20 8z"
        fill="currentColor"
        fillOpacity="0.85"
      />
    </svg>
    <div className="h-px flex-1 bg-gradient-to-r from-[#FFD700]/60 via-[#7200D8]/30 to-transparent dark:from-[#FFD700]/60 dark:via-[#C000FF]/25" />
  </div>
);

/** Subtle hanging crescent & lantern header motif */
export const CrescentMark: React.FC<{className?: string}> = ({className = 'w-6 h-6'}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M14.5 2.2a9.6 9.6 0 1 0 7.3 15.8A7.8 7.8 0 0 1 11.4 6.6c0-1.6.5-3.1 1.4-4.4h1.7z" />
    <circle cx="17.2" cy="7.2" r="1.2" />
  </svg>
);
