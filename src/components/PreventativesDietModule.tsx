'use client';

import React from 'react';
import { getPreventativesForSpecies } from '@/data/smartFollowUps';
import { UI_TEXT, t } from '@/data/translations';
import { ComfortOption, HomeTreatmentOption, IntakeDraft, Language } from '@/types/intake';
import { CupSizeSvg } from './ClinicalSvgs';

interface PreventativesDietModuleProps {
  draft: IntakeDraft;
  lang: Language;
  onUpdate: (patch: Partial<IntakeDraft>) => void;
}

export function PreventativesDietModule({
  draft,
  lang,
  onUpdate,
}: PreventativesDietModuleProps) {
  const pet = draft.petName.trim() || (lang === 'es' ? 'su mascota' : 'your pet');
  const preventatives = getPreventativesForSpecies(draft.species);

  const toggleDietType = (dt: 'dry' | 'wet' | 'fresh' | 'raw') => {
    const exists = draft.dietTypes.includes(dt);
    onUpdate({
      dietTypes: exists ? draft.dietTypes.filter((x) => x !== dt) : [...draft.dietTypes, dt],
    });
  };

  const toggleDietExtra = (ex: 'recent_change' | 'treats' | 'table_scraps') => {
    const exists = draft.dietExtras.includes(ex);
    onUpdate({
      dietExtras: exists ? draft.dietExtras.filter((x) => x !== ex) : [...draft.dietExtras, ex],
    });
  };

  const toggleHomeTreatment = (ht: HomeTreatmentOption) => {
    if (ht === 'nothing') {
      onUpdate({ homeTreatments72h: ['nothing'], homeTreatmentDetail: '' });
      return;
    }
    const withoutNothing = draft.homeTreatments72h.filter((x) => x !== 'nothing');
    const exists = withoutNothing.includes(ht);
    onUpdate({
      homeTreatments72h: exists
        ? withoutNothing.filter((x) => x !== ht)
        : [...withoutNothing, ht],
    });
  };

  const toggleComfort = (c: ComfortOption) => {
    const exists = draft.comfortPreferences.includes(c);
    onUpdate({
      comfortPreferences: exists
        ? draft.comfortPreferences.filter((x) => x !== c)
        : [...draft.comfortPreferences, c],
    });
  };

  return (
    <div className="space-y-6">
      {/* Preventatives & Diet */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.prevDietTitle, lang)}</h3>

        {/* Species-Filtered Preventatives */}
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.preventativeQ, lang)}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {preventatives.map((prev) => {
              const active = draft.preventativeProduct === prev.id;
              return (
                <button
                  key={prev.id}
                  type="button"
                  onClick={() => onUpdate({ preventativeProduct: prev.id })}
                  className={`p-3 rounded-xl border-2 text-left min-h-[52px] transition ${
                    active
                      ? 'border-teal-700 bg-teal-50 text-teal-950'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                  }`}
                >
                  <div className="text-sm font-bold leading-snug">{prev.label[lang]}</div>
                  <div className="text-[11px] text-slate-500">{prev.category}</div>
                </button>
              );
            })}
          </div>

          {draft.preventativeProduct === 'other' && (
            <input
              type="text"
              value={draft.preventativeOtherText}
              onChange={(e) => onUpdate({ preventativeOtherText: e.target.value })}
              placeholder={lang === 'es' ? 'Nombre del preventivo...' : 'Enter preventative name...'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white"
            />
          )}

          {draft.preventativeProduct && draft.preventativeProduct !== 'none_unsure' && (
            <div className="space-y-2 pt-1">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.lastDoseQ, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['within_30d', '1_3_mo', 'overdue', 'unsure'] as const).map((ld) => (
                  <button
                    key={ld}
                    type="button"
                    onClick={() => onUpdate({ preventativeLastDose: ld })}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      draft.preventativeLastDose === ld
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.lastDoseOptions[ld][lang]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Visual Measuring-Cup Diet Clarifier */}
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.dietQ, lang, { pet })}</p>
          <input
            type="text"
            value={draft.dietBrandText}
            onChange={(e) => onUpdate({ dietBrandText: e.target.value })}
            placeholder={t(UI_TEXT.dietBrandPlaceholder, lang)}
            className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white"
          />

          <div className="flex flex-wrap gap-2">
            {(['dry', 'wet', 'fresh', 'raw'] as const).map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => toggleDietType(dt)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                  draft.dietTypes.includes(dt)
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-800 border-slate-300'
                }`}
              >
                {UI_TEXT.dietTypeOptions[dt][lang]}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.cupSizeQ, lang)}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(['standard_8oz', 'large_12_16oz', 'free_fed'] as const).map((cup) => (
                <button
                  key={cup}
                  type="button"
                  onClick={() => onUpdate({ dietCupSize: cup })}
                  className={`p-3 rounded-xl border-2 text-left flex items-center gap-3 min-h-[56px] ${
                    draft.dietCupSize === cup
                      ? 'border-teal-700 bg-teal-50'
                      : 'border-slate-200 bg-white hover:border-teal-300'
                  }`}
                >
                  <CupSizeSvg kind={cup} />
                  <span className="text-xs sm:text-sm font-semibold text-slate-900">
                    {UI_TEXT.cupSizeOptions[cup][lang]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-800 mr-2">{t(UI_TEXT.mealsPerDayQ, lang)}:</span>
            {(['1x', '2x', '3x', 'grazes'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onUpdate({ mealsPerDay: m })}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                  draft.mealsPerDay === m
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-800 border-slate-300'
                }`}
              >
                {UI_TEXT.mealsOptions[m][lang]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {(['recent_change', 'treats', 'table_scraps'] as const).map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => toggleDietExtra(ex)}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                  draft.dietExtras.includes(ex)
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-800 border-slate-300'
                }`}
              >
                {UI_TEXT.dietExtrasOptions[ex][lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Regular Medications */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.regularMedsQ, lang)}</p>
          <input
            type="text"
            value={draft.regularMedsText}
            onChange={(e) => onUpdate({ regularMedsText: e.target.value })}
            placeholder={t(UI_TEXT.regularMedsPlaceholder, lang)}
            className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white"
          />
          {draft.regularMedsText.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onUpdate({ gaveRegularMedToday: !draft.gaveRegularMedToday })}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border min-h-[44px] ${
                draft.gaveRegularMedToday
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-white text-slate-800 border-slate-300'
              }`}
            >
              {t(UI_TEXT.gaveMedToday, lang)}: {draft.gaveRegularMedToday ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
            </button>
          )}
        </div>
      </section>

      {/* Non-Judgmental 72-Hour Home Treatments */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.homeTreatmentsTitle, lang)}</h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {t(UI_TEXT.homeTreatmentsPrompt, lang, { pet })}
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              'nothing',
              'leftover_nsaid',
              'leftover_gaba_traz',
              'benadryl',
              'pepto_pepcid_pumpkin',
              'human_pain_med',
              'topical_or_drops',
            ] as HomeTreatmentOption[]
          ).map((ht) => {
            const active = draft.homeTreatments72h.includes(ht);
            return (
              <button
                key={ht}
                type="button"
                onClick={() => toggleHomeTreatment(ht)}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-medium border min-h-[44px] text-left ${
                  active
                    ? ht === 'human_pain_med'
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-800 border-slate-300'
                }`}
              >
                {UI_TEXT.homeTreatmentOptions[ht][lang]}
              </button>
            );
          })}
        </div>

        {draft.homeTreatments72h.some((x) => x !== 'nothing') && (
          <input
            type="text"
            value={draft.homeTreatmentDetail}
            onChange={(e) => onUpdate({ homeTreatmentDetail: e.target.value })}
            placeholder={t(UI_TEXT.homeTreatmentDetailPlaceholder, lang)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white"
          />
        )}
      </section>

      {/* Fear-Free Comfort & Top Question */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
        <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.comfortTitle, lang)}</h3>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.comfortPrompt, lang, { pet })}</p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                'loves_treats',
                'shy',
                'sensitive_paws_ears_mouth',
                'nervous_other_pets',
                'calming_meds_given',
              ] as ComfortOption[]
            ).map((c) => {
              const active = draft.comfortPreferences.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleComfort(c)}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-medium border min-h-[44px] text-left ${
                    active
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {UI_TEXT.comfortOptions[c][lang]}
                </button>
              );
            })}
          </div>

          {draft.comfortPreferences.includes('calming_meds_given') && (
            <div className="pt-2 space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.calmingTimingQ, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['under_1h', '1_3h', 'over_3h'] as const).map((tm) => (
                  <button
                    key={tm}
                    type="button"
                    onClick={() => onUpdate({ calmingMedsTiming: tm })}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      draft.calmingMedsTiming === tm
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.calmingTimingOptions[tm][lang]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label htmlFor="top-question" className="block text-sm font-semibold text-slate-800">
            {t(UI_TEXT.topQuestionLabel, lang)}
          </label>
          <textarea
            id="top-question"
            rows={2}
            value={draft.topQuestion}
            onChange={(e) => onUpdate({ topQuestion: e.target.value })}
            placeholder={t(UI_TEXT.topQuestionPlaceholder, lang)}
            className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white"
          />
        </div>
      </section>
    </div>
  );
}
