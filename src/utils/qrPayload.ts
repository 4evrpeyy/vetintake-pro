import LZString from 'lz-string';
import { IntakeSubmission } from '@/types/intake';
import { evaluateRedFlags, generateStaffHeadsUp } from './triageEngine';

const QR_PREFIX = 'VIP1:';

/**
 * Encodes a full IntakeSubmission into a compact string (< 1,800 chars) suitable for QR codes.
 */
export function encodeIntakeForQr(submission: IntakeSubmission): string {
  // Strip derived arrays before compressing to keep payload ultra-compact, then recompute on decode
  const compact = {
    ...submission,
    redFlags: undefined,
    staffHeadsUp: undefined,
  };
  const json = JSON.stringify(compact);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return `${QR_PREFIX}${compressed}`;
}

/**
 * Decodes a QR string back into a full IntakeSubmission with recomputed triage & staff heads-up alerts.
 */
export function decodeIntakeFromQr(raw: string): IntakeSubmission | null {
  try {
    const trimmed = raw.trim();
    const payload = trimmed.startsWith(QR_PREFIX) ? trimmed.slice(QR_PREFIX.length) : trimmed;
    const json = LZString.decompressFromEncodedURIComponent(payload);
    if (!json) return null;
    const parsed = JSON.parse(json) as IntakeSubmission;
    if (!parsed || !parsed.petName || !parsed.species) return null;

    return {
      ...parsed,
      sourceMode: 'phone_qr',
      status: 'new',
      redFlags: evaluateRedFlags(parsed),
      staffHeadsUp: generateStaffHeadsUp(parsed),
    };
  } catch {
    return null;
  }
}
