import { IntakeDraft, RedFlagAlert, StaffHeadsUp } from '@/types/intake';

export function evaluateRedFlags(draft: IntakeDraft): RedFlagAlert[] {
  const flags: RedFlagAlert[] = [];

  // 1. Male or Unsure Cat + straining in litter box with few drops or no urine
  const isMaleOrUnsureCat =
    draft.species === 'cat' &&
    (draft.sexStatus === 'mn' || draft.sexStatus === 'mi' || draft.sexStatus === 'unsure');
  const isStraining =
    draft.complaints.includes('urinary') &&
    (draft.urinary.urinaryPattern === 'straining' || draft.urinary.urinaryPattern === 'both');
  const lowOrNoUrine =
    draft.urinary.urineOutput === 'few_drops' || draft.urinary.urineOutput === 'nothing';

  if (isMaleOrUnsureCat && isStraining && lowOrNoUrine) {
    flags.push({
      code: 'URGENT_URINARY_FLAG',
      staffLabel: 'URGENT URINARY FLAG',
      reason: `Male/unsure cat straining with ${
        draft.urinary.urineOutput === 'nothing' ? 'no urine output (dry trips)' : 'only a few drops'
      }.`,
    });
  }

  // 2. Unproductive retching + bloated or tight belly
  if (draft.gi.bloatedBellyRetching) {
    flags.push({
      code: 'URGENT_BLOAT_FLAG',
      staffLabel: 'URGENT ABDOMINAL / BLOAT FLAG',
      reason: 'Unproductive retching with bloated or tight abdomen reported.',
    });
  }

  // 3. Open-mouth breathing (cats), rapid labored belly breathing at rest, or pale/white/blue gums
  if (draft.respiratory.urgentBreathingSigns.length > 0) {
    const details: string[] = [];
    if (draft.respiratory.urgentBreathingSigns.includes('open_mouth_cat')) {
      details.push('open-mouth breathing');
    }
    if (draft.respiratory.urgentBreathingSigns.includes('labored_belly_rest')) {
      details.push('rapid/labored belly breathing at rest');
    }
    if (draft.respiratory.urgentBreathingSigns.includes('pale_blue_gums')) {
      details.push('pale/white/blue gums');
    }
    flags.push({
      code: 'URGENT_RESPIRATORY_FLAG',
      staffLabel: 'URGENT RESPIRATORY / PERFUSION FLAG',
      reason: `Reported: ${details.join(', ')}.`,
    });
  }

  // 4. Active seizure, collapse, coffee-ground vomit, or toxin/human pain reliever
  const hasCoffeeGround = draft.gi.vomitContents.includes('coffee_ground');
  const hasHumanPainMed = draft.homeTreatments72h.includes('human_pain_med');
  const hasToxin = draft.toxinExposure || draft.gi.giExposures.includes('human_med_toxin');

  if (draft.seizureOrCollapse || hasCoffeeGround || hasHumanPainMed || hasToxin) {
    const reasons: string[] = [];
    if (draft.seizureOrCollapse) reasons.push('active seizure / collapse / unable to stand');
    if (hasCoffeeGround) reasons.push('dark coffee-ground vomit');
    if (hasHumanPainMed) reasons.push('human OTC pain reliever given (Ibuprofen/Tylenol/Aspirin)');
    if (hasToxin) reasons.push('suspected toxin or human medication ingestion');

    flags.push({
      code: 'URGENT_EMERGENCY_TOXIN_FLAG',
      staffLabel: 'URGENT EMERGENCY / TOXIN FLAG',
      reason: reasons.join('; '),
    });
  }

  return flags;
}

export function generateStaffHeadsUp(draft: IntakeDraft): StaffHeadsUp[] {
  const alerts: StaffHeadsUp[] = [];

  // 1. Washout / Med Conflict Alert
  const hasLeftoverNsaid = draft.homeTreatments72h.includes('leftover_nsaid');
  const hasPepto = draft.homeTreatments72h.includes('pepto_pepcid_pumpkin');
  const hasHumanPain = draft.homeTreatments72h.includes('human_pain_med');
  if (hasLeftoverNsaid || hasPepto || hasHumanPain) {
    const items: string[] = [];
    if (hasLeftoverNsaid) items.push('leftover pet NSAID');
    if (hasPepto) items.push('Pepto-Bismol / Pepcid / pumpkin');
    if (hasHumanPain) items.push('human OTC pain reliever');
    alerts.push({
      category: 'washout',
      title: 'Home Med / Washout Alert',
      detail: `Owner reported ${items.join(', ')} within 72h${
        draft.homeTreatmentDetail ? ` (${draft.homeTreatmentDetail})` : ''
      }. Verify washout before administering NSAIDs or steroids.`,
    });
  }

  // 2. Sample / Exam Timing Alert (Cytology & Prior Eye Meds)
  if (draft.complaints.includes('skin_ears') && draft.skinEars.hasEarIssue && draft.skinEars.recentEarDrops === 'yes') {
    alerts.push({
      category: 'cytology',
      title: 'Cytology Heads-Up',
      detail: `Ear cleaner or drops applied within 24–48h${
        draft.skinEars.recentEarDropsName ? ` (${draft.skinEars.recentEarDropsName})` : ''
      }. May alter ear cytology / otoscopic exam.`,
    });
  }

  if (
    draft.complaints.includes('eyes') &&
    (draft.eyes.homeEyeDrops === 'leftover_or_human' || draft.eyes.homeEyeDrops === 'saline_wash')
  ) {
    alerts.push({
      category: 'cytology',
      title: 'Prior Eye Meds Heads-Up',
      detail: `${
        draft.eyes.homeEyeDrops === 'saline_wash'
          ? 'Plain saline wash applied at home'
          : 'Leftover pet or human eye drops applied at home'
      }${draft.eyes.homeEyeDropsName ? ` (${draft.eyes.homeEyeDropsName})` : ''}.`,
    });
  }

  // 3. Contagious / Isolation Awareness
  if (
    draft.complaints.includes('respiratory') &&
    draft.respiratory.hasCoughing &&
    draft.respiratory.coughRecentExposure === 'yes'
  ) {
    alerts.push({
      category: 'isolation',
      title: 'Isolation Awareness',
      detail:
        'Coughing with boarding, grooming, daycare, or dog park exposure in the past 14 days. Consider direct-to-room / isolation protocol.',
    });
  }

  // 4. High-Yield Pattern Cues
  const highYieldCues: string[] = [];
  if (draft.complaints.includes('lump_wound') && draft.lumpWound.lumpChange === 'waxes_wanes') {
    highYieldCues.push('Waxing & Waning Mass: Mass reportedly grows and shrinks in size');
  }
  if (draft.complaints.includes('mobility') && draft.mobility.weightBearing === 'non_weight_bearing') {
    highYieldCues.push('Non-weight-bearing lameness reported');
  }
  if (
    draft.complaints.includes('respiratory') &&
    draft.respiratory.hasSneezingNasal &&
    (draft.respiratory.nostrilSide === 'left' || draft.respiratory.nostrilSide === 'right')
  ) {
    highYieldCues.push(
      `Unilateral nasal discharge (${draft.respiratory.nostrilSide === 'left' ? 'Left' : 'Right'} nostril only)`
    );
  }
  if (draft.complaints.includes('gi') && draft.gi.hasVomitingOrRegurg && draft.gi.keepsWaterDown === 'vomits_after_drinking') {
    highYieldCues.push('Unable to keep water down (vomits shortly after drinking)');
  }
  if (draft.complaints.includes('skin_ears') && draft.skinEars.earSigns.includes('head_tilt')) {
    highYieldCues.push('Head tilt reported');
  }
  if (
    draft.complaints.includes('urinary') &&
    (draft.urinary.accidentPattern === 'wet_spots_asleep' || draft.urinary.accidentPattern === 'both')
  ) {
    highYieldCues.push('Sleep-associated urinary leaking reported');
  }

  for (const cue of highYieldCues) {
    alerts.push({
      category: 'high_yield',
      title: 'High-Yield Clinical Cue',
      detail: cue,
    });
  }

  // 5. Handling & Sedation Cue
  const hasHandlingNotes = draft.comfortPreferences.length > 0;
  if (hasHandlingNotes) {
    const labels: Record<string, string> = {
      loves_treats: 'Loves treats & attention',
      shy: 'Shy / slow warm-up',
      sensitive_paws_ears_mouth: 'Sensitive paws/ears/mouth',
      nervous_other_pets: 'Nervous around other pets in lobby',
      calming_meds_given: 'Pre-visit calming meds given',
    };
    const timingMap: Record<string, string> = {
      under_1h: '< 1 hr ago',
      '1_3h': '1–3 hrs ago',
      over_3h: '> 3 hrs ago',
    };
    const parts = draft.comfortPreferences.map((p) => {
      if (p === 'calming_meds_given' && draft.calmingMedsTiming) {
        return `${labels[p]} (${timingMap[draft.calmingMedsTiming] || draft.calmingMedsTiming})`;
      }
      return labels[p] || p;
    });
    alerts.push({
      category: 'handling',
      title: 'Handling & Fear-Free Cue',
      detail: parts.join(' • '),
    });
  }

  return alerts;
}
