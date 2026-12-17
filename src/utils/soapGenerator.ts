import {
  BodyMapPin,
  BodyPinTag,
  BodyZone,
  ChiefComplaint,
  IntakeSubmission,
  SexStatus,
} from '@/types/intake';
import { getPreventativesForSpecies } from '@/data/smartFollowUps';

const SEX_MAP: Record<SexStatus, string> = {
  mn: 'MN',
  mi: 'MI',
  fs: 'FS',
  fi: 'FI',
  unsure: 'Sex/alter status unsure',
};

const COMPLAINT_MAP: Record<ChiefComplaint, string> = {
  gi: 'GI (vomiting/diarrhea)',
  skin_ears: 'Dermatology / Otic',
  urinary: 'Urinary / PU-PD',
  mobility: 'Musculoskeletal / Lameness',
  respiratory: 'Respiratory',
  eyes: 'Ophthalmic',
  lump_wound: 'Mass / Wound',
  lethargy_behavior: 'Lethargy / Anorexia / Behavioral',
};

const ONSET_MAP: Record<string, string> = {
  today: 'started today (<24h)',
  '1_2_days': '1–2 days duration',
  '3_7_days': '3–7 days duration',
  '1_4_weeks': '1–4 weeks duration',
  over_1_month: '>1 month / chronic duration',
};

const BODY_ZONE_CLINICAL: Record<BodyZone, string> = {
  head_face: 'cranial/facial region',
  ear: 'pinna/ear canal',
  eye: 'periocular/ocular region',
  mouth_chin: 'oral/mentum region',
  neck: 'cervical region',
  chest_ribs: 'lateral thorax',
  belly_abdomen: 'ventral/lateral abdomen',
  back_spine: 'dorsal thoracolumbar region',
  tail_rear: 'perineal/caudal region',
  front_leg_paw: 'forelimb/paw',
  hind_leg_paw: 'hindlimb/paw',
};

const BODY_TAG_CLINICAL: Record<BodyPinTag, string> = {
  lump_bump: 'mass/nodule',
  rash_redness: 'erythema/rash',
  wound_cut: 'laceration/wound',
  licking_itchy: 'pruritus/self-trauma',
  sore_limping: 'focal pain/lameness',
  swelling: 'localized swelling',
};

export function formatBodyPinClinical(pin: BodyMapPin): string {
  const side = pin.side === 'left' ? 'Left' : 'Right';
  const zone = BODY_ZONE_CLINICAL[pin.zone] || pin.zone;
  const tag = BODY_TAG_CLINICAL[pin.tag] || pin.tag;
  return `${side} ${zone} (${tag})`;
}

export function generateSoapSubjective(
  intake: IntakeSubmission,
  format: 'bullets' | 'narrative' = 'bullets'
): string {
  const lines: string[] = [];

  // 1. Red Flag Banner at absolute top
  if (intake.redFlags.length > 0) {
    lines.push('[!!! RED FLAG TRIAGE ALERT !!!]');
    for (const rf of intake.redFlags) {
      lines.push(`  * ${rf.staffLabel}: ${rf.reason}`);
    }
    lines.push('');
  }

  // 2. Staff Heads-Up strip
  if (intake.staffHeadsUp.length > 0) {
    lines.push('[STAFF HEADS-UP]');
    for (const hu of intake.staffHeadsUp) {
      lines.push(`  * ${hu.title}: ${hu.detail}`);
    }
    lines.push('');
  }

  // 3. Header
  const speciesLabel = intake.species === 'dog' ? 'Canine' : 'Feline';
  const ageStr = intake.ageValue ? `${intake.ageValue} ${intake.ageUnit}` : 'Age N/A';
  const ownerStr = intake.ownerLastName ? ` (${intake.ownerLastName})` : '';
  const visitLabel =
    intake.visitType === 'wellness'
      ? intake.wellnessHasConcern
        ? 'Wellness + New Concern'
        : 'Wellness / Preventive Care'
      : 'Sick / Concern / Recheck';

  lines.push(
    `S: ${intake.petName}${ownerStr} — ${speciesLabel}, ${SEX_MAP[intake.sexStatus]}, ${ageStr} | Visit: ${visitLabel}`
  );
  if (intake.preferredLanguage === 'es') {
    lines.push('Preferred Owner Language: Spanish (translate discharge/counseling as needed)');
  }

  const clinicalSections: string[] = [];

  // Presenting complaints & baselines
  const isHealthyWellness = intake.visitType === 'wellness' && !intake.wellnessHasConcern;
  if (isHealthyWellness) {
    clinicalSections.push('Presenting for routine wellness exam / preventive care; no owner concerns reported.');
  } else {
    const complaintLabels = intake.complaints.map((c) => COMPLAINT_MAP[c] || c);
    clinicalSections.push(
      `Chief Complaint(s): ${complaintLabels.length > 0 ? complaintLabels.join(', ') : 'General check'}`
    );
    clinicalSections.push(`Onset/Duration: ${ONSET_MAP[intake.symptomOnset] || intake.symptomOnset}`);
  }

  const waterDesc =
    intake.waterIntake === 'more'
      ? 'polydipsia (drinking much more than normal)'
      : intake.waterIntake === 'less'
      ? 'decreased water intake'
      : 'normal water intake';
  clinicalSections.push(
    `Baselines: Energy ${intake.energyLevel}/5, Appetite ${intake.appetiteLevel}/5, Water: ${waterDesc}.`
  );

  // GI Details
  if (intake.complaints.includes('gi')) {
    const giParts: string[] = [];
    if (intake.gi.hasDiarrheaOrStoolIssue) {
      const modMap: Record<string, string> = {
        bright_red_blood: 'frank hematochezia',
        dark_tarry: 'melena',
        mucus: 'mucoid stool',
        straining: 'tenesmus/dyschezia',
        house_accidents: 'inappropriate defecation indoors',
        worms_rice: 'suspected proglottids/parasites',
        no_bm_48h: 'no BM >48h',
      };
      const mods = intake.gi.stoolModifiers.map((m) => modMap[m] || m);
      const tripMap: Record<string, string> = {
        large_watery: 'large-volume watery diarrhea',
        frequent_small_straining: 'frequent small-volume trips with straining (large-bowel pattern)',
        mix: 'mixed small/large-bowel pattern',
      };
      giParts.push(
        `Stool: Fecal Score ${intake.gi.fecalScore ?? 'N/A'}/7${
          mods.length ? ` with ${mods.join(', ')}` : ''
        }${intake.gi.diarrheaTripPattern ? ` (${tripMap[intake.gi.diarrheaTripPattern]})` : ''}`
      );
      if (intake.gi.otherPetsSoftStool) {
        giParts.push(`Other household pets soft stool: ${intake.gi.otherPetsSoftStool.replace('_', ' ')}`);
      }
      if (intake.gi.giRecentExposure === 'yes') {
        giParts.push('Recent boarding/daycare/groomer/dog park exposure (<2 wks)');
      }
    }

    if (intake.gi.hasVomitingOrRegurg) {
      const contentMap: Record<string, string> = {
        undigested_food: 'undigested food',
        yellow_bile: 'bilious',
        white_foam: 'white foam',
        pink_blood: 'hematemesis/pink-tinged',
        coffee_ground: 'coffee-ground emesis',
      };
      const contents = intake.gi.vomitContents.map((c) => contentMap[c] || c);
      const mech =
        intake.gi.vomitType === 'vomiting'
          ? 'true emesis'
          : intake.gi.vomitType === 'regurgitation'
          ? 'regurgitation'
          : 'emesis vs regurgitation unsure';
      const contentSuffix = contents.length ? ` (${contents.join(', ')})` : '';
      const freqStr = intake.gi.vomitFrequency ? ` x${intake.gi.vomitFrequency.replace('_', '–').replace('over_', '>')}` : '';
      giParts.push(`Upper GI: ${mech}${contentSuffix}${freqStr}`);

      if (intake.gi.keepsWaterDown) {
        const kwMap: Record<string, string> = {
          yes: 'keeping water down',
          vomits_after_drinking: 'vomits shortly after drinking water',
          not_tried: 'water not yet offered',
        };
        giParts.push(`Hydration tolerance: ${kwMap[intake.gi.keepsWaterDown]}`);
      }
      if (intake.gi.vomitTiming) {
        giParts.push(`Timing: ${intake.gi.vomitTiming.replaceAll('_', ' ')}`);
      }
      if (intake.gi.unusualChewItem && intake.gi.unusualChewItem !== 'nothing_noticed') {
        giParts.push(`Possible foreign material exposure: ${intake.gi.unusualChewItem.replaceAll('_', '/')}`);
      }
    }

    if (intake.gi.giExposures.length > 0) {
      giParts.push(`Exposures: ${intake.gi.giExposures.map((e) => e.replaceAll('_', ' ')).join(', ')}`);
    }

    if (giParts.length > 0) {
      clinicalSections.push(`GI: ${giParts.join('; ')}.`);
    }
  }

  // Urinary Details
  if (intake.complaints.includes('urinary')) {
    const uParts: string[] = [];
    if (intake.urinary.urinaryPattern === 'straining' || intake.urinary.urinaryPattern === 'both') {
      uParts.push('stranguria/pollakiuria');
    }
    if (intake.urinary.urinaryPattern === 'drinking_peeing_more' || intake.urinary.urinaryPattern === 'both') {
      uParts.push('PU/PD');
    }
    if (intake.urinary.urineOutput) {
      const outMap: Record<string, string> = {
        normal: 'normal urine volume',
        few_drops: 'only few drops voided',
        nothing: 'anuric / dry straining trips',
        unsure: 'urine output uncertain',
      };
      uParts.push(`Output: ${outMap[intake.urinary.urineOutput]}`);
    }
    if (intake.urinary.urinarySigns.length > 0) {
      uParts.push(`Signs: ${intake.urinary.urinarySigns.map((s) => s.replaceAll('_', ' ')).join(', ')}`);
    }
    if (intake.species === 'cat' && intake.urinary.catLitterStress === 'yes') {
      uParts.push('recent litter box / environmental stressor reported');
    }
    if (intake.urinary.accidentPattern) {
      uParts.push(
        `Pattern: ${
          intake.urinary.accidentPattern === 'wet_spots_asleep'
            ? 'sleep-associated urinary incontinence'
            : intake.urinary.accidentPattern === 'asking_out_flooding'
            ? 'increased voiding frequency/volume'
            : 'both sleep-associated leaking and increased frequency'
        }`
      );
    }
    if (intake.urinary.urinaryAppetiteWeight && intake.urinary.urinaryAppetiteWeight !== 'no_change') {
      uParts.push(`Appetite/wt: ${intake.urinary.urinaryAppetiteWeight.replaceAll('_', ' ')}`);
    }
    if (uParts.length > 0) {
      clinicalSections.push(`Urinary: ${uParts.join('; ')}.`);
    }
  }

  // Skin / Ears
  if (intake.complaints.includes('skin_ears')) {
    const seParts: string[] = [];
    if (intake.skinEars.hasSkinItch) {
      seParts.push(
        `Pruritus score ${intake.skinEars.itchScore ?? 'N/A'}/10 (${
          intake.skinEars.itchPattern?.replace('_', ' ') || 'pattern N/A'
        })`
      );
      if (intake.skinEars.allPetsFleaPrev) {
        seParts.push(`All household pets on flea prev: ${intake.skinEars.allPetsFleaPrev.replaceAll('_', ' ')}`);
      }
    }
    if (intake.skinEars.hasEarIssue) {
      const side = intake.skinEars.earSide ? intake.skinEars.earSide.toUpperCase() : 'side N/A';
      const signs = intake.skinEars.earSigns.map((s) => s.replaceAll('_', ' ')).join(', ');
      seParts.push(`Otic (${side}): ${signs || 'ear discomfort'}`);
      if (intake.skinEars.recentBathOrSwim === 'yes') seParts.push('recent bath/swimming (<7d)');
      if (intake.skinEars.recentEarDrops === 'yes') {
        seParts.push(
          `prior ear cleaner/drops within 24–48h${
            intake.skinEars.recentEarDropsName ? ` (${intake.skinEars.recentEarDropsName})` : ''
          }`
        );
      }
    }
    if (seParts.length > 0) clinicalSections.push(`Derm/Otic: ${seParts.join('; ')}.`);
  }

  // Mobility
  if (intake.complaints.includes('mobility')) {
    const mParts: string[] = [];
    if (intake.mobility.limpingLeg) mParts.push(`Limb: ${intake.mobility.limpingLeg.replaceAll('_', ' ')}`);
    if (intake.mobility.weightBearing) mParts.push(`Gait: ${intake.mobility.weightBearing.replaceAll('_', ' ')}`);
    if (intake.mobility.limpOnset) mParts.push(`Onset: ${intake.mobility.limpOnset.replaceAll('_', ' ')}`);
    if (intake.mobility.limpWorstTiming) mParts.push(`Worst: ${intake.mobility.limpWorstTiming.replaceAll('_', ' ')}`);
    if (mParts.length > 0) clinicalSections.push(`MSK: ${mParts.join('; ')}.`);
  }

  // Respiratory
  if (intake.complaints.includes('respiratory')) {
    const rParts: string[] = [];
    if (intake.respiratory.hasCoughing) {
      rParts.push(
        `Cough: ${intake.respiratory.coughSound?.replaceAll('_', ' ') || 'present'}${
          intake.respiratory.coughTiming ? ` (${intake.respiratory.coughTiming.replaceAll('_', ' ')})` : ''
        }`
      );
      if (intake.respiratory.coughRecentExposure === 'yes') {
        rParts.push('boarding/grooming/daycare/dog park exposure within 14d');
      }
    }
    if (intake.respiratory.hasSneezingNasal) {
      const side = intake.respiratory.nostrilSide || 'unspecified';
      rParts.push(
        `Nasal/sneezing: ${side} nostril(s), ${intake.respiratory.nasalDischarge?.replaceAll('_', '/') || 'discharge N/A'}`
      );
    }
    if (rParts.length > 0) clinicalSections.push(`Respiratory: ${rParts.join('; ')}.`);
  }

  // Eyes
  if (intake.complaints.includes('eyes')) {
    const eParts: string[] = [];
    if (intake.eyes.eyeSide) eParts.push(`Eye(s): ${intake.eyes.eyeSide}`);
    if (intake.eyes.eyeSigns.length > 0) {
      eParts.push(`Signs: ${intake.eyes.eyeSigns.map((s) => s.replaceAll('_', ' ')).join(', ')}`);
    }
    if (intake.eyes.eyePossibleTrauma && intake.eyes.eyePossibleTrauma !== 'no') {
      eParts.push(`Trauma/scratch exposure: ${intake.eyes.eyePossibleTrauma}`);
    }
    if (intake.eyes.homeEyeDrops && intake.eyes.homeEyeDrops !== 'no') {
      eParts.push(
        `Home eye drops: ${intake.eyes.homeEyeDrops.replaceAll('_', ' ')}${
          intake.eyes.homeEyeDropsName ? ` (${intake.eyes.homeEyeDropsName})` : ''
        }`
      );
    }
    if (eParts.length > 0) clinicalSections.push(`Ophthalmic: ${eParts.join('; ')}.`);
  }

  // Lump / Wound
  if (intake.complaints.includes('lump_wound')) {
    const lParts: string[] = [];
    if (intake.lumpWound.lumpFirstNoticed) {
      lParts.push(`Noticed: ${intake.lumpWound.lumpFirstNoticed.replaceAll('_', ' ')}`);
    }
    if (intake.lumpWound.lumpChange) {
      lParts.push(
        intake.lumpWound.lumpChange === 'waxes_wanes'
          ? 'reportedly waxes & wanes in size'
          : `Change: ${intake.lumpWound.lumpChange.replaceAll('_', ' ')}`
      );
    }
    if (intake.lumpWound.lumpFeel.length > 0) {
      lParts.push(`Characteristics: ${intake.lumpWound.lumpFeel.map((f) => f.replaceAll('_', ' ')).join(', ')}`);
    }
    if (lParts.length > 0) clinicalSections.push(`Mass/Wound: ${lParts.join('; ')}.`);
  }

  // Body Map Pins
  if (intake.bodyMapPins.length > 0) {
    const pinStrs = intake.bodyMapPins.map((p, idx) => `#${idx + 1} ${formatBodyPinClinical(p)}`);
    clinicalSections.push(`Body Map Locations: ${pinStrs.join('; ')}.`);
  }

  // Preventatives & Diet
  const prevList = getPreventativesForSpecies(intake.species);
  const prevObj = prevList.find((p) => p.id === intake.preventativeProduct);
  const prevName =
    intake.preventativeProduct === 'other' && intake.preventativeOtherText
      ? intake.preventativeOtherText
      : prevObj?.label.en || 'Not specified';
  const lastDose = intake.preventativeLastDose ? intake.preventativeLastDose.replaceAll('_', ' ') : 'timing N/A';
  clinicalSections.push(`Preventatives: ${prevName} (Last dose: ${lastDose}).`);

  const dietParts: string[] = [];
  if (intake.dietBrandText) dietParts.push(intake.dietBrandText);
  if (intake.dietTypes.length > 0) dietParts.push(intake.dietTypes.join('/'));
  if (intake.dietCupSize) {
    const cupMap: Record<string, string> = {
      standard_8oz: 'standard 8-oz measuring cup',
      large_12_16oz: 'large drinking cup/scoop (~12–16 oz)',
      free_fed: 'free-fed',
    };
    dietParts.push(cupMap[intake.dietCupSize]);
  }
  if (intake.mealsPerDay) dietParts.push(`${intake.mealsPerDay}/day`);
  if (intake.dietExtras.length > 0) {
    dietParts.push(`extras: ${intake.dietExtras.map((e) => e.replaceAll('_', ' ')).join(', ')}`);
  }
  clinicalSections.push(`Diet: ${dietParts.length > 0 ? dietParts.join(', ') : 'Not specified'}.`);

  // Medications & 72h Home Treatments
  if (intake.regularMedsText.trim()) {
    clinicalSections.push(
      `Current Meds: ${intake.regularMedsText.trim()} (dose given today: ${intake.gaveRegularMedToday ? 'Yes' : 'No'}).`
    );
  } else {
    clinicalSections.push('Current Meds: None reported.');
  }

  if (intake.homeTreatments72h.length > 0 && !intake.homeTreatments72h.includes('nothing')) {
    const htMap: Record<string, string> = {
      leftover_nsaid: 'leftover pet NSAID',
      leftover_gaba_traz: 'leftover gabapentin/trazodone',
      benadryl: 'diphenhydramine/allergy OTC',
      pepto_pepcid_pumpkin: 'Pepto-Bismol/famotidine/pumpkin',
      human_pain_med: 'human OTC pain reliever (Ibuprofen/Tylenol/Aspirin)',
      topical_or_drops: 'topical/otic/ophthalmic drops',
    };
    const items = intake.homeTreatments72h.map((h) => htMap[h] || h);
    clinicalSections.push(
      `72h Home Treatments: ${items.join(', ')}${
        intake.homeTreatmentDetail ? ` (${intake.homeTreatmentDetail})` : ''
      }.`
    );
  } else {
    clinicalSections.push('72h Home Treatments: None.');
  }

  // Owner #1 Question
  if (intake.topQuestion.trim()) {
    clinicalSections.push(`Owner #1 Question: "${intake.topQuestion.trim()}"`);
  }

  if (format === 'bullets') {
    for (const sec of clinicalSections) {
      lines.push(`- ${sec}`);
    }
  } else {
    lines.push(clinicalSections.join(' '));
  }

  return lines.join('\n');
}
