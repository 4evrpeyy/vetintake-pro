'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Language, RedFlagAlert } from '@/types/intake';
import { UI_TEXT, t } from '@/data/translations';

interface RedFlagBannerProps {
  redFlags: RedFlagAlert[];
  lang: Language;
  clinicPhone: string;
}

export function RedFlagBanner({ redFlags, lang, clinicPhone }: RedFlagBannerProps) {
  if (redFlags.length === 0) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="rounded-2xl border-2 border-red-600 bg-red-50 p-4 sm:p-5 shadow-md text-red-950"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-red-600 text-white p-2 shrink-0 mt-0.5">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-bold text-red-900">
            {t(UI_TEXT.redFlagBannerTitle, lang)}
          </h2>
          <p className="text-sm sm:text-base font-medium text-red-900 leading-relaxed">
            {t(UI_TEXT.redFlagBannerBody, lang, { phone: clinicPhone || '(555) 234-8910' })}
          </p>
        </div>
      </div>
    </div>
  );
}
