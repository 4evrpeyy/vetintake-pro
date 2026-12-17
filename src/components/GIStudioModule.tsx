'use client';

import React from 'react';
import { GIDetails, GIExposure, Language, StoolModifier, VomitContent } from '@/types/intake';
import { FECAL_SCORES } from '@/data/smartFollowUps';
import { UI_TEXT, t } from '@/data/translations';
import { FecalScoreSvg, VomitComparisonSvg } from './ClinicalSvgs';

interface GIStudioModuleProps {
  gi: GIDetails;
  petName: string;
  lang: Language;
  onChange: (next: GIDetails) => void;
}

export function GIStudioModule({ gi, petName, lang, onChange }: GIStudioModuleProps) {
  const pet = petName.trim() || (lang === 'es' ? 'su mascota' : 'your pet');

  const toggleStoolMod = (mod: StoolModifier) => {
    const exists = gi.stoolModifiers.includes(mod);
    onChange({
      ...gi,
      stoolModifiers: exists
        ? gi.stoolModifiers.filter((m) => m !== mod)
        : [...gi.stoolModifiers, mod],
    });
  };

  const toggleVomitContent = (c: VomitContent) => {
    const exists = gi.vomitContents.includes(c);
    onChange({
      ...gi,
      vomitContents: exists
        ? gi.vomitContents.filter((x) => x !== c)
        : [...gi.vomitContents, c],
    });
  };

  const toggleExposure = (ex: GIExposure) => {
    const exists = gi.giExposures.includes(ex);
    onChange({
      ...gi,
      giExposures: exists ? gi.giExposures.filter((x) => x !== ex) : [...gi.giExposures, ex],
    });
  };

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-6">
      <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.giTitle, lang)}</h3>

      {/* Stool / Diarrhea Toggle */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => onChange({ ...gi, hasDiarrheaOrStoolIssue: !gi.hasDiarrheaOrStoolIssue })}
          className={`w-full text-left px-4 py-3.5 rounded-xl border-2 font-semibold min-h-[52px] flex items-center justify-between transition ${
            gi.hasDiarrheaOrStoolIssue
              ? 'border-teal-700 bg-teal-50 text-teal-950'
              : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300'
          }`}
        >
          <span>{t(UI_TEXT.stoolIssueToggle, lang)}</span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
              gi.hasDiarrheaOrStoolIssue ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {gi.hasDiarrheaOrStoolIssue ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
          </span>
        </button>

        {gi.hasDiarrheaOrStoolIssue && (
          <div className="pl-2 sm:pl-3 border-l-4 border-teal-600 space-y-5">
            {/* 1-7 Fecal Scoring Chart */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.fecalChartTitle, lang)}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FECAL_SCORES.map((item) => {
                  const selected = gi.fecalScore === item.score;
                  return (
                    <button
                      key={item.score}
                      type="button"
                      onClick={() => onChange({ ...gi, fecalScore: item.score })}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left min-h-[56px] transition ${
                        selected
                          ? 'border-teal-700 bg-teal-50/90 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-teal-300'
                      }`}
                    >
                      <FecalScoreSvg score={item.score} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            {item.title[lang]}
                          </span>
                          {item.isIdeal && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              Ideal
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 leading-snug">{item.description[lang]}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stool Modifier Chips */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.stoolModifiersTitle, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(UI_TEXT.stoolModifiers) as StoolModifier[]).map((mod) => {
                  const active = gi.stoolModifiers.includes(mod);
                  return (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => toggleStoolMod(mod)}
                      className={`px-3.5 py-2.5 rounded-xl text-sm font-medium border min-h-[44px] transition ${
                        active
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {UI_TEXT.stoolModifiers[mod][lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 20-Year Tech Diarrhea Follow-Ups */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.diarrheaPatternQ, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['large_watery', 'frequent_small_straining', 'mix'] as const).map((pat) => (
                  <button
                    key={pat}
                    type="button"
                    onClick={() => onChange({ ...gi, diarrheaTripPattern: pat })}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-medium border min-h-[44px] transition ${
                      gi.diarrheaTripPattern === pat
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {UI_TEXT.diarrheaPatterns[pat][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.otherPetsStoolQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['yes', 'no', 'only_pet'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChange({ ...gi, otherPetsSoftStool: opt })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        gi.otherPetsSoftStool === opt
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.otherPetsOptions[opt][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.giExposure2WkQ, lang)}</p>
                <div className="flex gap-2">
                  {(['yes', 'no'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChange({ ...gi, giRecentExposure: opt })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        gi.giRecentExposure === opt
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {t(UI_TEXT[opt], lang)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Vomiting / Regurgitation Toggle */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => onChange({ ...gi, hasVomitingOrRegurg: !gi.hasVomitingOrRegurg })}
          className={`w-full text-left px-4 py-3.5 rounded-xl border-2 font-semibold min-h-[52px] flex items-center justify-between transition ${
            gi.hasVomitingOrRegurg
              ? 'border-teal-700 bg-teal-50 text-teal-950'
              : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300'
          }`}
        >
          <span>{t(UI_TEXT.vomitToggle, lang)}</span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
              gi.hasVomitingOrRegurg ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {gi.hasVomitingOrRegurg ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
          </span>
        </button>

        {gi.hasVomitingOrRegurg && (
          <div className="pl-2 sm:pl-3 border-l-4 border-teal-600 space-y-5">
            {/* Vomit vs Regurgitation Visual Comparison */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.vomitCompareTitle, lang)}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onChange({ ...gi, vomitType: 'vomiting' })}
                  className={`p-3.5 rounded-xl border-2 text-left flex flex-col gap-2 transition ${
                    gi.vomitType === 'vomiting'
                      ? 'border-teal-700 bg-teal-50'
                      : 'border-slate-200 bg-white hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <VomitComparisonSvg type="vomiting" />
                    <span className="font-bold text-slate-900">{t(UI_TEXT.activeVomitTitle, lang)}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{t(UI_TEXT.activeVomitDesc, lang)}</p>
                </button>

                <button
                  type="button"
                  onClick={() => onChange({ ...gi, vomitType: 'regurgitation' })}
                  className={`p-3.5 rounded-xl border-2 text-left flex flex-col gap-2 transition ${
                    gi.vomitType === 'regurgitation'
                      ? 'border-teal-700 bg-teal-50'
                      : 'border-slate-200 bg-white hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <VomitComparisonSvg type="regurgitation" />
                    <span className="font-bold text-slate-900">{t(UI_TEXT.regurgTitle, lang)}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{t(UI_TEXT.regurgDesc, lang)}</p>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onChange({ ...gi, vomitType: 'unsure' })}
                className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                  gi.vomitType === 'unsure'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                {t(UI_TEXT.vomitUnsure, lang)}
              </button>
            </div>

            {/* Bloat / Unproductive Retching Safety Check */}
            <button
              type="button"
              onClick={() => onChange({ ...gi, bloatedBellyRetching: !gi.bloatedBellyRetching })}
              className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-semibold min-h-[48px] flex items-center justify-between ${
                gi.bloatedBellyRetching
                  ? 'border-red-600 bg-red-50 text-red-950'
                  : 'border-amber-300 bg-amber-50/50 text-slate-800'
              }`}
            >
              <span>{t(UI_TEXT.bloatedBellyQ, lang)}</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold shrink-0 ml-2 ${
                  gi.bloatedBellyRetching ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {gi.bloatedBellyRetching ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
              </span>
            </button>

            {/* Frequency */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.vomitFreqQ, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['1x', '2_3x', '4_6x', 'over_6x'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onChange({ ...gi, vomitFrequency: f })}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border min-h-[44px] ${
                      gi.vomitFrequency === f
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {f === 'over_6x' ? '> 6x' : f.replace('_', '–')}
                  </button>
                ))}
              </div>
            </div>

            {/* Contents */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.vomitContentsQ, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(UI_TEXT.vomitContents) as VomitContent[]).map((vc) => {
                  const active = gi.vomitContents.includes(vc);
                  return (
                    <button
                      key={vc}
                      type="button"
                      onClick={() => toggleVomitContent(vc)}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        active
                          ? vc === 'coffee_ground'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.vomitContents[vc][lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 20-Year Tech Vomiting Follow-Ups */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                {t(UI_TEXT.keepsWaterQ, lang, { pet })}
              </p>
              <div className="flex flex-wrap gap-2">
                {(['yes', 'vomits_after_drinking', 'not_tried'] as const).map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => onChange({ ...gi, keepsWaterDown: kw })}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      gi.keepsWaterDown === kw
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.keepsWaterOptions[kw][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.vomitTimingQ, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['right_after_eating', 'hours_after', 'empty_stomach_morning', 'random'] as const).map((tm) => (
                  <button
                    key={tm}
                    type="button"
                    onClick={() => onChange({ ...gi, vomitTiming: tm })}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      gi.vomitTiming === tm
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.vomitTimingOptions[tm][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                {t(UI_TEXT.chewItemQ, lang, { pet })}
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  ['toy_sock_fabric', 'string_ribbon_hairtie', 'bone_corncob_trash', 'nothing_noticed'] as const
                ).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onChange({ ...gi, unusualChewItem: item })}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      gi.unusualChewItem === item
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.chewItemOptions[item][lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* GI Exposures */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'trash', en: 'Got into trash', es: 'Se metió a la basura' },
                  { id: 'new_food', en: 'New food / treat', es: 'Comida / premio nuevo' },
                  { id: 'toy_sock_string', en: 'Chewed toy / sock / string', es: 'Masticó juguete / calcetín / hilo' },
                  { id: 'grass_plants', en: 'Ate grass / plants', es: 'Comió pasto / plantas' },
                  { id: 'human_med_toxin', en: 'Possible human med / toxin', es: 'Posible medicina humana / toxina' },
                ] as const
              ).map((ex) => {
                const active = gi.giExposures.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => toggleExposure(ex.id)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      active
                        ? ex.id === 'human_med_toxin'
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {ex[lang]}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
