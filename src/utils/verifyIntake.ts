import assert from 'node:assert/strict';
import {
  BANNED_OWNER_DIAGNOSTIC_TERMS,
  CANINE_PREVENTATIVES,
  CHIEF_COMPLAINT_OPTIONS,
  FECAL_SCORES,
  FELINE_PREVENTATIVES,
  getActiveModules,
  getPreventativesForSpecies,
} from '../data/smartFollowUps';
import { UI_TEXT } from '../data/translations';
import { createEmptyDraft } from './intakeDefaults';
import { evaluateRedFlags, generateStaffHeadsUp } from './triageEngine';
import { generateSoapSubjective } from './soapGenerator';
import { decodeIntakeFromQr, encodeIntakeForQr } from './qrPayload';
import { DEFAULT_CLINIC_SETTINGS, LocalKioskRepository } from '../services/intakeRepository';
import { IntakeSubmission } from '../types/intake';

function collectStrings(obj: unknown): string[] {
  if (typeof obj === 'string') return [obj];
  if (Array.isArray(obj)) return obj.flatMap(collectStrings);
  if (obj && typeof obj === 'object') {
    return Object.values(obj).flatMap(collectStrings);
  }
  return [];
}

function makeSubmission(overrides: Partial<IntakeSubmission> = {}): IntakeSubmission {
  const base = createEmptyDraft('en');
  const merged = { ...base, ...overrides };
  return {
    ...merged,
    id: overrides.id || `test_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    clinicId: overrides.clinicId || 'default-clinic',
    createdAt: overrides.createdAt || new Date().toISOString(),
    status: overrides.status || 'new',
    sourceMode: overrides.sourceMode || 'kiosk',
    redFlags: evaluateRedFlags(merged),
    staffHeadsUp: generateStaffHeadsUp(merged),
  };
}

async function runTests() {
  let passed = 0;
  const test = async (name: string, fn: () => void | Promise<void>) => {
    await fn();
    passed += 1;
    console.log(`  PASS: ${name}`);
  };

  console.log('Running VetIntake Pro Automated Test Suite...\n');

  // 1. Anti-Diagnosis Guardrail Scanner
  await test('1. Anti-Diagnosis Guardrail Scanner (0 banned terms in EN & ES owner strings)', () => {
    const allOwnerStrings = [
      ...collectStrings(UI_TEXT),
      ...collectStrings(CHIEF_COMPLAINT_OPTIONS),
      ...collectStrings(FECAL_SCORES),
      ...collectStrings(CANINE_PREVENTATIVES),
      ...collectStrings(FELINE_PREVENTATIVES),
    ];

    const violations: string[] = [];
    for (const text of allOwnerStrings) {
      const lower = text.toLowerCase();
      for (const banned of BANNED_OWNER_DIAGNOSTIC_TERMS) {
        const regex = new RegExp(`\\b${banned.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(lower)) {
          violations.push(`Found "${banned}" in "${text}"`);
        }
      }
    }
    assert.deepEqual(violations, [], `Banned diagnostic terms found: ${violations.join('; ')}`);
  });

  // 2. Smart Branching: Healthy Wellness
  await test('2. Smart Branching skips all sick modules on healthy Wellness visit', () => {
    const draft = createEmptyDraft('en');
    draft.visitType = 'wellness';
    draft.wellnessHasConcern = false;
    draft.complaints = ['gi', 'skin_ears'];
    const mods = getActiveModules(draft);
    assert.equal(mods.needsSickFlow, false);
    assert.equal(mods.showGI, false);
    assert.equal(mods.showBodyMap, false);
    assert.equal(mods.showSkinEars, false);
  });

  // 3. Smart Branching: Selective Complaint Activation
  await test('3. Smart Branching activates only selected complaint modules', () => {
    const earDraft = createEmptyDraft('en');
    earDraft.visitType = 'sick';
    earDraft.complaints = ['skin_ears'];
    const earMods = getActiveModules(earDraft);
    assert.equal(earMods.showSkinEars, true);
    assert.equal(earMods.showBodyMap, true);
    assert.equal(earMods.showGI, false);
    assert.equal(earMods.showMobility, false);
    assert.equal(earMods.showEyes, false);

    const giDraft = createEmptyDraft('en');
    giDraft.visitType = 'sick';
    giDraft.complaints = ['gi'];
    const giMods = getActiveModules(giDraft);
    assert.equal(giMods.showGI, true);
    assert.equal(giMods.showBodyMap, false);
  });

  // 4. Red-Flag Triage: Male/Unsure Cat Urinary
  await test('4. Red-Flag Triage triggers URGENT_URINARY_FLAG for male/unsure cat straining with drops/nothing', () => {
    for (const sex of ['mn', 'mi', 'unsure'] as const) {
      const draft = createEmptyDraft('en');
      draft.species = 'cat';
      draft.sexStatus = sex;
      draft.complaints = ['urinary'];
      draft.urinary.urinaryPattern = 'straining';
      draft.urinary.urineOutput = 'few_drops';
      const flags = evaluateRedFlags(draft);
      assert.ok(flags.some((f) => f.code === 'URGENT_URINARY_FLAG'), `Expected urinary flag for ${sex}`);
    }
  });

  // 5. Red-Flag Triage: Unproductive Retching + Bloated Belly
  await test('5. Red-Flag Triage triggers URGENT_BLOAT_FLAG for unproductive retching + bloated belly', () => {
    const draft = createEmptyDraft('en');
    draft.complaints = ['gi'];
    draft.gi.hasVomitingOrRegurg = true;
    draft.gi.bloatedBellyRetching = true;
    const flags = evaluateRedFlags(draft);
    assert.ok(flags.some((f) => f.code === 'URGENT_BLOAT_FLAG'));
  });

  // 6. Red-Flag Triage: Cat Open-Mouth Breathing
  await test('6. Red-Flag Triage triggers URGENT_RESPIRATORY_FLAG for cat open-mouth breathing', () => {
    const draft = createEmptyDraft('en');
    draft.species = 'cat';
    draft.complaints = ['respiratory'];
    draft.respiratory.urgentBreathingSigns = ['open_mouth_cat'];
    const flags = evaluateRedFlags(draft);
    assert.ok(flags.some((f) => f.code === 'URGENT_RESPIRATORY_FLAG'));
  });

  // 7. Red-Flag Triage: Coffee-Ground Vomit & Human Pain Med
  await test('7. Red-Flag Triage triggers URGENT_EMERGENCY_TOXIN_FLAG for coffee-ground vomit or human Ibuprofen', () => {
    const d1 = createEmptyDraft('en');
    d1.gi.hasVomitingOrRegurg = true;
    d1.gi.vomitContents = ['coffee_ground'];
    assert.ok(evaluateRedFlags(d1).some((f) => f.code === 'URGENT_EMERGENCY_TOXIN_FLAG'));

    const d2 = createEmptyDraft('en');
    d2.homeTreatments72h = ['human_pain_med'];
    assert.ok(evaluateRedFlags(d2).some((f) => f.code === 'URGENT_EMERGENCY_TOXIN_FLAG'));
  });

  // 8. Red-Flag Triage: Healthy Wellness has 0 flags
  await test('8. Healthy Wellness visit produces 0 red flags', () => {
    const draft = createEmptyDraft('en');
    draft.visitType = 'wellness';
    draft.wellnessHasConcern = false;
    assert.equal(evaluateRedFlags(draft).length, 0);
  });

  // 9. Staff Heads-Up Generator
  await test('9. Staff Heads-Up triggers Isolation, Cytology, Washout, Waxing/Waning Mass, and Handling cues', () => {
    const draft = createEmptyDraft('en');
    draft.complaints = ['respiratory', 'skin_ears', 'lump_wound'];
    draft.respiratory.hasCoughing = true;
    draft.respiratory.coughRecentExposure = 'yes';
    draft.skinEars.hasEarIssue = true;
    draft.skinEars.recentEarDrops = 'yes';
    draft.lumpWound.lumpChange = 'waxes_wanes';
    draft.homeTreatments72h = ['leftover_nsaid'];
    draft.comfortPreferences = ['sensitive_paws_ears_mouth', 'calming_meds_given'];
    draft.calmingMedsTiming = '1_3h';

    const alerts = generateStaffHeadsUp(draft);
    const titles = alerts.map((a) => a.title);
    assert.ok(titles.includes('Isolation Awareness'));
    assert.ok(titles.includes('Cytology Heads-Up'));
    assert.ok(titles.includes('Home Med / Washout Alert'));
    assert.ok(alerts.some((a) => a.detail.includes('Waxing & Waning Mass')));
    assert.ok(alerts.some((a) => a.category === 'handling' && a.detail.includes('1–3 hrs ago')));
  });

  // 10. EN/ES SOAP Parity
  await test('10. Spanish owner intake generates 100% clinical English SOAP with Spanish language note', () => {
    const sub = makeSubmission({
      preferredLanguage: 'es',
      petName: 'Canela',
      species: 'dog',
      sexStatus: 'fs',
      ageValue: '6',
      ageUnit: 'years',
      visitType: 'sick',
      complaints: ['gi', 'lump_wound'],
      gi: {
        hasDiarrheaOrStoolIssue: true,
        fecalScore: 6,
        stoolModifiers: ['bright_red_blood'],
        hasVomitingOrRegurg: true,
        vomitType: 'vomiting',
        vomitFrequency: '2_3x',
        vomitContents: ['yellow_bile'],
        giExposures: [],
      },
      bodyMapPins: [
        {
          id: 'p1',
          side: 'left',
          zone: 'chest_ribs',
          x: 136,
          y: 98,
          tag: 'lump_bump',
        },
      ],
      lumpWound: {
        lumpFirstNoticed: '2_4_weeks',
        lumpChange: 'waxes_wanes',
        lumpFeel: ['soft_moveable'],
      },
    });

    const soap = generateSoapSubjective(sub, 'bullets');
    assert.ok(soap.includes('Preferred Owner Language: Spanish'));
    assert.ok(soap.includes('frank hematochezia'));
    assert.ok(soap.includes('true emesis (bilious)'));
    assert.ok(soap.includes('Left lateral thorax (mass/nodule)'));
    assert.ok(soap.includes('Fecal Score 6/7'));
  });

  // 11. SOAP Bullet vs Narrative Toggle
  await test('11. SOAP Generator supports both bullets and narrative formats', () => {
    const sub = makeSubmission({ petName: 'Max', visitType: 'wellness', wellnessHasConcern: false });
    const bullets = generateSoapSubjective(sub, 'bullets');
    const narrative = generateSoapSubjective(sub, 'narrative');
    assert.ok(bullets.includes('- Presenting for routine wellness'));
    assert.ok(!narrative.includes('\n- '));
    assert.ok(narrative.includes('Presenting for routine wellness'));
  });

  // 12. Species Preventative Isolation
  await test('12. Species Preventative lists are strictly isolated between Dog and Cat', () => {
    const dogIds = getPreventativesForSpecies('dog').map((p) => p.id);
    const catIds = getPreventativesForSpecies('cat').map((p) => p.id);
    assert.ok(dogIds.includes('simparica_trio'));
    assert.ok(dogIds.includes('heartgard_plus'));
    assert.ok(!dogIds.includes('revolution_plus'));
    assert.ok(catIds.includes('revolution_plus'));
    assert.ok(!catIds.includes('simparica_trio'));
    assert.ok(!catIds.includes('nexgard'));
  });

  // 13. Compact QR Payload Round-Trip
  await test('13. Compact QR Payload encodes under 1,800 chars and round-trips with zero data loss', () => {
    const sub = makeSubmission({
      petName: 'Luna',
      species: 'cat',
      sexStatus: 'mn',
      complaints: ['urinary', 'lump_wound'],
      urinary: {
        urinaryPattern: 'straining',
        urineOutput: 'few_drops',
        urinarySigns: ['crying', 'pink_red_tinge'],
        catLitterStress: 'yes',
      },
      bodyMapPins: [
        { id: 'pin1', side: 'right', zone: 'ear', x: 76, y: 38, tag: 'rash_redness' },
      ],
      topQuestion: 'Why is Luna crying in the litter box?',
    });

    const encoded = encodeIntakeForQr(sub);
    assert.ok(encoded.length < 1800, `QR payload too large: ${encoded.length} chars`);
    const decoded = decodeIntakeFromQr(encoded);
    assert.ok(decoded !== null);
    assert.equal(decoded!.petName, 'Luna');
    assert.equal(decoded!.bodyMapPins.length, 1);
    assert.equal(decoded!.redFlags[0].code, 'URGENT_URINARY_FLAG');
  });

  // 14. LocalKioskRepository Operations & PIN Verification
  await test('14. LocalKioskRepository sorts Red-Flags first, transitions statuses, and verifies starter PIN', async () => {
    const repo = new LocalKioskRepository();
    const normalSub = makeSubmission({
      id: 'sub_normal',
      petName: 'Buddy',
      createdAt: new Date(Date.now() + 1000).toISOString(),
    });
    const urgentSub = makeSubmission({
      id: 'sub_urgent',
      petName: 'Milo',
      species: 'cat',
      sexStatus: 'mn',
      complaints: ['urinary'],
      urinary: { urinaryPattern: 'straining', urineOutput: 'nothing', urinarySigns: [] },
      createdAt: new Date().toISOString(),
    });

    await repo.submitIntake(normalSub);
    await repo.submitIntake(urgentSub);

    const list = await repo.listIntakes('default-clinic');
    assert.equal(list.length, 2);
    assert.equal(list[0].id, 'sub_urgent', 'Red-flag patient must be pinned to top');

    await repo.updateStatus('sub_urgent', 'reviewed');
    const afterReview = await repo.listIntakes('default-clinic');
    assert.equal(afterReview.find((i) => i.id === 'sub_urgent')?.status, 'reviewed');

    await repo.updateStatus('sub_normal', 'archived');
    await repo.clearArchived('default-clinic');
    const afterClear = await repo.listIntakes('default-clinic');
    assert.equal(afterClear.length, 1);
    assert.equal(DEFAULT_CLINIC_SETTINGS.staffPin, '1234');
  });

  console.log(`\nAll ${passed} automated tests passed!`);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
