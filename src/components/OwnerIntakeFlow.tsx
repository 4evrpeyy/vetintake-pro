'use client';

import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import {
  ChiefComplaint,
  ClinicSettings,
  IntakeDraft,
  IntakeSubmission,
  Language,
  SexStatus,
  SymptomOnset,
  WaterIntake,
} from '@/types/intake';
import { CHIEF_COMPLAINT_OPTIONS, getActiveModules } from '@/data/smartFollowUps';
import { UI_TEXT, t } from '@/data/translations';
import { createEmptyDraft } from '@/utils/intakeDefaults';
import { evaluateRedFlags, generateStaffHeadsUp } from '@/utils/triageEngine';
import { encodeIntakeForQr } from '@/utils/qrPayload';
import { generateSoapSubjective } from '@/utils/soapGenerator';
import { NumericInput } from './NumericInput';
import { SpeciesSvg } from './ClinicalSvgs';
import { RedFlagBanner } from './RedFlagBanner';
import { GIStudioModule } from './GIStudioModule';
import { BodyMapInteractive } from './BodyMapInteractive';
import { AdaptiveFollowUpsModule } from './AdaptiveFollowUpsModule';
import { PreventativesDietModule } from './PreventativesDietModule';

interface OwnerIntakeFlowProps {
  settings: ClinicSettings;
  phoneMode: boolean;
  onSubmitToRepository: (submission: IntakeSubmission) => Promise<void>;
}

export function OwnerIntakeFlow({
  settings,
  phoneMode,
  onSubmitToRepository,
}: OwnerIntakeFlowProps) {
  const [lang, setLang] = useState<Language>('en');
  const [draft, setDraft] = useState<IntakeDraft>(() => createEmptyDraft('en'));
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [submitted, setSubmitted] = useState<IntakeSubmission | null>(null);
  const [countdown, setCountdown] = useState<number>(settings.kioskResetSeconds);
  const [qrSvg, setQrSvg] = useState<string>('');
  const [copiedFallback, setCopiedFallback] = useState(false);
  const [nameError, setNameError] = useState(false);

  const updateDraft = (patch: Partial<IntakeDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    updateDraft({ preferredLanguage: nextLang });
  };

  const modules = useMemo(() => getActiveModules(draft), [draft]);
  const redFlags = useMemo(() => evaluateRedFlags(draft), [draft]);

  // Dynamic step list based on Smart Branching
  const steps = useMemo(() => {
    if (!modules.needsSickFlow) {
      return ['basics', 'prev_diet'] as const;
    }
    const hasDetailModules =
      modules.showGI ||
      modules.showBodyMap ||
      modules.showUrinary ||
      modules.showSkinEars ||
      modules.showMobility ||
      modules.showRespiratory ||
      modules.showEyes ||
      modules.showLumpWound;

    if (hasDetailModules) {
      return ['basics', 'complaints', 'details', 'prev_diet'] as const;
    }
    return ['basics', 'complaints', 'prev_diet'] as const;
  }, [modules]);

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)];

  // Kiosk auto-reset countdown
  useEffect(() => {
    if (!submitted || phoneMode) return;
    setCountdown(settings.kioskResetSeconds);
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timer);
          handleResetForNext();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, phoneMode, settings.kioskResetSeconds]);

  // Generate QR SVG in phone mode
  useEffect(() => {
    if (!submitted || !phoneMode) return;
    const payload = encodeIntakeForQr(submitted);
    QRCode.toString(payload, { type: 'svg', margin: 1, width: 240 })
      .then((svg) => setQrSvg(svg))
      .catch(() => setQrSvg(''));
  }, [submitted, phoneMode]);

  const handleResetForNext = () => {
    setSubmitted(null);
    setQrSvg('');
    setCopiedFallback(false);
    setNameError(false);
    setStepIndex(0);
    setDraft(createEmptyDraft(lang));
  };

  const handleNext = () => {
    if (currentStep === 'basics' && !draft.petName.trim()) {
      setNameError(true);
      return;
    }
    setNameError(false);
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStepIndex((i) => Math.max(i - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!draft.petName.trim()) {
      setNameError(true);
      setStepIndex(0);
      return;
    }
    const submission: IntakeSubmission = {
      ...draft,
      preferredLanguage: lang,
      id: `intake_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      clinicId: settings.clinicId,
      createdAt: new Date().toISOString(),
      status: 'new',
      redFlags: evaluateRedFlags(draft),
      staffHeadsUp: generateStaffHeadsUp(draft),
      sourceMode: phoneMode ? 'phone_qr' : 'kiosk',
    };

    if (!phoneMode) {
      await onSubmitToRepository(submission);
    }
    setSubmitted(submission);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleComplaint = (c: ChiefComplaint) => {
    const exists = draft.complaints.includes(c);
    updateDraft({
      complaints: exists ? draft.complaints.filter((x) => x !== c) : [...draft.complaints, c],
    });
  };

  // Confirmation Screen
  if (submitted) {
    if (phoneMode) {
      const handleCopySummary = async () => {
        const summary = generateSoapSubjective(submitted, 'bullets');
        try {
          await navigator.clipboard.writeText(summary);
          setCopiedFallback(true);
          setTimeout(() => setCopiedFallback(false), 2500);
        } catch {
          // ignore
        }
      };

      return (
        <div className="max-w-xl mx-auto space-y-5 py-4">
          {submitted.redFlags.length > 0 && (
            <RedFlagBanner
              redFlags={submitted.redFlags}
              lang={lang}
              clinicPhone={settings.clinicPhone}
            />
          )}

          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center mx-auto">
              <QrCode className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-slate-900">{t(UI_TEXT.phoneQrTitle, lang)}</h2>
              <p className="text-sm text-slate-600">{t(UI_TEXT.phoneQrSub, lang)}</p>
            </div>

            {qrSvg && (
              <div
                className="inline-block p-4 bg-white border-2 border-slate-200 rounded-2xl shadow-inner"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            )}

            <div className="text-xs font-medium text-slate-500">
              {submitted.petName} • {submitted.species === 'dog' ? t(UI_TEXT.dog, lang) : t(UI_TEXT.cat, lang)}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teal-700 text-white font-semibold min-h-[48px] hover:bg-teal-800"
              >
                {copiedFallback ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedFallback ? t(UI_TEXT.copied, lang) : t(UI_TEXT.copySummaryFallback, lang)}
              </button>
              <button
                type="button"
                onClick={handleResetForNext}
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold min-h-[48px] hover:bg-slate-50"
              >
                {t(UI_TEXT.startNextCheckIn, lang)}
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Lobby Kiosk Confirmation Screen with auto-reset countdown
    return (
      <div className="max-w-xl mx-auto space-y-5 py-6">
        {submitted.redFlags.length > 0 && (
          <RedFlagBanner
            redFlags={submitted.redFlags}
            lang={lang}
            clinicPhone={settings.clinicPhone}
          />
        )}

        <div className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-10 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t(UI_TEXT.kioskDoneTitle, lang)}
          </h2>
          <p className="text-base text-slate-600 leading-relaxed max-w-md mx-auto">
            {t(UI_TEXT.kioskDoneBody, lang)}
          </p>
          <div className="text-sm font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-xl py-2.5 px-4 inline-block">
            {t(UI_TEXT.kioskResetIn, lang)} <span className="font-bold">{countdown}s</span>
          </div>
          <div>
            <button
              type="button"
              onClick={handleResetForNext}
              className="px-6 py-3.5 rounded-xl bg-teal-700 text-white font-semibold min-h-[48px] hover:bg-teal-800 shadow-sm"
            >
              {t(UI_TEXT.startNextCheckIn, lang)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-10">
      {/* Pinned EN / ES Toggle + Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-slate-700">
            {settings.clinicName}
          </span>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200" role="group" aria-label="Language">
          <button
            type="button"
            onClick={() => handleLanguageChange('en')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold min-h-[36px] transition ${
              lang === 'en' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange('es')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold min-h-[36px] transition ${
              lang === 'es' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            ES
          </button>
        </div>
      </div>

      {/* Step Progress Indicator */}
      <div className="flex items-center gap-2 px-1">
        {steps.map((s, idx) => (
          <div
            key={s}
            className={`h-2 flex-1 rounded-full transition-colors ${
              idx <= stepIndex ? 'bg-teal-700' : 'bg-slate-200'
            }`}
          />
        ))}
        <span className="text-xs font-bold text-slate-500 ml-1">
          {stepIndex + 1} / {steps.length}
        </span>
      </div>

      {/* Real-Time Red-Flag Triage Safety Net */}
      <RedFlagBanner
        redFlags={redFlags}
        lang={lang}
        clinicPhone={settings.clinicPhone}
      />

      {/* STEP 1: BASICS */}
      {currentStep === 'basics' && (
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{t(UI_TEXT.step1Title, lang)}</h2>
            <p className="text-sm text-slate-600 mt-1">{t(UI_TEXT.step1Sub, lang)}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="pet-name" className="block text-sm font-semibold text-slate-800">
                {t(UI_TEXT.petNameLabel, lang)} *
              </label>
              <input
                id="pet-name"
                type="text"
                value={draft.petName}
                onChange={(e) => {
                  updateDraft({ petName: e.target.value });
                  if (nameError && e.target.value.trim()) setNameError(false);
                }}
                placeholder={t(UI_TEXT.petNamePlaceholder, lang)}
                className={`w-full px-3.5 py-3 rounded-xl border text-base text-slate-900 bg-white ${
                  nameError ? 'border-red-500 ring-2 ring-red-200' : 'border-slate-300'
                }`}
              />
              {nameError && (
                <p className="text-xs font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {lang === 'es' ? 'Por favor ingrese el nombre de su mascota.' : 'Please enter your pet’s name.'}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="owner-last-name" className="block text-sm font-semibold text-slate-800">
                {t(UI_TEXT.ownerLastNameLabel, lang)}
              </label>
              <input
                id="owner-last-name"
                type="text"
                value={draft.ownerLastName}
                onChange={(e) => updateDraft({ ownerLastName: e.target.value })}
                placeholder={t(UI_TEXT.ownerLastNamePlaceholder, lang)}
                className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-base text-slate-900 bg-white"
              />
            </div>
          </div>

          {/* Dog or Cat Visual Cards */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.speciesLabel, lang)}</p>
            <div className="grid grid-cols-2 gap-3">
              {(['dog', 'cat'] as const).map((sp) => {
                const active = draft.species === sp;
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() =>
                      updateDraft({
                        species: sp,
                        preventativeProduct: '',
                      })
                    }
                    className={`p-4 rounded-2xl border-2 flex items-center justify-center gap-3 min-h-[64px] font-bold text-base transition ${
                      active
                        ? 'border-teal-700 bg-teal-50 text-teal-900 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300'
                    }`}
                  >
                    <SpeciesSvg species={sp} />
                    <span>{t(UI_TEXT[sp], lang)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sex & Spay/Neuter Status */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.sexLabel, lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(['mn', 'mi', 'fs', 'fi', 'unsure'] as SexStatus[]).map((sx) => (
                <button
                  key={sx}
                  type="button"
                  onClick={() => updateDraft({ sexStatus: sx })}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border min-h-[44px] ${
                    draft.sexStatus === sx
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {UI_TEXT.sexOptions[sx][lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Age with custom NumericInput */}
          <div className="space-y-2">
            <label htmlFor="pet-age" className="block text-sm font-semibold text-slate-800">
              {t(UI_TEXT.ageLabel, lang)}
            </label>
            <div className="flex items-center gap-2 max-w-xs">
              <NumericInput
                id="pet-age"
                value={draft.ageValue}
                onChange={(val) => updateDraft({ ageValue: val })}
                placeholder="e.g. 4"
                className="w-28 px-3.5 py-3 rounded-xl border border-slate-300 text-base text-slate-900 bg-white"
              />
              <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                {(['years', 'months'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => updateDraft({ ageUnit: unit })}
                    className={`px-3 py-2 rounded-lg text-sm font-semibold min-h-[40px] ${
                      draft.ageUnit === unit ? 'bg-teal-700 text-white' : 'text-slate-700'
                    }`}
                  >
                    {t(UI_TEXT[unit], lang)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Visit Type */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.visitTypeLabel, lang)}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateDraft({ visitType: 'wellness' })}
                className={`p-4 rounded-2xl border-2 text-left min-h-[72px] transition ${
                  draft.visitType === 'wellness'
                    ? 'border-teal-700 bg-teal-50 text-teal-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                }`}
              >
                <div className="font-bold text-base">{t(UI_TEXT.visitWellness, lang)}</div>
                <div className="text-xs text-slate-600 mt-0.5">{t(UI_TEXT.visitWellnessSub, lang)}</div>
              </button>

              <button
                type="button"
                onClick={() => updateDraft({ visitType: 'sick' })}
                className={`p-4 rounded-2xl border-2 text-left min-h-[72px] transition ${
                  draft.visitType === 'sick'
                    ? 'border-teal-700 bg-teal-50 text-teal-950'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                }`}
              >
                <div className="font-bold text-base">{t(UI_TEXT.visitSick, lang)}</div>
                <div className="text-xs text-slate-600 mt-0.5">{t(UI_TEXT.visitSickSub, lang)}</div>
              </button>
            </div>
          </div>

          {/* Optional Wellness Concern Chip */}
          {draft.visitType === 'wellness' && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.wellnessConcernChip, lang)}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateDraft({ wellnessHasConcern: false })}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border min-h-[44px] ${
                    !draft.wellnessHasConcern
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {t(UI_TEXT.wellnessConcernNo, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => updateDraft({ wellnessHasConcern: true })}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border min-h-[44px] ${
                    draft.wellnessHasConcern
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  {t(UI_TEXT.wellnessConcernYes, lang)}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* STEP 2: CHIEF COMPLAINTS & BASELINES */}
      {currentStep === 'complaints' && (
        <div className="space-y-5">
          <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{t(UI_TEXT.step2Title, lang)}</h2>
              <p className="text-sm text-slate-600 mt-1">{t(UI_TEXT.step2Sub, lang)}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CHIEF_COMPLAINT_OPTIONS.map((opt) => {
                const active = draft.complaints.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleComplaint(opt.id)}
                    className={`p-4 rounded-2xl border-2 text-left min-h-[64px] transition flex items-start justify-between gap-2 ${
                      active
                        ? 'border-teal-700 bg-teal-50 text-teal-950 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm sm:text-base">{opt.label[lang]}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{opt.sublabel[lang]}</div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                        active ? 'bg-teal-700 border-teal-700 text-white' : 'border-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Baseline 1-Tap Visual Cards */}
          <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
            <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.baselinesTitle, lang)}</h3>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.energyLabel, lang)}</p>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateDraft({ energyLevel: lvl })}
                    className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border min-h-[48px] text-left sm:text-center ${
                      draft.energyLevel === lvl
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.energyScale[lvl][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.appetiteLabel, lang)}</p>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateDraft({ appetiteLevel: lvl })}
                    className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border min-h-[48px] text-left sm:text-center ${
                      draft.appetiteLevel === lvl
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.appetiteScale[lvl][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.waterLabel, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['less', 'normal', 'more'] as WaterIntake[]).map((wi) => (
                  <button
                    key={wi}
                    type="button"
                    onClick={() => updateDraft({ waterIntake: wi })}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold border min-h-[44px] ${
                      draft.waterIntake === wi
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.waterOptions[wi][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{t(UI_TEXT.onsetLabel, lang)}</p>
              <div className="flex flex-wrap gap-2">
                {(['today', '1_2_days', '3_7_days', '1_4_weeks', 'over_1_month'] as SymptomOnset[]).map((on) => (
                  <button
                    key={on}
                    type="button"
                    onClick={() => updateDraft({ symptomOnset: on })}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border min-h-[44px] ${
                      draft.symptomOnset === on
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-800 border-slate-300'
                    }`}
                  >
                    {UI_TEXT.onsetOptions[on][lang]}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Safety Check */}
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300 space-y-2.5">
              <p className="text-sm font-bold text-amber-950">{t(UI_TEXT.emergencyCheckTitle, lang)}</p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => updateDraft({ seizureOrCollapse: !draft.seizureOrCollapse })}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-medium min-h-[44px] flex items-center justify-between ${
                    draft.seizureOrCollapse
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  <span>{t(UI_TEXT.seizureCollapseLabel, lang)}</span>
                  <span className="font-bold text-xs ml-2">
                    {draft.seizureOrCollapse ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => updateDraft({ toxinExposure: !draft.toxinExposure })}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-medium min-h-[44px] flex items-center justify-between ${
                    draft.toxinExposure
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-slate-800 border-slate-300'
                  }`}
                >
                  <span>{t(UI_TEXT.toxinExposureLabel, lang)}</span>
                  <span className="font-bold text-xs ml-2">
                    {draft.toxinExposure ? t(UI_TEXT.yes, lang) : t(UI_TEXT.no, lang)}
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* STEP 3: SMART BRANCHED VISUAL MODULES & 20-YEAR TECH FOLLOW-UPS */}
      {currentStep === 'details' && (
        <div className="space-y-6">
          {modules.showGI && (
            <GIStudioModule
              gi={draft.gi}
              petName={draft.petName}
              lang={lang}
              onChange={(gi) => updateDraft({ gi })}
            />
          )}

          {modules.showBodyMap && (
            <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-sm space-y-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{t(UI_TEXT.bodyMapTitle, lang)}</h3>
                <p className="text-sm text-slate-600">{t(UI_TEXT.bodyMapSub, lang)}</p>
              </div>
              <BodyMapInteractive
                species={draft.species}
                lang={lang}
                pins={draft.bodyMapPins}
                onChange={(bodyMapPins) => updateDraft({ bodyMapPins })}
              />
            </section>
          )}

          <AdaptiveFollowUpsModule
            draft={draft}
            modules={modules}
            lang={lang}
            onUpdate={updateDraft}
          />
        </div>
      )}

      {/* STEP 4 (OR STEP 2 FOR WELLNESS): PREVENTATIVES, DIET, HOME CARE & COMFORT */}
      {currentStep === 'prev_diet' && (
        <PreventativesDietModule draft={draft} lang={lang} onUpdate={updateDraft} />
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-3 pt-2">
        {stepIndex > 0 ? (
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold min-h-[48px] hover:bg-slate-50"
          >
            <ChevronLeft className="w-4 h-4" />
            {t(UI_TEXT.back, lang)}
          </button>
        ) : (
          <div />
        )}

        {stepIndex < steps.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-xl bg-teal-700 text-white font-semibold min-h-[48px] hover:bg-teal-800 shadow-sm"
          >
            {t(UI_TEXT.next, lang)}
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-teal-700 text-white font-bold min-h-[52px] hover:bg-teal-800 shadow-md"
          >
            <CheckCircle2 className="w-5 h-5" />
            {t(UI_TEXT.submit, lang)}
          </button>
        )}
      </div>
    </div>
  );
}
