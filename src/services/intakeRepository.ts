import { ClinicSettings, IntakeStatus, IntakeSubmission } from '@/types/intake';

export interface IntakeRepository {
  readonly mode: 'local_kiosk' | 'cloudflare_d1';
  submitIntake(submission: IntakeSubmission): Promise<{ id: string; receivedAt: string }>;
  listIntakes(clinicId: string): Promise<IntakeSubmission[]>;
  updateStatus(id: string, status: IntakeStatus): Promise<void>;
  deleteIntake(id: string): Promise<void>;
  clearArchived(clinicId: string): Promise<void>;
}

const STORAGE_KEY_INTAKES = 'vetintake_pro_submissions_v1';
const STORAGE_KEY_SETTINGS = 'vetintake_pro_clinic_settings_v1';

export const DEFAULT_CLINIC_SETTINGS: ClinicSettings = {
  clinicId: 'default-clinic',
  clinicName: 'Oakridge Veterinary Clinic',
  clinicPhone: '(555) 234-8910',
  staffPin: '1234',
  kioskLockEnabled: true,
  kioskResetSeconds: 8,
  staffDarkMode: false,
};

function sortIntakesByPriority(items: IntakeSubmission[]): IntakeSubmission[] {
  return [...items].sort((a, b) => {
    const aActive = a.status !== 'archived' ? 1 : 0;
    const bActive = b.status !== 'archived' ? 1 : 0;
    if (aActive !== bActive) return bActive - aActive;

    const aFlag = a.redFlags.length > 0 ? 1 : 0;
    const bFlag = b.redFlags.length > 0 ? 1 : 0;
    if (aFlag !== bFlag) return bFlag - aFlag;

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export class LocalKioskRepository implements IntakeRepository {
  readonly mode = 'local_kiosk' as const;
  private memoryFallback: IntakeSubmission[] = [];

  private readAll(): IntakeSubmission[] {
    if (typeof window === 'undefined' || !window.localStorage) {
      return this.memoryFallback;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_INTAKES);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return this.memoryFallback;
    }
  }

  private writeAll(items: IntakeSubmission[]): void {
    this.memoryFallback = items;
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_INTAKES, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }

  async submitIntake(submission: IntakeSubmission): Promise<{ id: string; receivedAt: string }> {
    const items = this.readAll();
    const receivedAt = submission.createdAt || new Date().toISOString();
    const entry: IntakeSubmission = {
      ...submission,
      createdAt: receivedAt,
    };
    const filtered = items.filter((item) => item.id !== entry.id);
    filtered.unshift(entry);
    this.writeAll(filtered);
    return { id: entry.id, receivedAt };
  }

  async listIntakes(clinicId: string): Promise<IntakeSubmission[]> {
    const items = this.readAll().filter(
      (item) => !clinicId || item.clinicId === clinicId || item.clinicId === 'default-clinic'
    );
    return sortIntakesByPriority(items);
  }

  async updateStatus(id: string, status: IntakeStatus): Promise<void> {
    const items = this.readAll().map((item) =>
      item.id === id ? { ...item, status } : item
    );
    this.writeAll(items);
  }

  async deleteIntake(id: string): Promise<void> {
    const items = this.readAll().filter((item) => item.id !== id);
    this.writeAll(items);
  }

  async clearArchived(clinicId: string): Promise<void> {
    const items = this.readAll().filter(
      (item) => !(item.status === 'archived' && (!clinicId || item.clinicId === clinicId))
    );
    this.writeAll(items);
  }
}

/**
 * Drop-in Cloudflare D1 Live Clinic Queue adapter.
 * Calls Worker API endpoints (/api/intakes) with X-Clinic-Code header.
 */
export class CloudflareD1Repository implements IntakeRepository {
  readonly mode = 'cloudflare_d1' as const;
  private readonly baseUrl: string;
  private readonly clinicCode: string;

  constructor(baseUrl = '/api/intakes', clinicCode = 'default-clinic') {
    this.baseUrl = baseUrl;
    this.clinicCode = clinicCode;
  }

  private headers(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'X-Clinic-Code': this.clinicCode,
    };
  }

  async submitIntake(submission: IntakeSubmission): Promise<{ id: string; receivedAt: string }> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(submission),
    });
    if (!res.ok) throw new Error(`D1 submit failed: ${res.status}`);
    return res.json();
  }

  async listIntakes(clinicId: string): Promise<IntakeSubmission[]> {
    const res = await fetch(`${this.baseUrl}?clinicId=${encodeURIComponent(clinicId)}`, {
      headers: this.headers(),
    });
    if (!res.ok) throw new Error(`D1 list failed: ${res.status}`);
    const data: IntakeSubmission[] = await res.json();
    return sortIntakesByPriority(data);
  }

  async updateStatus(id: string, status: IntakeStatus): Promise<void> {
    const res = await fetch(`${this.baseUrl}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: this.headers(),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error(`D1 updateStatus failed: ${res.status}`);
  }

  async deleteIntake(id: string): Promise<void> {
    const res = await fetch(`${this.baseUrl}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: this.headers(),
    });
    if (!res.ok) throw new Error(`D1 delete failed: ${res.status}`);
  }

  async clearArchived(clinicId: string): Promise<void> {
    const res = await fetch(`${this.baseUrl}/archived?clinicId=${encodeURIComponent(clinicId)}`, {
      method: 'DELETE',
      headers: this.headers(),
    });
    if (!res.ok) throw new Error(`D1 clearArchived failed: ${res.status}`);
  }
}

export function loadClinicSettings(): ClinicSettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_CLINIC_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return DEFAULT_CLINIC_SETTINGS;
    return { ...DEFAULT_CLINIC_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CLINIC_SETTINGS;
  }
}

export function saveClinicSettings(settings: ClinicSettings): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

export const defaultIntakeRepository: IntakeRepository = new LocalKioskRepository();
