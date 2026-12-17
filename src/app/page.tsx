'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Lock, Stethoscope } from 'lucide-react';
import { ClinicSettings, IntakeStatus, IntakeSubmission } from '@/types/intake';
import {
  DEFAULT_CLINIC_SETTINGS,
  defaultIntakeRepository,
  loadClinicSettings,
  saveClinicSettings,
} from '@/services/intakeRepository';
import { OwnerIntakeFlow } from '@/components/OwnerIntakeFlow';
import { StaffHub } from '@/components/StaffHub';

export default function HomePage() {
  const [view, setView] = useState<'owner' | 'staff'>('owner');
  const [phoneMode, setPhoneMode] = useState(false);
  const [settings, setSettings] = useState<ClinicSettings>(DEFAULT_CLINIC_SETTINGS);
  const [intakes, setIntakes] = useState<IntakeSubmission[]>([]);

  const refreshIntakes = useCallback(async (clinicId: string) => {
    const list = await defaultIntakeRepository.listIntakes(clinicId);
    setIntakes(list);
  }, []);

  useEffect(() => {
    const loaded = loadClinicSettings();
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode');
    const clinicParam = params.get('clinic');
    const nextSettings = clinicParam ? { ...loaded, clinicId: clinicParam } : loaded;
    setSettings(nextSettings);
    setPhoneMode(modeParam === 'phone');
    refreshIntakes(nextSettings.clinicId);
  }, [refreshIntakes]);

  const handleUpdateSettings = (next: ClinicSettings) => {
    setSettings(next);
    saveClinicSettings(next);
  };

  const handleSubmitIntake = async (submission: IntakeSubmission) => {
    await defaultIntakeRepository.submitIntake(submission);
    await refreshIntakes(settings.clinicId);
  };

  const handleUpdateStatus = async (id: string, status: IntakeStatus) => {
    await defaultIntakeRepository.updateStatus(id, status);
    await refreshIntakes(settings.clinicId);
  };

  const handleDeleteIntake = async (id: string) => {
    await defaultIntakeRepository.deleteIntake(id);
    await refreshIntakes(settings.clinicId);
  };

  const handleClearArchived = async () => {
    await defaultIntakeRepository.clearArchived(settings.clinicId);
    await refreshIntakes(settings.clinicId);
  };

  const handleImportQrIntake = async (submission: IntakeSubmission) => {
    const entry: IntakeSubmission = {
      ...submission,
      clinicId: settings.clinicId,
    };
    await defaultIntakeRepository.submitIntake(entry);
    await refreshIntakes(settings.clinicId);
  };

  return (
    <div
      className={`min-h-screen transition-colors ${
        view === 'staff' && settings.staffDarkMode
          ? 'bg-slate-950 text-slate-100'
          : 'bg-[#FAF9F6] text-slate-900'
      }`}
    >
      {/* Top Bar (Hidden in Print) */}
      <header className="print:hidden border-b border-slate-200/80 bg-white/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                VetIntake Pro
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                {view === 'staff' ? 'Staff Review & SOAP Hub' : 'Pre-Visit Pet Check-In'}
              </p>
            </div>
          </div>

          {view === 'owner' && !phoneMode && (
            <button
              type="button"
              onClick={() => setView('staff')}
              title="Staff View"
              aria-label="Open Staff View"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-semibold min-h-[40px]"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Staff</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-5">
        {view === 'owner' ? (
          <OwnerIntakeFlow
            settings={settings}
            phoneMode={phoneMode}
            onSubmitToRepository={handleSubmitIntake}
          />
        ) : (
          <StaffHub
            settings={settings}
            intakes={intakes}
            onUpdateSettings={handleUpdateSettings}
            onUpdateStatus={handleUpdateStatus}
            onDeleteIntake={handleDeleteIntake}
            onClearArchived={handleClearArchived}
            onImportQrIntake={handleImportQrIntake}
            onExitToOwner={() => setView('owner')}
          />
        )}
      </main>
    </div>
  );
}
