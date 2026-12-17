export type Language = 'en' | 'es';

export type Species = 'dog' | 'cat';

export type SexStatus = 'mn' | 'mi' | 'fs' | 'fi' | 'unsure';

export type AgeUnit = 'years' | 'months';

export type VisitType = 'wellness' | 'sick';

export type ChiefComplaint =
  | 'gi'
  | 'skin_ears'
  | 'urinary'
  | 'mobility'
  | 'respiratory'
  | 'eyes'
  | 'lump_wound'
  | 'lethargy_behavior';

export type WaterIntake = 'less' | 'normal' | 'more';

export type SymptomOnset =
  | 'today'
  | '1_2_days'
  | '3_7_days'
  | '1_4_weeks'
  | 'over_1_month';

export type StoolModifier =
  | 'bright_red_blood'
  | 'dark_tarry'
  | 'mucus'
  | 'straining'
  | 'house_accidents'
  | 'worms_rice'
  | 'no_bm_48h';

export type VomitContent =
  | 'undigested_food'
  | 'yellow_bile'
  | 'white_foam'
  | 'pink_blood'
  | 'coffee_ground';

export type GIExposure =
  | 'trash'
  | 'new_food'
  | 'toy_sock_string'
  | 'grass_plants'
  | 'human_med_toxin';

export type BodyZone =
  | 'head_face'
  | 'ear'
  | 'eye'
  | 'mouth_chin'
  | 'neck'
  | 'chest_ribs'
  | 'belly_abdomen'
  | 'back_spine'
  | 'tail_rear'
  | 'front_leg_paw'
  | 'hind_leg_paw';

export type BodyPinTag =
  | 'lump_bump'
  | 'rash_redness'
  | 'wound_cut'
  | 'licking_itchy'
  | 'sore_limping'
  | 'swelling';

export interface BodyMapPin {
  id: string;
  side: 'left' | 'right';
  zone: BodyZone;
  x: number;
  y: number;
  tag: BodyPinTag;
}

export interface GIDetails {
  hasDiarrheaOrStoolIssue: boolean;
  fecalScore?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  stoolModifiers: StoolModifier[];
  diarrheaTripPattern?: 'large_watery' | 'frequent_small_straining' | 'mix';
  otherPetsSoftStool?: 'yes' | 'no' | 'only_pet';
  giRecentExposure?: 'yes' | 'no';
  hasVomitingOrRegurg: boolean;
  vomitType?: 'vomiting' | 'regurgitation' | 'unsure';
  vomitFrequency?: '1x' | '2_3x' | '4_6x' | 'over_6x';
  vomitContents: VomitContent[];
  giExposures: GIExposure[];
  keepsWaterDown?: 'yes' | 'vomits_after_drinking' | 'not_tried';
  vomitTiming?: 'right_after_eating' | 'hours_after' | 'empty_stomach_morning' | 'random';
  unusualChewItem?: 'toy_sock_fabric' | 'string_ribbon_hairtie' | 'bone_corncob_trash' | 'nothing_noticed';
  bloatedBellyRetching?: boolean;
}

export interface UrinaryDetails {
  urinaryPattern?: 'straining' | 'drinking_peeing_more' | 'both';
  urineOutput?: 'normal' | 'few_drops' | 'nothing' | 'unsure';
  urinarySigns: ('crying' | 'licking_rear' | 'pink_red_tinge')[];
  catLitterStress?: 'yes' | 'no';
  accidentPattern?: 'wet_spots_asleep' | 'asking_out_flooding' | 'both';
  urinaryAppetiteWeight?: 'eating_more' | 'eating_less' | 'lost_weight' | 'no_change';
}

export interface SkinEarDetails {
  hasSkinItch: boolean;
  itchScore?: number;
  itchPattern?: 'first_time' | 'seasonal' | 'year_round';
  allPetsFleaPrev?: 'yes_all' | 'only_this_pet' | 'no_unsure';
  hasEarIssue: boolean;
  earSide?: 'left' | 'right' | 'both';
  earSigns: ('head_shaking' | 'scratching_ear' | 'strong_odor' | 'dark_yellow_buildup' | 'head_tilt')[];
  recentBathOrSwim?: 'yes' | 'no';
  recentEarDrops?: 'yes' | 'no';
  recentEarDropsName?: string;
}

export interface MobilityDetails {
  limpingLeg?: 'front_left' | 'front_right' | 'back_left' | 'back_right' | 'multiple_unsure';
  weightBearing?: 'stiff_normal' | 'limping_weight' | 'toe_touching' | 'non_weight_bearing';
  limpOnset?: 'sudden_play' | 'woke_up' | 'gradual' | 'fall_injury';
  limpWorstTiming?: 'after_getting_up' | 'after_exercise' | 'constant';
}

export interface RespiratoryDetails {
  hasCoughing: boolean;
  coughSound?: 'dry_honk' | 'hacking_stuck' | 'wet_rattly' | 'white_foam_end';
  coughTiming?: 'excitement_leash' | 'night_lying' | 'at_rest' | 'all_day';
  coughRecentExposure?: 'yes' | 'no';
  hasSneezingNasal: boolean;
  nostrilSide?: 'left' | 'right' | 'both';
  nasalDischarge?: 'clear' | 'thick_yellow_green' | 'bloody_pink';
  urgentBreathingSigns: ('open_mouth_cat' | 'labored_belly_rest' | 'pale_blue_gums')[];
}

export interface EyeDetails {
  eyeSide?: 'left' | 'right' | 'both';
  eyeSigns: (
    | 'squinting'
    | 'pawing_face'
    | 'redness'
    | 'green_yellow_discharge'
    | 'cloudy_bluish'
    | 'bumping_into_things'
  )[];
  eyePossibleTrauma?: 'yes' | 'no' | 'unsure';
  homeEyeDrops?: 'no' | 'saline_wash' | 'leftover_or_human';
  homeEyeDropsName?: string;
}

export interface LumpDetails {
  lumpFirstNoticed?: 'this_week' | '2_4_weeks' | '1_6_months' | 'over_6_months';
  lumpChange?: 'same_size' | 'growing' | 'waxes_wanes' | 'color_or_opened';
  lumpFeel: ('soft_moveable' | 'firm_hard' | 'licks_chews' | 'bleeding_oozing' | 'painful')[];
}

export type HomeTreatmentOption =
  | 'nothing'
  | 'leftover_nsaid'
  | 'leftover_gaba_traz'
  | 'benadryl'
  | 'pepto_pepcid_pumpkin'
  | 'human_pain_med'
  | 'topical_or_drops';

export type ComfortOption =
  | 'loves_treats'
  | 'shy'
  | 'sensitive_paws_ears_mouth'
  | 'nervous_other_pets'
  | 'calming_meds_given';

export type RedFlagCode =
  | 'URGENT_URINARY_FLAG'
  | 'URGENT_BLOAT_FLAG'
  | 'URGENT_RESPIRATORY_FLAG'
  | 'URGENT_EMERGENCY_TOXIN_FLAG';

export interface RedFlagAlert {
  code: RedFlagCode;
  staffLabel: string;
  reason: string;
}

export interface StaffHeadsUp {
  category: 'washout' | 'cytology' | 'isolation' | 'high_yield' | 'handling';
  title: string;
  detail: string;
}

export type IntakeStatus = 'new' | 'reviewed' | 'archived';

export interface IntakeDraft {
  preferredLanguage: Language;
  petName: string;
  ownerLastName: string;
  species: Species;
  sexStatus: SexStatus;
  ageValue: string;
  ageUnit: AgeUnit;
  visitType: VisitType;
  wellnessHasConcern: boolean;
  complaints: ChiefComplaint[];
  energyLevel: 1 | 2 | 3 | 4 | 5;
  appetiteLevel: 1 | 2 | 3 | 4 | 5;
  waterIntake: WaterIntake;
  symptomOnset: SymptomOnset;
  gi: GIDetails;
  bodyMapPins: BodyMapPin[];
  urinary: UrinaryDetails;
  skinEars: SkinEarDetails;
  mobility: MobilityDetails;
  respiratory: RespiratoryDetails;
  eyes: EyeDetails;
  lumpWound: LumpDetails;
  seizureOrCollapse: boolean;
  toxinExposure: boolean;
  preventativeProduct: string;
  preventativeOtherText: string;
  preventativeLastDose?: 'within_30d' | '1_3_mo' | 'overdue' | 'unsure';
  dietBrandText: string;
  dietTypes: ('dry' | 'wet' | 'fresh' | 'raw')[];
  dietCupSize?: 'standard_8oz' | 'large_12_16oz' | 'free_fed';
  mealsPerDay?: '1x' | '2x' | '3x' | 'grazes';
  dietExtras: ('recent_change' | 'treats' | 'table_scraps')[];
  regularMedsText: string;
  gaveRegularMedToday: boolean;
  homeTreatments72h: HomeTreatmentOption[];
  homeTreatmentDetail: string;
  comfortPreferences: ComfortOption[];
  calmingMedsTiming?: 'under_1h' | '1_3h' | 'over_3h';
  topQuestion: string;
}

export interface IntakeSubmission extends IntakeDraft {
  id: string;
  clinicId: string;
  createdAt: string;
  status: IntakeStatus;
  redFlags: RedFlagAlert[];
  staffHeadsUp: StaffHeadsUp[];
  sourceMode: 'kiosk' | 'phone_qr';
}

export interface ClinicSettings {
  clinicId: string;
  clinicName: string;
  clinicPhone: string;
  staffPin: string;
  kioskLockEnabled: boolean;
  kioskResetSeconds: number;
  staffDarkMode: boolean;
}
