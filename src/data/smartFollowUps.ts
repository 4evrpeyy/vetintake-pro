import { ChiefComplaint, IntakeDraft, Species } from '@/types/intake';

export interface BilingualText {
  en: string;
  es: string;
}

export interface PreventativeOption {
  id: string;
  label: BilingualText;
  species: Species | 'both';
  category: string;
}

export const CANINE_PREVENTATIVES: PreventativeOption[] = [
  { id: 'simparica_trio', label: { en: 'Simparica Trio', es: 'Simparica Trio' }, species: 'dog', category: 'Flea/Tick/Heartworm' },
  { id: 'nexgard_plus', label: { en: 'NexGard Plus', es: 'NexGard Plus' }, species: 'dog', category: 'Flea/Tick/Heartworm' },
  { id: 'nexgard', label: { en: 'NexGard', es: 'NexGard' }, species: 'dog', category: 'Flea/Tick' },
  { id: 'bravecto_dog', label: { en: 'Bravecto (3-mo chew)', es: 'Bravecto (masticable 3 meses)' }, species: 'dog', category: 'Flea/Tick' },
  { id: 'heartgard_plus', label: { en: 'Heartgard Plus', es: 'Heartgard Plus' }, species: 'dog', category: 'Heartworm' },
  { id: 'credelio_interceptor', label: { en: 'Credelio + Interceptor Plus', es: 'Credelio + Interceptor Plus' }, species: 'dog', category: 'Flea/Tick/Heartworm' },
  { id: 'proheart', label: { en: 'ProHeart 6/12 Injection', es: 'Inyección ProHeart 6/12' }, species: 'dog', category: 'Heartworm' },
  { id: 'seresto', label: { en: 'Seresto Collar', es: 'Collar Seresto' }, species: 'dog', category: 'Flea/Tick' },
  { id: 'none_unsure', label: { en: 'None / Not Sure', es: 'Ninguno / No estoy seguro' }, species: 'both', category: 'None' },
  { id: 'other', label: { en: 'Other', es: 'Otro' }, species: 'both', category: 'Other' },
];

export const FELINE_PREVENTATIVES: PreventativeOption[] = [
  { id: 'revolution_plus', label: { en: 'Revolution Plus', es: 'Revolution Plus' }, species: 'cat', category: 'Flea/Tick/Heartworm' },
  { id: 'nexgard_combo', label: { en: 'NexGard Combo', es: 'NexGard Combo' }, species: 'cat', category: 'Flea/Tick/Heartworm' },
  { id: 'bravecto_plus', label: { en: 'Bravecto Plus', es: 'Bravecto Plus' }, species: 'cat', category: 'Flea/Tick/Heartworm' },
  { id: 'advantage_multi', label: { en: 'Advantage Multi', es: 'Advantage Multi' }, species: 'cat', category: 'Flea/Heartworm' },
  { id: 'credelio_cat', label: { en: 'Credelio Cat', es: 'Credelio Cat' }, species: 'cat', category: 'Flea/Tick' },
  { id: 'frontline_topical', label: { en: 'Frontline / Topical', es: 'Frontline / Tópico' }, species: 'cat', category: 'Flea/Tick' },
  { id: 'none_unsure', label: { en: 'None / Not Sure', es: 'Ninguno / No estoy seguro' }, species: 'both', category: 'None' },
  { id: 'other', label: { en: 'Other', es: 'Otro' }, species: 'both', category: 'Other' },
];

export function getPreventativesForSpecies(species: Species): PreventativeOption[] {
  return species === 'dog' ? CANINE_PREVENTATIVES : FELINE_PREVENTATIVES;
}

export interface ChiefComplaintOption {
  id: ChiefComplaint;
  iconName: string;
  label: BilingualText;
  sublabel: BilingualText;
}

export const CHIEF_COMPLAINT_OPTIONS: ChiefComplaintOption[] = [
  {
    id: 'gi',
    iconName: 'stomach',
    label: { en: 'Stomach / Stool / Vomiting', es: 'Estómago / Heces / Vómito' },
    sublabel: { en: 'Upset tummy, loose stool, or throwing up', es: 'Malestar estomacal, diarrea o vómitos' },
  },
  {
    id: 'skin_ears',
    iconName: 'ear',
    label: { en: 'Itching / Skin / Ears', es: 'Picazón / Piel / Oídos' },
    sublabel: { en: 'Scratching, licking, redness, or head shaking', es: 'Rascarse, lamerse, enrojecimiento o sacudir la cabeza' },
  },
  {
    id: 'urinary',
    iconName: 'droplet',
    label: { en: 'Peeing / Litter Box / Drinking', es: 'Orina / Arenero / Beber agua' },
    sublabel: { en: 'Frequent trips, straining, accidents, or extra thirst', es: 'Viajes frecuentes, esfuerzo, accidentes o mucha sed' },
  },
  {
    id: 'mobility',
    iconName: 'bone',
    label: { en: 'Limping / Pain / Mobility', es: 'Cojera / Dolor / Movilidad' },
    sublabel: { en: 'Sore leg, stiffness, or trouble jumping', es: 'Pata adolorida, rigidez o dificultad para saltar' },
  },
  {
    id: 'respiratory',
    iconName: 'wind',
    label: { en: 'Coughing / Sneezing / Breathing', es: 'Tos / Estornudos / Respiración' },
    sublabel: { en: 'Cough, nasal discharge, or breathing changes', es: 'Tos, secreción nasal o cambios al respirar' },
  },
  {
    id: 'eyes',
    iconName: 'eye',
    label: { en: 'Eyes (Redness / Squinting / Discharge)', es: 'Ojos (Rojez / Entrecerrar / Secreción)' },
    sublabel: { en: 'Winking, pawing at eye, or goopy buildup', es: 'Guiñar, tallarse el ojo o lagañas' },
  },
  {
    id: 'lump_wound',
    iconName: 'circle-dot',
    label: { en: 'Lump / Bump / Wound', es: 'Bulto / Protuberancia / Herida' },
    sublabel: { en: 'New spot, swelling, cut, or scrape', es: 'Nuevo bulto, hinchazón, corte o raspón' },
  },
  {
    id: 'lethargy_behavior',
    iconName: 'battery-low',
    label: { en: 'Low Energy / Not Eating / Behavior', es: 'Poca energía / Sin apetito / Comportamiento' },
    sublabel: { en: 'Tired, hiding, or acting differently', es: 'Cansado, escondido o actuando diferente' },
  },
];

export interface FecalScoreInfo {
  score: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: BilingualText;
  description: BilingualText;
  isIdeal?: boolean;
}

export const FECAL_SCORES: FecalScoreInfo[] = [
  {
    score: 1,
    title: { en: 'Score 1', es: 'Nivel 1' },
    description: { en: 'Very hard, dry pellets', es: 'Bolitas muy duras y secas' },
  },
  {
    score: 2,
    title: { en: 'Score 2', es: 'Nivel 2' },
    description: { en: 'Firm, segmented log, little residue', es: 'Firme, en segmentos, poco residuo' },
  },
  {
    score: 3,
    title: { en: 'Score 3', es: 'Nivel 3' },
    description: { en: 'Moist, well-formed log (Healthy / Ideal)', es: 'Húmedo, bien formado (Saludable / Ideal)' },
    isIdeal: true,
  },
  {
    score: 4,
    title: { en: 'Score 4', es: 'Nivel 4' },
    description: { en: 'Very moist log, loses shape when picked up', es: 'Muy húmedo, pierde forma al recogerlo' },
  },
  {
    score: 5,
    title: { en: 'Score 5', es: 'Nivel 5' },
    description: { en: 'Very moist piles with distinct edges', es: 'Montones muy húmedos con bordes definidos' },
  },
  {
    score: 6,
    title: { en: 'Score 6', es: 'Nivel 6' },
    description: { en: 'Mushy, textureless piles (pudding-like)', es: 'Pastoso, sin textura (como pudín)' },
  },
  {
    score: 7,
    title: { en: 'Score 7', es: 'Nivel 7' },
    description: { en: 'Watery liquid, no solid texture', es: 'Líquido aguado, sin textura sólida' },
  },
];

export interface ActiveModules {
  needsSickFlow: boolean;
  showGI: boolean;
  showBodyMap: boolean;
  showUrinary: boolean;
  showSkinEars: boolean;
  showMobility: boolean;
  showRespiratory: boolean;
  showEyes: boolean;
  showLumpWound: boolean;
}

/**
 * Smart Branching Engine: determines exact modules to display based on visit type and complaints.
 * Healthy Wellness visits with no concerns skip ALL sick modules cleanly.
 */
export function getActiveModules(draft: Pick<IntakeDraft, 'visitType' | 'wellnessHasConcern' | 'complaints'>): ActiveModules {
  const needsSickFlow = draft.visitType === 'sick' || (draft.visitType === 'wellness' && draft.wellnessHasConcern);
  if (!needsSickFlow) {
    return {
      needsSickFlow: false,
      showGI: false,
      showBodyMap: false,
      showUrinary: false,
      showSkinEars: false,
      showMobility: false,
      showRespiratory: false,
      showEyes: false,
      showLumpWound: false,
    };
  }

  const has = (c: ChiefComplaint) => draft.complaints.includes(c);

  return {
    needsSickFlow: true,
    showGI: has('gi'),
    showBodyMap: has('skin_ears') || has('mobility') || has('lump_wound') || has('eyes'),
    showUrinary: has('urinary'),
    showSkinEars: has('skin_ears'),
    showMobility: has('mobility'),
    showRespiratory: has('respiratory'),
    showEyes: has('eyes'),
    showLumpWound: has('lump_wound'),
  };
}

export const BANNED_OWNER_DIAGNOSTIC_TERMS = [
  'mast cell',
  'cancer',
  'tumor',
  'pancreatitis',
  'heart failure',
  'chf',
  'kennel cough',
  'parvo',
  'blocked',
  'obstruction',
  'gdv',
  'ulcer',
  'diabetes',
  'cushing',
  'kidney failure',
  'cruciate',
  'acl',
  'uti',
  'crystals',
  'foreign body',
  'giardia',
  'allergy diagnosis',
];
