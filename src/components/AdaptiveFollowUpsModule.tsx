'use client';

import React from 'react';
import { ActiveModules } from '@/data/smartFollowUps';
import { UI_TEXT, t } from '@/data/translations';
import { IntakeDraft, Language } from '@/types/intake';

interface AdaptiveFollowUpsModuleProps {
  draft: IntakeDraft;
  modules: ActiveModules;
  lang: Language;
  onUpdate: (patch: Partial<IntakeDraft>) => void;
}

export function AdaptiveFollowUpsModule({
  draft,
  modules,
  lang,
  onUpdate,
}: AdaptiveFollowUpsModuleProps) {
  const pet = draft.petName.trim() || (lang === 'es' ? 'su mascota' : 'your pet');

  const toggleItem = <T extends string>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  return (
    <div className="space-y-6">
      {/* URINARY */}
      {modules.showUrinary && (
        <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.urinaryTitle, lang)}</h3>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.urinaryPatternQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['straining', 'drinking_peeing_more', 'both'] as const).map((pat) => (
                <button
                  key={pat}
                  type="button"
                  onClick={() => onUpdate({ urinary: { ...draft.urinary, urinaryPattern: pat } })}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border min-h-[44px] ${
                    draft.urinary.urinaryPattern === pat
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {UI_TEXT.urinaryPatternOptions[pat][lang]}
                </button>
              ))}
            </div>
          </div>

          {(draft.urinary.urinaryPattern === 'straining' || draft.urinary.urinaryPattern === 'both') && (
            <div className="pl-3 border-l-4 border-teal-600 space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  {t(UI_TEXT.urineOutputQ, lang, { pet })}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(['normal', 'few_drops', 'nothing', 'unsure'] as const).map((out) => (
                    <button
                      key={out}
                      type="button"
                      onClick={() => onUpdate({ urinary: { ...draft.urinary, urineOutput: out } })}
                      className={`px-3.5 py-2.5 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.urinary.urineOutput === out
                          ? (out === 'few_drops' || out === 'nothing') && draft.species === 'cat'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.urineOutputOptions[out][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.urinarySignsQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['crying', 'licking_rear', 'pink_red_tinge'] as const).map((sign) => {
                    const active = draft.urinary.urinarySigns.includes(sign);
                    return (
                      <button
                        key={sign}
                        type="button"
                        onClick={() =>
                          onUpdate({
                            urinary: {
                              ...draft.urinary,
                              urinarySigns: toggleItem(draft.urinary.urinarySigns, sign),
                            },
                          })
                        }
                        className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                          active
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-800 border-slate-300'
                        }`}
                      >
                        {UI_TEXT.urinarySigns[sign][lang]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {draft.species === 'cat' && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.catLitterStressQ, lang)}</p>
                  <div className="flex gap-2">
                    {(['yes', 'no'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onUpdate({ urinary: { ...draft.urinary, catLitterStress: opt } })}
                        className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                          draft.urinary.catLitterStress === opt
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-800 border-slate-300'
                        }`}
                      >
                        {t(UI_TEXT[opt], lang)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {(draft.urinary.urinaryPattern === 'drinking_peeing_more' || draft.urinary.urinaryPattern === 'both') && (
            <div className="pl-3 border-l-4 border-teal-600 space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.accidentPatternQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['wet_spots_asleep', 'asking_out_flooding', 'both'] as const).map((ap) => (
                    <button
                      key={ap}
                      type="button"
                      onClick={() => onUpdate({ urinary: { ...draft.urinary, accidentPattern: ap } })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.urinary.accidentPattern === ap
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.accidentPatternOptions[ap][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.urinaryAppetiteQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['eating_more', 'eating_less', 'lost_weight', 'no_change'] as const).map((aw) => (
                    <button
                      key={aw}
                      type="button"
                      onClick={() => onUpdate({ urinary: { ...draft.urinary, urinaryAppetiteWeight: aw } })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.urinary.urinaryAppetiteWeight === aw
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.urinaryAppetiteOptions[aw][lang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* SKIN / EARS */}
      {modules.showSkinEars && (
        <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.skinEarsTitle, lang)}</h3>

          <button
            type="button"
            onClick={() =>
              onUpdate({ skinEars: { ...draft.skinEars, hasSkinItch: !draft.skinEars.hasSkinItch } })
            }
            className={`w-full text-left px-4 py-3 rounded-xl border-2 font-semibold min-h-[48px] flex items-center justify-between ${
              draft.skinEars.hasSkinItch
                ? 'border-teal-700 bg-teal-50 text-teal-950'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <span>{t(UI_TEXT.skinItchToggle, lang)}</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-300">
              {draft.skinEars.hasSkinItch ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
            </span>
          </button>

          {draft.skinEars.hasSkinItch && (
            <div className="pl-3 border-l-4 border-teal-600 space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.itchMeterLabel, lang)}</p>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onUpdate({ skinEars: { ...draft.skinEars, itchScore: num } })}
                      className={`py-2.5 rounded-lg text-sm font-bold border min-h-[44px] ${
                        draft.skinEars.itchScore === num
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.itchPatternQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['first_time', 'seasonal', 'year_round'] as const).map((ip) => (
                    <button
                      key={ip}
                      type="button"
                      onClick={() => onUpdate({ skinEars: { ...draft.skinEars, itchPattern: ip } })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.skinEars.itchPattern === ip
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.itchPatterns[ip][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.allPetsFleaQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['yes_all', 'only_this_pet', 'no_unsure'] as const).map((fp) => (
                    <button
                      key={fp}
                      type="button"
                      onClick={() => onUpdate({ skinEars: { ...draft.skinEars, allPetsFleaPrev: fp } })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.skinEars.allPetsFleaPrev === fp
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.allPetsFleaOptions[fp][lang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              onUpdate({ skinEars: { ...draft.skinEars, hasEarIssue: !draft.skinEars.hasEarIssue } })
            }
            className={`w-full text-left px-4 py-3 rounded-xl border-2 font-semibold min-h-[48px] flex items-center justify-between ${
              draft.skinEars.hasEarIssue
                ? 'border-teal-700 bg-teal-50 text-teal-950'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <span>{t(UI_TEXT.earIssueToggle, lang)}</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-300">
              {draft.skinEars.hasEarIssue ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
            </span>
          </button>

          {draft.skinEars.hasEarIssue && (
            <div className="pl-3 border-l-4 border-teal-600 space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.whichEarQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['left', 'right', 'both'] as const).map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => onUpdate({ skinEars: { ...draft.skinEars, earSide: side } })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.skinEars.earSide === side
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {t(UI_TEXT[side], lang)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.earSignsQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    ['head_shaking', 'scratching_ear', 'strong_odor', 'dark_yellow_buildup', 'head_tilt'] as const
                  ).map((es) => {
                    const active = draft.skinEars.earSigns.includes(es);
                    return (
                      <button
                        key={es}
                        type="button"
                        onClick={() =>
                          onUpdate({
                            skinEars: {
                              ...draft.skinEars,
                              earSigns: toggleItem(draft.skinEars.earSigns, es),
                            },
                          })
                        }
                        className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                          active
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-800 border-slate-300'
                        }`}
                      >
                        {UI_TEXT.earSigns[es][lang]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.bathSwimQ, lang)}</p>
                  <div className="flex gap-2">
                    {(['yes', 'no'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onUpdate({ skinEars: { ...draft.skinEars, recentBathOrSwim: opt } })}
                        className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                          draft.skinEars.recentBathOrSwim === opt
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-800 border-slate-300'
                        }`}
                      >
                        {t(UI_TEXT[opt], lang)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.earDropsQ, lang)}</p>
                  <div className="flex gap-2">
                    {(['yes', 'no'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onUpdate({ skinEars: { ...draft.skinEars, recentEarDrops: opt } })}
                        className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                          draft.skinEars.recentEarDrops === opt
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-800 border-slate-300'
                        }`}
                      >
                        {t(UI_TEXT[opt], lang)}
                      </button>
                    ))}
                  </div>
                  {draft.skinEars.recentEarDrops === 'yes' && (
                    <input
                      type="text"
                      value={draft.skinEars.recentEarDropsName || ''}
                      onChange={(e) =>
                        onUpdate({ skinEars: { ...draft.skinEars, recentEarDropsName: e.target.value } })
                      }
                      placeholder={t(UI_TEXT.earDropsNamePlaceholder, lang)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white"
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* MOBILITY */}
      {modules.showMobility && (
        <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.mobilityTitle, lang)}</h3>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.whichLegQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['front_left', 'front_right', 'back_left', 'back_right', 'multiple_unsure'] as const).map((leg) => (
                <button
                  key={leg}
                  type="button"
                  onClick={() => onUpdate({ mobility: { ...draft.mobility, limpingLeg: leg } })}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                    draft.mobility.limpingLeg === leg
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {UI_TEXT.legOptions[leg][lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.weightBearingQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['stiff_normal', 'limping_weight', 'toe_touching', 'non_weight_bearing'] as const).map((wb) => (
                <button
                  key={wb}
                  type="button"
                  onClick={() => onUpdate({ mobility: { ...draft.mobility, weightBearing: wb } })}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                    draft.mobility.weightBearing === wb
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {UI_TEXT.weightBearingOptions[wb][lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.limpOnsetQ, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['sudden_play', 'woke_up', 'gradual', 'fall_injury'] as const).map((lo) => (
                  <button
                    key={lo}
                    type="button"
                    onClick={() => onUpdate({ mobility: { ...draft.mobility, limpOnset: lo } })}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      draft.mobility.limpOnset === lo
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.limpOnsetOptions[lo][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.limpWorstQ, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['after_getting_up', 'after_exercise', 'constant'] as const).map((lw) => (
                  <button
                    key={lw}
                    type="button"
                    onClick={() => onUpdate({ mobility: { ...draft.mobility, limpWorstTiming: lw } })}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      draft.mobility.limpWorstTiming === lw
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.limpWorstOptions[lw][lang]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* RESPIRATORY */}
      {modules.showRespiratory && (
        <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.respiratoryTitle, lang)}</h3>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2">
            <p className="text-sm font-semibold text-amber-950">{t(UI_TEXT.urgentBreathingQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['open_mouth_cat', 'labored_belly_rest', 'pale_blue_gums'] as const).map((ub) => {
                if (ub === 'open_mouth_cat' && draft.species !== 'cat') return null;
                const active = draft.respiratory.urgentBreathingSigns.includes(ub);
                return (
                  <button
                    key={ub}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        respiratory: {
                          ...draft.respiratory,
                          urgentBreathingSigns: toggleItem(draft.respiratory.urgentBreathingSigns, ub),
                        },
                      })
                    }
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      active
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.urgentBreathingOptions[ub][lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdate({ respiratory: { ...draft.respiratory, hasCoughing: !draft.respiratory.hasCoughing } })
            }
            className={`w-full text-left px-4 py-3 rounded-xl border-2 font-semibold min-h-[48px] flex items-center justify-between ${
              draft.respiratory.hasCoughing
                ? 'border-teal-700 bg-teal-50 text-teal-950'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <span>{t(UI_TEXT.coughToggle, lang)}</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-300">
              {draft.respiratory.hasCoughing ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
            </span>
          </button>

          {draft.respiratory.hasCoughing && (
            <div className="pl-3 border-l-4 border-teal-600 space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.coughSoundQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['dry_honk', 'hacking_stuck', 'wet_rattly', 'white_foam_end'] as const).map((cs) => (
                    <button
                      key={cs}
                      type="button"
                      onClick={() => onUpdate({ respiratory: { ...draft.respiratory, coughSound: cs } })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.respiratory.coughSound === cs
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.coughSoundOptions[cs][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.coughTimingQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['excitement_leash', 'night_lying', 'at_rest', 'all_day'] as const).map((ct) => (
                    <button
                      key={ct}
                      type="button"
                      onClick={() => onUpdate({ respiratory: { ...draft.respiratory, coughTiming: ct } })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.respiratory.coughTiming === ct
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.coughTimingOptions[ct][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.coughExposureQ, lang)}</p>
                <div className="flex gap-2">
                  {(['yes', 'no'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onUpdate({ respiratory: { ...draft.respiratory, coughRecentExposure: opt } })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.respiratory.coughRecentExposure === opt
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
          )}

          <button
            type="button"
            onClick={() =>
              onUpdate({
                respiratory: { ...draft.respiratory, hasSneezingNasal: !draft.respiratory.hasSneezingNasal },
              })
            }
            className={`w-full text-left px-4 py-3 rounded-xl border-2 font-semibold min-h-[48px] flex items-center justify-between ${
              draft.respiratory.hasSneezingNasal
                ? 'border-teal-700 bg-teal-50 text-teal-950'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <span>{t(UI_TEXT.sneezeToggle, lang)}</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white border border-slate-300">
              {draft.respiratory.hasSneezingNasal ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
            </span>
          </button>

          {draft.respiratory.hasSneezingNasal && (
            <div className="pl-3 border-l-4 border-teal-600 space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.nostrilQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['left', 'right', 'both'] as const).map((ns) => (
                    <button
                      key={ns}
                      type="button"
                      onClick={() => onUpdate({ respiratory: { ...draft.respiratory, nostrilSide: ns } })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.respiratory.nostrilSide === ns
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {t(UI_TEXT[ns], lang)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.nasalDischargeQ, lang)}</p>
                <div className="flex flex-wrap gap-2">
                  {(['clear', 'thick_yellow_green', 'bloody_pink'] as const).map((nd) => (
                    <button
                      key={nd}
                      type="button"
                      onClick={() => onUpdate({ respiratory: { ...draft.respiratory, nasalDischarge: nd } })}
                      className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                        draft.respiratory.nasalDischarge === nd
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-800 border-slate-300'
                      }`}
                    >
                      {UI_TEXT.nasalDischargeOptions[nd][lang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* EYES */}
      {modules.showEyes && (
        <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.eyesTitle, lang)}</h3>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.whichEyeQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['left', 'right', 'both'] as const).map((es) => (
                <button
                  key={es}
                  type="button"
                  onClick={() => onUpdate({ eyes: { ...draft.eyes, eyeSide: es } })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                    draft.eyes.eyeSide === es
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {t(UI_TEXT[es], lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.eyeSignsQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  'squinting',
                  'pawing_face',
                  'redness',
                  'green_yellow_discharge',
                  'cloudy_bluish',
                  'bumping_into_things',
                ] as const
              ).map((sign) => {
                const active = draft.eyes.eyeSigns.includes(sign);
                return (
                  <button
                    key={sign}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        eyes: { ...draft.eyes, eyeSigns: toggleItem(draft.eyes.eyeSigns, sign) },
                      })
                    }
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.eyeSigns[sign][lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.eyeTraumaQ, lang)}</p>
            <div className="flex gap-2">
              {(['yes', 'no', 'unsure'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onUpdate({ eyes: { ...draft.eyes, eyePossibleTrauma: opt } })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                    draft.eyes.eyePossibleTrauma === opt
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {t(UI_TEXT[opt], lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.homeEyeDropsQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['no', 'saline_wash', 'leftover_or_human'] as const).map((ed) => (
                <button
                  key={ed}
                  type="button"
                  onClick={() => onUpdate({ eyes: { ...draft.eyes, homeEyeDrops: ed } })}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                    draft.eyes.homeEyeDrops === ed
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {UI_TEXT.homeEyeDropsOptions[ed][lang]}
                </button>
              ))}
            </div>
            {draft.eyes.homeEyeDrops === 'leftover_or_human' && (
              <input
                type="text"
                value={draft.eyes.homeEyeDropsName || ''}
                onChange={(e) => onUpdate({ eyes: { ...draft.eyes, homeEyeDropsName: e.target.value } })}
                placeholder={t(UI_TEXT.earDropsNamePlaceholder, lang)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white"
              />
            )}
          </div>
        </section>
      )}

      {/* LUMP / WOUND */}
      {modules.showLumpWound && (
        <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
          <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.lumpTitle, lang)}</h3>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.lumpNoticedQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['this_week', '2_4_weeks', '1_6_months', 'over_6_months'] as const).map((ln) => (
                <button
                  key={ln}
                  type="button"
                  onClick={() => onUpdate({ lumpWound: { ...draft.lumpWound, lumpFirstNoticed: ln } })}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                    draft.lumpWound.lumpFirstNoticed === ln
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {UI_TEXT.lumpNoticedOptions[ln][lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.lumpChangeQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['same_size', 'growing', 'waxes_wanes', 'color_or_opened'] as const).map((lc) => (
                <button
                  key={lc}
                  type="button"
                  onClick={() => onUpdate({ lumpWound: { ...draft.lumpWound, lumpChange: lc } })}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                    draft.lumpWound.lumpChange === lc
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {UI_TEXT.lumpChangeOptions[lc][lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.lumpFeelQ, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['soft_moveable', 'firm_hard', 'licks_chews', 'bleeding_oozing', 'painful'] as const).map((lf) => {
                const active = draft.lumpWound.lumpFeel.includes(lf);
                return (
                  <button
                    key={lf}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        lumpWound: {
                          ...draft.lumpWound,
                          lumpFeel: toggleItem(draft.lumpWound.lumpFeel, lf),
                        },
                      })
                    }
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border min-h-[44px] ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.lumpFeelOptions[lf][lang]}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
