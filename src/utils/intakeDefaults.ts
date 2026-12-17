import { IntakeDraft, Language } from '@/types/intake';

export function createEmptyDraft(lang: Language = 'en'): IntakeDraft {
  return {
    preferredLanguage: lang,
    petName: '',
    ownerLastName: '',
    species: 'dog',
    sexStatus: 'mn',
    ageValue: '',
    ageUnit: 'years',
    visitType: 'sick',
    wellnessHasConcern: false,
    complaints: [],
    energyLevel: 5,
    appetiteLevel: 5,
    waterIntake: 'normal',
    symptomOnset: '1_2_days',
    gi: {
      hasDiarrheaOrStoolIssue: false,
      stoolModifiers: [],
      hasVomitingOrRegurg: false,
      vomitContents: [],
      giExposures: [],
      bloatedBellyRetching: false,
    },
    bodyMapPins: [],
    urinary: {
      urinarySigns: [],
    },
    skinEars: {
      hasSkinItch: false,
      hasEarIssue: false,
      earSigns: [],
    },
    mobility: {},
    respiratory: {
      hasCoughing: false,
      hasSneezingNasal: false,
      urgentBreathingSigns: [],
    },
    eyes: {
      eyeSigns: [],
    },
    lumpWound: {
      lumpFeel: [],
    },
    seizureOrCollapse: false,
    toxinExposure: false,
    preventativeProduct: '',
    preventativeOtherText: '',
    dietBrandText: '',
    dietTypes: ['dry'],
    dietExtras: [],
    regularMedsText: '',
    gaveRegularMedToday: false,
    homeTreatments72h: [],
    homeTreatmentDetail: '',
    comfortPreferences: [],
    topQuestion: '',
  };
}
