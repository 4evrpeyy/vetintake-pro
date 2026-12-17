'use client';

import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Check,
  Copy,
  Lock,
  Moon,
  Printer,
  QrCode,
  Settings,
  ShieldAlert,
  Sun,
  Trash2,
} from 'lucide-react';
import { ClinicSettings, IntakeStatus, IntakeSubmission } from '@/types/intake';
import { generateSoapSubjective } from '@/utils/soapGenerator';
import { BodyMapInteractive } from './BodyMapInteractive';
import { QrScannerModal } from './QrScannerModal';
import { NumericInput } from './NumericInput';

interface StaffHubProps {
  settings: ClinicSettings;
  intakes: IntakeSubmission[];
  onUpdateSettings: (next: ClinicSettings) => void;
  onUpdateStatus: (id: string, status: IntakeStatus) => Promise<void>;
  onDeleteIntake: (id: string) => Promise<void>;
  onClearArchived: () => Promise<void>;
  onImportQrIntake: (submission: IntakeSubmission) => Promise<void>;
  onExitToOwner: () => void;
}

export function StaffHub({
  settings,
  intakes,
  onUpdateSettings,
  onUpdateStatus,
  onDeleteIntake,
  onClearArchived,
  onImportQrIntake,
  onExitToOwner,
}: StaffHubProps) {
  const [unlocked, setUnlocked] = useState(!settings.kioskLockEnabled);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [activeTab, setActiveTab] = useState<'inbox' | 'qr_sign' | 'settings'>('inbox');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [soapFormat, setSoapFormat] = useState<'bullets' | 'narrative'>('bullets');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [lobbyQrSvg, setLobbyQrSvg] = useState('');
  const [printMode, setPrintMode] = useState<'summary' | 'qr_sign'>('summary');

  const dark = settings.staffDarkMode;

  const selectedIntake = useMemo(() => {
    if (intakes.length === 0) return null;
    return intakes.find((i) => i.id === selectedId) || intakes[0];
  }, [intakes, selectedId]);

  const soapText = useMemo(() => {
    if (!selectedIntake) return '';
    return generateSoapSubjective(selectedIntake, soapFormat);
  }, [selectedIntake, soapFormat]);

  const lobbyUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://vetintake-pro.workers.dev';
    return `${origin}/?mode=phone&clinic=${encodeURIComponent(settings.clinicId)}`;
  }, [settings.clinicId]);

  useEffect(() => {
    QRCode.toString(lobbyUrl, { type: 'svg', margin: 1, width: 260 })
      .then((svg) => setLobbyQrSvg(svg))
      .catch(() => setLobbyQrSvg(''));
  }, [lobbyUrl]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === settings.staffPin) {
      setUnlocked(true);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  const handleCopySoap = async () => {
    if (!selectedIntake) return;
    try {
      await navigator.clipboard.writeText(soapText);
      setCopiedId(selectedIntake.id);
      if (selectedIntake.status === 'new') {
        await onUpdateStatus(selectedIntake.id, 'reviewed');
      }
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // ignore clipboard errors in headless environments
    }
  };

  const triggerPrint = (mode: 'summary' | 'qr_sign') => {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
    }, 60);
  };

  const inputClass = dark
    ? 'bg-slate-800 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:border-teal-400 focus:outline-none'
    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none';

  // PIN GATE
  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto py-12 px-4">
        <div
          className={`rounded-3xl border p-6 sm:p-8 shadow-md space-y-5 ${
            dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-700 text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Staff PIN Required</h2>
              <p className="text-xs text-slate-500">Lobby Kiosk Lock is active (Starter PIN: 1234)</p>
            </div>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label htmlFor="staff-pin-input" className="block text-sm font-semibold mb-1.5">
                Enter Staff PIN
              </label>
              <input
                id="staff-pin-input"
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                placeholder="••••"
                autoFocus
                className={`w-full px-4 py-3 rounded-xl border text-lg tracking-widest ${inputClass}`}
              />
              {pinError && (
                <p className="text-xs font-semibold text-red-500 mt-1.5">
                  Incorrect PIN. Please try again.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onExitToOwner}
                className={`px-4 py-2.5 rounded-xl border text-sm font-semibold min-h-[44px] ${
                  dark ? 'border-slate-600 text-slate-200' : 'border-slate-300 text-slate-700'
                }`}
              >
                Back to Check-In
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-bold min-h-[44px] hover:bg-teal-800"
              >
                Unlock Staff Hub
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* SCREEN UI (Hidden during @media print) */}
      <div
        className={`print:hidden min-h-[calc(100vh-5rem)] rounded-3xl border p-4 sm:p-6 transition-colors ${
          dark
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Top Staff Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-500/20">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExitToOwner}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-semibold min-h-[42px] ${
                dark
                  ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                  : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Kiosk Mode
            </button>

            <div
              className={`inline-flex rounded-xl p-1 border ${
                dark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveTab('inbox')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold min-h-[36px] ${
                  activeTab === 'inbox'
                    ? 'bg-teal-700 text-white'
                    : dark
                    ? 'text-slate-300'
                    : 'text-slate-700'
                }`}
              >
                Today’s Check-Ins ({intakes.filter((i) => i.status !== 'archived').length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('qr_sign')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold min-h-[36px] ${
                  activeTab === 'qr_sign'
                    ? 'bg-teal-700 text-white'
                    : dark
                    ? 'text-slate-300'
                    : 'text-slate-700'
                }`}
              >
                Lobby QR Sign
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold min-h-[36px] ${
                  activeTab === 'settings'
                    ? 'bg-teal-700 text-white'
                    : dark
                    ? 'text-slate-300'
                    : 'text-slate-700'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                Settings
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowScanner(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold min-h-[42px] hover:bg-teal-800"
            >
              <QrCode className="w-4 h-4" />
              Scan / Import QR
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, staffDarkMode: !dark })}
              aria-label="Toggle Low-Light Mode"
              className={`p-2.5 rounded-xl border min-h-[42px] ${
                dark
                  ? 'border-slate-600 bg-slate-800 text-amber-300'
                  : 'border-slate-300 bg-slate-50 text-slate-700'
              }`}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* TAB 1: INBOX */}
        {activeTab === 'inbox' && (
          <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Queue List */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Incoming Queue</h2>
                {intakes.some((i) => i.status === 'archived') && (
                  <button
                    type="button"
                    onClick={onClearArchived}
                    className="text-xs font-semibold text-slate-500 hover:text-red-500 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear Archived
                  </button>
                )}
              </div>

              {intakes.length === 0 ? (
                <div
                  className={`rounded-2xl border border-dashed p-8 text-center text-sm ${
                    dark ? 'border-slate-700 text-slate-400' : 'border-slate-300 text-slate-500'
                  }`}
                >
                  No check-ins yet today. Complete a check-in in Kiosk Mode or import an owner QR code.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[650px] overflow-y-auto pr-1">
                  {intakes.map((item) => {
                    const isSelected = selectedIntake?.id === item.id;
                    const hasFlag = item.redFlags.length > 0;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`w-full text-left p-3.5 rounded-2xl border-2 transition space-y-1.5 ${
                          hasFlag
                            ? isSelected
                              ? 'border-red-600 bg-red-950/20'
                              : 'border-red-500/80 bg-red-500/10'
                            : isSelected
                            ? 'border-teal-600 bg-teal-600/10'
                            : dark
                            ? 'border-slate-700 bg-slate-800/60 hover:border-slate-600'
                            : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                        }`}
                      >
                        {hasFlag && (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white text-[11px] font-bold">
                            <AlertTriangle className="w-3 h-3" />
                            [!!! RED FLAG TRIAGE ALERT !!!]
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-bold text-sm sm:text-base truncate">
                            {item.petName}
                            {item.ownerLastName ? ` (${item.ownerLastName})` : ''}
                          </div>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              item.status === 'new'
                                ? 'bg-teal-700 text-white'
                                : item.status === 'reviewed'
                                ? 'bg-emerald-600/20 text-emerald-500'
                                : 'bg-slate-500/20 text-slate-400'
                            }`}
                          >
                            {item.status === 'new'
                              ? 'New'
                              : item.status === 'reviewed'
                              ? 'Copied to PIMS'
                              : 'Archived'}
                          </span>
                        </div>
                        <div className="text-xs opacity-75 flex flex-wrap items-center gap-x-2">
                          <span>
                            {item.species === 'dog' ? 'Canine' : 'Feline'} • {item.sexStatus.toUpperCase()}
                          </span>
                          <span>•</span>
                          <span>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {item.preferredLanguage === 'es' && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-500 font-bold">
                              ES
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Detail & SOAP Panel */}
            <div className="lg:col-span-7">
              {selectedIntake ? (
                <div
                  className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
                    dark ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-50/60 border-slate-200'
                  }`}
                >
                  {/* Header + Status Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold">
                        {selectedIntake.petName}
                        {selectedIntake.ownerLastName ? ` (${selectedIntake.ownerLastName})` : ''}
                      </h3>
                      <p className="text-xs opacity-75">
                        {selectedIntake.species === 'dog' ? 'Canine' : 'Feline'} •{' '}
                        {selectedIntake.ageValue ? `${selectedIntake.ageValue} ${selectedIntake.ageUnit}` : 'Age N/A'} •{' '}
                        {selectedIntake.sourceMode === 'phone_qr' ? 'Imported via QR' : 'Lobby Kiosk'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStatus(
                            selectedIntake.id,
                            selectedIntake.status === 'archived' ? 'new' : 'archived'
                          )
                        }
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold min-h-[36px] ${
                          dark ? 'border-slate-600 text-slate-200' : 'border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        <Archive className="w-3.5 h-3.5" />
                        {selectedIntake.status === 'archived' ? 'Unarchive' : 'Archive'}
                      </button>

                      <button
                        type="button"
                        onClick={() => triggerPrint('summary')}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold min-h-[36px] ${
                          dark ? 'border-slate-600 text-slate-200' : 'border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print 1-Page Summary
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteIntake(selectedIntake.id)}
                        aria-label="Delete check-in"
                        className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Red Flags */}
                  {selectedIntake.redFlags.length > 0 && (
                    <div className="rounded-xl bg-red-600 text-white p-3.5 space-y-1">
                      <div className="font-bold text-sm flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" />
                        [!!! RED FLAG TRIAGE ALERT !!!]
                      </div>
                      {selectedIntake.redFlags.map((rf) => (
                        <div key={rf.code} className="text-xs">
                          <span className="font-bold">{rf.staffLabel}:</span> {rf.reason}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Automated [STAFF HEADS-UP] Pre-Room Alert Strip */}
                  {selectedIntake.staffHeadsUp.length > 0 && (
                    <div
                      className={`rounded-xl border p-3.5 space-y-2 ${
                        dark ? 'bg-amber-950/30 border-amber-700/60' : 'bg-amber-50 border-amber-300'
                      }`}
                    >
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" />
                        [STAFF HEADS-UP] Pre-Room Alerts
                      </div>
                      <ul className="space-y-1.5 text-xs sm:text-sm">
                        {selectedIntake.staffHeadsUp.map((hu, idx) => (
                          <li key={idx}>
                            <span className="font-bold">{hu.title}:</span> {hu.detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Body Map Thumbnail */}
                  {selectedIntake.bodyMapPins.length > 0 && (
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider opacity-75 mb-1.5">
                        Tap-a-Body Map Summary
                      </div>
                      <BodyMapInteractive
                        species={selectedIntake.species}
                        lang="en"
                        pins={selectedIntake.bodyMapPins}
                        readonly
                        compact
                      />
                    </div>
                  )}

                  {/* SOAP (S) Output + Format Toggle + Copy */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex rounded-lg border border-slate-500/30 p-0.5">
                        <button
                          type="button"
                          onClick={() => setSoapFormat('bullets')}
                          className={`px-3 py-1 rounded-md text-xs font-semibold ${
                            soapFormat === 'bullets' ? 'bg-teal-700 text-white' : 'opacity-75'
                          }`}
                        >
                          Concise PIMS Bullets
                        </button>
                        <button
                          type="button"
                          onClick={() => setSoapFormat('narrative')}
                          className={`px-3 py-1 rounded-md text-xs font-semibold ${
                            soapFormat === 'narrative' ? 'bg-teal-700 text-white' : 'opacity-75'
                          }`}
                        >
                          Full Narrative
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleCopySoap}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs sm:text-sm font-bold min-h-[40px] hover:bg-teal-800"
                      >
                        {copiedId === selectedIntake.id ? (
                          <>
                            <Check className="w-4 h-4" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy SOAP (S) Note
                          </>
                        )}
                      </button>
                    </div>

                    <pre
                      className={`whitespace-pre-wrap font-mono text-xs sm:text-sm p-4 rounded-xl border leading-relaxed ${
                        dark
                          ? 'bg-slate-950 border-slate-700 text-slate-100'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    >
                      {soapText}
                    </pre>
                  </div>
                </div>
              ) : (
                <div
                  className={`rounded-2xl border border-dashed p-10 text-center text-sm ${
                    dark ? 'border-slate-700 text-slate-400' : 'border-slate-300 text-slate-500'
                  }`}
                >
                  Select a check-in from the left queue to inspect clinical details and copy the SOAP note.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: LOBBY QR CHECK-IN SIGN */}
        {activeTab === 'qr_sign' && (
          <div className="pt-6 max-w-xl mx-auto space-y-5 text-center">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Frame-Ready Lobby QR Check-In Sign</h2>
              <button
                type="button"
                onClick={() => triggerPrint('qr_sign')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-bold min-h-[42px] hover:bg-teal-800"
              >
                <Printer className="w-4 h-4" />
                Print Lobby QR Sign
              </button>
            </div>

            <div className="rounded-2xl bg-white text-slate-900 border-2 border-slate-300 p-8 space-y-4 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-widest text-teal-700">
                {settings.clinicName}
              </div>
              <h3 className="text-2xl font-extrabold leading-tight">
                Check In From Your Phone in 60 Seconds
              </h3>
              <p className="text-base font-semibold text-slate-600">
                Regístrese desde su teléfono en 60 segundos
              </p>
              {lobbyQrSvg && (
                <div
                  className="inline-block p-4 bg-white border border-slate-200 rounded-2xl"
                  dangerouslySetInnerHTML={{ __html: lobbyQrSvg }}
                />
              )}
              <p className="text-xs text-slate-500 break-all">{lobbyUrl}</p>
            </div>
          </div>
        )}

        {/* TAB 3: CLINIC SETTINGS */}
        {activeTab === 'settings' && (
          <div className="pt-6 max-w-lg space-y-5">
            <h2 className="text-lg font-bold">Clinic & Kiosk Settings</h2>

            <div className="space-y-1.5">
              <label htmlFor="clinic-name" className="block text-sm font-semibold">
                Clinic Name
              </label>
              <input
                id="clinic-name"
                type="text"
                value={settings.clinicName}
                onChange={(e) => onUpdateSettings({ ...settings, clinicName: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputClass}`}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="clinic-phone" className="block text-sm font-semibold">
                Clinic Phone (shown on Red-Flag Banner)
              </label>
              <input
                id="clinic-phone"
                type="text"
                value={settings.clinicPhone}
                onChange={(e) => onUpdateSettings({ ...settings, clinicPhone: e.target.value })}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputClass}`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="staff-pin-setting" className="block text-sm font-semibold">
                  Staff PIN
                </label>
                <NumericInput
                  id="staff-pin-setting"
                  allowDecimal={false}
                  value={settings.staffPin}
                  onChange={(val) => onUpdateSettings({ ...settings, staffPin: val || '1234' })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputClass}`}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reset-seconds" className="block text-sm font-semibold">
                  Kiosk Auto-Reset (Seconds)
                </label>
                <NumericInput
                  id="reset-seconds"
                  allowDecimal={false}
                  value={String(settings.kioskResetSeconds)}
                  onChange={(val) =>
                    onUpdateSettings({
                      ...settings,
                      kioskResetSeconds: Math.max(3, parseInt(val || '8', 10)),
                    })
                  }
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputClass}`}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, kioskLockEnabled: !settings.kioskLockEnabled })
              }
              className={`w-full text-left px-4 py-3 rounded-xl border-2 font-semibold text-sm flex items-center justify-between ${
                settings.kioskLockEnabled
                  ? 'border-teal-600 bg-teal-600/10'
                  : dark
                  ? 'border-slate-700'
                  : 'border-slate-300'
              }`}
            >
              <span>Lobby Kiosk Lock (Require PIN for Staff View)</span>
              <span className="font-bold">{settings.kioskLockEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        )}
      </div>

      {/* PRINT-ONLY SHEET (Pure White Paper, Zero App Chrome) */}
      <div className="hidden print:block bg-white text-black p-6 max-w-3xl mx-auto">
        {printMode === 'qr_sign' ? (
          <div className="text-center space-y-6 pt-10">
            <div className="text-sm font-bold uppercase tracking-widest text-teal-800">
              {settings.clinicName}
            </div>
            <h1 className="text-4xl font-extrabold">Check In From Your Phone in 60 Seconds</h1>
            <p className="text-2xl font-semibold text-slate-700">
              Regístrese desde su teléfono en 60 segundos
            </p>
            {lobbyQrSvg && (
              <div
                className="inline-block p-6 border-2 border-slate-300 rounded-2xl"
                dangerouslySetInnerHTML={{ __html: lobbyQrSvg }}
              />
            )}
            <p className="text-sm text-slate-600">
              Point your phone camera at the code above • Apunte la cámara de su teléfono al código
            </p>
          </div>
        ) : (
          selectedIntake && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <div>
                  <h1 className="text-xl font-bold">{settings.clinicName} — Pre-Visit Intake Summary</h1>
                  <p className="text-xs">
                    Patient: {selectedIntake.petName} ({selectedIntake.species.toUpperCase()}) •{' '}
                    {new Date(selectedIntake.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {selectedIntake.staffHeadsUp.length > 0 && (
                <div className="border-2 border-black p-3 rounded-lg space-y-1">
                  <div className="text-xs font-bold uppercase">[STAFF HEADS-UP]</div>
                  {selectedIntake.staffHeadsUp.map((hu, idx) => (
                    <div key={idx} className="text-xs">
                      <strong>{hu.title}:</strong> {hu.detail}
                    </div>
                  ))}
                </div>
              )}

              {selectedIntake.bodyMapPins.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase mb-1">Body Map</div>
                  <BodyMapInteractive
                    species={selectedIntake.species}
                    lang="en"
                    pins={selectedIntake.bodyMapPins}
                    readonly
                    compact
                  />
                </div>
              )}

              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed border border-slate-400 p-3 rounded-lg">
                {soapText}
              </pre>
            </div>
          )
        )}
      </div>

      {showScanner && (
        <QrScannerModal
          darkMode={dark}
          onClose={() => setShowScanner(false)}
          onImport={async (sub) => {
            await onImportQrIntake(sub);
            setSelectedId(sub.id);
            setShowScanner(false);
          }}
        />
      )}
    </>
  );
}
