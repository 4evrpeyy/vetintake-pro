'use client';

import React from 'react';

export function FecalScoreSvg({ score }: { score: 1 | 2 | 3 | 4 | 5 | 6 | 7 }) {
  const fill = score <= 2 ? '#785130' : score <= 4 ? '#855830' : score <= 5 ? '#966335' : '#A87442';
  return (
    <svg viewBox="0 0 80 44" className="w-16 h-9 shrink-0" aria-hidden="true">
      <rect x="2" y="36" width="76" height="4" rx="2" fill="#E2E8F0" />
      {score === 1 && (
        <g fill={fill}>
          <circle cx="20" cy="27" r="6" />
          <circle cx="35" cy="29" r="5" />
          <circle cx="49" cy="26" r="6" />
          <circle cx="62" cy="29" r="4.5" />
        </g>
      )}
      {score === 2 && (
        <g fill={fill}>
          <rect x="14" y="21" width="16" height="12" rx="6" />
          <rect x="32" y="22" width="17" height="11" rx="5.5" />
          <rect x="51" y="21" width="15" height="12" rx="6" />
        </g>
      )}
      {score === 3 && (
        <g fill={fill}>
          <path d="M14 27 C14 19, 26 18, 40 19 C54 18, 66 20, 66 27 C66 33, 56 35, 40 34 C24 35, 14 33, 14 27 Z" />
          <path d="M22 24 Q40 21 58 24" stroke="#6B4423" strokeWidth="1.5" fill="none" opacity="0.4" />
        </g>
      )}
      {score === 4 && (
        <g fill={fill}>
          <path d="M12 29 C12 21, 24 20, 40 22 C54 20, 68 23, 68 29 C68 34, 54 35, 40 35 C24 35, 12 34, 12 29 Z" />
          <ellipse cx="40" cy="34" rx="24" ry="2.5" fill={fill} opacity="0.45" />
        </g>
      )}
      {score === 5 && (
        <g fill={fill}>
          <path d="M12 32 Q20 19 28 32 Z" />
          <path d="M27 33 Q40 17 53 33 Z" />
          <path d="M51 32 Q60 21 68 32 Z" />
        </g>
      )}
      {score === 6 && (
        <g fill={fill}>
          <path d="M10 34 Q18 23 30 27 Q42 21 54 28 Q64 24 70 34 Z" />
          <ellipse cx="40" cy="34" rx="30" ry="3" fill={fill} opacity="0.7" />
        </g>
      )}
      {score === 7 && (
        <g fill={fill}>
          <ellipse cx="40" cy="32" rx="33" ry="5" opacity="0.85" />
          <circle cx="24" cy="27" r="2" opacity="0.6" />
          <circle cx="48" cy="25" r="1.5" opacity="0.6" />
          <circle cx="58" cy="28" r="2" opacity="0.6" />
        </g>
      )}
    </svg>
  );
}

export function VomitComparisonSvg({ type }: { type: 'vomiting' | 'regurgitation' }) {
  if (type === 'vomiting') {
    return (
      <svg viewBox="0 0 120 68" className="w-28 h-16 shrink-0" aria-hidden="true">
        {/* Active abdominal contraction + downward arc */}
        <rect x="6" y="10" width="108" height="48" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
        <path d="M24 38 Q42 24 58 34 Q68 38 74 30" stroke="#92400E" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* Contraction arrows */}
        <path d="M40 46 L40 37 M36 41 L40 37 L44 41" stroke="#D97706" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M52 46 L52 37 M48 41 L52 37 L56 41" stroke="#D97706" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Splash */}
        <path d="M78 34 Q88 38 92 48" stroke="#B45309" strokeWidth="2.5" fill="none" strokeDasharray="3 2" />
        <ellipse cx="94" cy="50" rx="10" ry="3.5" fill="#D97706" opacity="0.7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 68" className="w-28 h-16 shrink-0" aria-hidden="true">
      {/* Passive esophageal return, no abdominal effort */}
      <rect x="6" y="10" width="108" height="48" rx="10" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
      <path d="M24 34 L68 34" stroke="#0369A1" strokeWidth="3" strokeLinecap="round" />
      <path d="M68 34 L82 47" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
      {/* Tubular food shape */}
      <rect x="78" y="45" width="22" height="7" rx="3.5" fill="#0369A1" opacity="0.75" />
      <text x="20" y="24" fontSize="8" fill="#0369A1" fontWeight="600">No belly heave</text>
    </svg>
  );
}

export function CupSizeSvg({ kind }: { kind: 'standard_8oz' | 'large_12_16oz' | 'free_fed' }) {
  if (kind === 'standard_8oz') {
    return (
      <svg viewBox="0 0 56 48" className="w-12 h-10 shrink-0" aria-hidden="true">
        <path d="M12 14 L16 40 L38 40 L42 14 Z" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2" />
        <path d="M41 18 L48 18 L48 26 L40 26" fill="none" stroke="#0F766E" strokeWidth="2" />
        <line x1="20" y1="22" x2="28" y2="22" stroke="#0F766E" strokeWidth="1.5" />
        <line x1="20" y1="29" x2="26" y2="29" stroke="#0F766E" strokeWidth="1.5" />
      </svg>
    );
  }
  if (kind === 'large_12_16oz') {
    return (
      <svg viewBox="0 0 56 48" className="w-12 h-10 shrink-0" aria-hidden="true">
        <path d="M10 8 L15 42 L41 42 L46 8 Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
        <line x1="14" y1="16" x2="42" y2="16" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 56 48" className="w-12 h-10 shrink-0" aria-hidden="true">
      <path d="M8 30 L14 42 L42 42 L48 30 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
      <path d="M12 30 Q28 16 44 30" fill="#B45309" opacity="0.75" />
    </svg>
  );
}

export function SpeciesSvg({ species }: { species: 'dog' | 'cat' }) {
  if (species === 'dog') {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
        <circle cx="24" cy="25" r="14" fill="currentColor" opacity="0.14" />
        <path
          d="M14 14 C10 14, 8 20, 10 25 C11 26, 13 24, 14 22 M34 14 C38 14, 40 20, 38 25 C37 26, 35 24, 34 22"
          stroke="currentColor"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="24" cy="25" r="11" stroke="currentColor" strokeWidth="2.2" fill="none" />
        <circle cx="20" cy="23" r="1.5" fill="currentColor" />
        <circle cx="28" cy="23" r="1.5" fill="currentColor" />
        <ellipse cx="24" cy="27.5" rx="2.5" ry="1.8" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
      <circle cx="24" cy="26" r="13" fill="currentColor" opacity="0.14" />
      <path
        d="M14 19 L12 10 L20 15 M34 19 L36 10 L28 15"
        stroke="currentColor"
        strokeWidth="2.2"
        fill="none"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="26" r="11" stroke="currentColor" strokeWidth="2.2" fill="none" />
      <circle cx="20" cy="24" r="1.5" fill="currentColor" />
      <circle cx="28" cy="24" r="1.5" fill="currentColor" />
      <path d="M22.5 28 L24 29.5 L25.5 28" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}
