'use client';

import React, { useState } from 'react';
import { BodyMapPin, BodyPinTag, BodyZone, Language, Species } from '@/types/intake';
import { UI_TEXT, t } from '@/data/translations';
import { Undo2, X } from 'lucide-react';

interface ZoneDef {
  zone: BodyZone;
  label: { en: string; es: string };
  x: number;
  y: number;
  r: number;
}

const DOG_ZONES: ZoneDef[] = [
  { zone: 'head_face', label: { en: 'Head / Face', es: 'Cabeza / Cara' }, x: 64, y: 54, r: 16 },
  { zone: 'ear', label: { en: 'Ear', es: 'Oreja' }, x: 82, y: 42, r: 12 },
  { zone: 'eye', label: { en: 'Eye', es: 'Ojo' }, x: 56, y: 46, r: 10 },
  { zone: 'mouth_chin', label: { en: 'Mouth / Chin', es: 'Boca / Barbilla' }, x: 38, y: 64, r: 12 },
  { zone: 'neck', label: { en: 'Neck', es: 'Cuello' }, x: 96, y: 74, r: 14 },
  { zone: 'chest_ribs', label: { en: 'Chest / Ribs', es: 'Pecho / Costillas' }, x: 136, y: 98, r: 22 },
  { zone: 'belly_abdomen', label: { en: 'Belly / Abdomen', es: 'Abdomen / Panza' }, x: 186, y: 112, r: 20 },
  { zone: 'back_spine', label: { en: 'Back / Spine', es: 'Espalda / Columna' }, x: 174, y: 72, r: 20 },
  { zone: 'tail_rear', label: { en: 'Tail / Rear', es: 'Cola / Trasero' }, x: 252, y: 80, r: 18 },
  { zone: 'front_leg_paw', label: { en: 'Front Leg / Paw', es: 'Pata Delantera' }, x: 120, y: 152, r: 18 },
  { zone: 'hind_leg_paw', label: { en: 'Hind Leg / Paw', es: 'Pata Trasera' }, x: 228, y: 150, r: 18 },
];

const CAT_ZONES: ZoneDef[] = [
  { zone: 'head_face', label: { en: 'Head / Face', es: 'Cabeza / Cara' }, x: 68, y: 58, r: 15 },
  { zone: 'ear', label: { en: 'Ear', es: 'Oreja' }, x: 76, y: 38, r: 11 },
  { zone: 'eye', label: { en: 'Eye', es: 'Ojo' }, x: 56, y: 54, r: 10 },
  { zone: 'mouth_chin', label: { en: 'Mouth / Chin', es: 'Boca / Barbilla' }, x: 46, y: 68, r: 11 },
  { zone: 'neck', label: { en: 'Neck', es: 'Cuello' }, x: 96, y: 76, r: 13 },
  { zone: 'chest_ribs', label: { en: 'Chest / Ribs', es: 'Pecho / Costillas' }, x: 138, y: 100, r: 20 },
  { zone: 'belly_abdomen', label: { en: 'Belly / Abdomen', es: 'Abdomen / Panza' }, x: 186, y: 112, r: 19 },
  { zone: 'back_spine', label: { en: 'Back / Spine', es: 'Espalda / Columna' }, x: 174, y: 76, r: 19 },
  { zone: 'tail_rear', label: { en: 'Tail / Rear', es: 'Cola / Trasero' }, x: 256, y: 76, r: 18 },
  { zone: 'front_leg_paw', label: { en: 'Front Leg / Paw', es: 'Pata Delantera' }, x: 120, y: 152, r: 17 },
  { zone: 'hind_leg_paw', label: { en: 'Hind Leg / Paw', es: 'Pata Trasera' }, x: 226, y: 150, r: 17 },
];

const TAG_OPTIONS: { id: BodyPinTag; color: string }[] = [
  { id: 'lump_bump', color: '#7C3AED' },
  { id: 'rash_redness', color: '#DC2626' },
  { id: 'wound_cut', color: '#EA580C' },
  { id: 'licking_itchy', color: '#D97706' },
  { id: 'sore_limping', color: '#0284C7' },
  { id: 'swelling', color: '#0D9488' },
];

function getTagColor(tag: BodyPinTag): string {
  return TAG_OPTIONS.find((o) => o.id === tag)?.color || '#0F766E';
}

interface BodyMapInteractiveProps {
  species: Species;
  lang: Language;
  pins: BodyMapPin[];
  onChange?: (pins: BodyMapPin[]) => void;
  readonly?: boolean;
  compact?: boolean;
}

export function BodyMapInteractive({
  species,
  lang,
  pins,
  onChange,
  readonly = false,
  compact = false,
}: BodyMapInteractiveProps) {
  const [activeSide, setActiveSide] = useState<'left' | 'right'>('left');
  const [pendingZone, setPendingZone] = useState<ZoneDef | null>(null);
  const zones = species === 'dog' ? DOG_ZONES : CAT_ZONES;

  const handleZoneTap = (z: ZoneDef) => {
    if (readonly) return;
    setPendingZone(z);
  };

  const handleTagSelect = (tag: BodyPinTag) => {
    if (!pendingZone || !onChange) return;
    const newPin: BodyMapPin = {
      id: `pin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      side: activeSide,
      zone: pendingZone.zone,
      x: pendingZone.x,
      y: pendingZone.y,
      tag,
    };
    onChange([...pins, newPin]);
    setPendingZone(null);
  };

  const handleUndo = () => {
    if (!onChange || pins.length === 0) return;
    onChange(pins.slice(0, -1));
  };

  const handleRemovePin = (id: string) => {
    if (!onChange) return;
    onChange(pins.filter((p) => p.id !== id));
  };

  const visiblePins = readonly ? pins : pins.filter((p) => p.side === activeSide);

  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {!readonly && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveSide('left')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold min-h-[44px] transition ${
                activeSide === 'left'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {t(UI_TEXT.leftSide, lang)}
            </button>
            <button
              type="button"
              onClick={() => setActiveSide('right')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold min-h-[44px] transition ${
                activeSide === 'right'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {t(UI_TEXT.rightSide, lang)}
            </button>
          </div>

          {pins.length > 0 && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 min-h-[44px]"
            >
              <Undo2 className="w-4 h-4" />
              {t(UI_TEXT.undoLastPin, lang)}
            </button>
          )}
        </div>
      )}

      <div
        className={`relative rounded-2xl border ${
          compact ? 'p-2 bg-slate-50 border-slate-200' : 'p-3 bg-teal-50/40 border-teal-200/80'
        }`}
      >
        {!readonly && (
          <div className="text-xs font-bold uppercase tracking-wider text-teal-800 mb-1 text-center">
            {activeSide === 'left' ? t(UI_TEXT.leftSide, lang) : t(UI_TEXT.rightSide, lang)}
          </div>
        )}

        <svg
          viewBox="0 0 310 190"
          className={`w-full ${compact ? 'max-h-36' : 'max-h-64'} select-none`}
          role="img"
          aria-label={`${species} body map`}
        >
          <g transform={activeSide === 'right' && !readonly ? 'translate(310,0) scale(-1,1)' : undefined}>
            {species === 'dog' ? (
              <path
                d="M36 62 C28 62, 26 54, 34 48 L48 44 C56 32, 72 28, 84 34 C92 38, 96 52, 108 62 L188 64 C214 64, 236 68, 250 74 L286 52 C292 50, 294 58, 286 64 L256 86 C258 104, 250 120, 240 132 L242 172 C242 178, 224 178, 222 170 L216 132 L198 126 C182 130, 152 128, 138 122 L130 172 C130 178, 112 178, 110 170 L108 118 C92 108, 82 94, 72 82 L44 76 C36 74, 34 68, 36 62 Z"
                fill="#E2E8F0"
                stroke="#64748B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M44 64 C38 60, 40 50, 48 46 L54 36 L64 26 L70 38 L78 24 L84 40 C94 48, 100 62, 112 66 L190 68 C214 68, 236 72, 250 78 C264 56, 282 40, 292 44 C298 48, 288 68, 262 88 C258 108, 248 122, 238 134 L238 172 C238 178, 222 178, 220 170 L216 132 L196 126 C178 130, 152 128, 138 122 L128 172 C128 178, 112 178, 110 170 L108 118 C92 108, 80 94, 72 82 L50 76 C44 74, 42 68, 44 64 Z"
                fill="#E2E8F0"
                stroke="#64748B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            )}

            {/* Interactive Zone Targets */}
            {!readonly &&
              zones.map((z) => {
                const isSelected = pendingZone?.zone === z.zone;
                return (
                  <g
                    key={z.zone}
                    onClick={() => handleZoneTap(z)}
                    className="cursor-pointer"
                    role="button"
                    aria-label={z.label[lang]}
                  >
                    <circle
                      cx={z.x}
                      cy={z.y}
                      r={z.r}
                      fill={isSelected ? '#0D9488' : '#FFFFFF'}
                      fillOpacity={isSelected ? 0.35 : 0.25}
                      stroke={isSelected ? '#0F766E' : '#475569'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                      strokeDasharray={isSelected ? undefined : '3 3'}
                    />
                  </g>
                );
              })}

            {/* Rendered Pins */}
            {visiblePins.map((pin) => {
              const globalIdx = pins.findIndex((p) => p.id === pin.id) + 1;
              const color = getTagColor(pin.tag);
              return (
                <g key={pin.id} transform={`translate(${pin.x}, ${pin.y})`}>
                  <circle cx="0" cy="0" r="11" fill={color} stroke="#FFFFFF" strokeWidth="2" />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    {globalIdx}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* 1-Tap Tag Strip when a zone is tapped */}
      {!readonly && pendingZone && (
        <div className="p-3 rounded-xl bg-white border-2 border-teal-600 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">
              {activeSide === 'left' ? t(UI_TEXT.leftSide, lang) : t(UI_TEXT.rightSide, lang)} —{' '}
              {pendingZone.label[lang]}
            </span>
            <button
              type="button"
              onClick={() => setPendingZone(null)}
              className="p-1 text-slate-500 hover:text-slate-800"
              aria-label="Cancel pin"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {TAG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleTagSelect(opt.id)}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-white min-h-[44px] shadow-sm transition hover:opacity-90"
                style={{ backgroundColor: opt.color }}
              >
                {UI_TEXT.bodyTags[opt.id][lang]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Pins Summary Chips */}
      {pins.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {pins.map((pin, idx) => {
            const zoneLabel = zones.find((z) => z.zone === pin.zone)?.label[lang] || pin.zone;
            const sideLabel = pin.side === 'left' ? t(UI_TEXT.left, lang) : t(UI_TEXT.right, lang);
            return (
              <span
                key={pin.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: getTagColor(pin.tag) }}
              >
                <span>
                  #{idx + 1} {sideLabel} {zoneLabel}: {UI_TEXT.bodyTags[pin.tag][lang]}
                </span>
                {!readonly && (
                  <button
                    type="button"
                    onClick={() => handleRemovePin(pin.id)}
                    className="ml-0.5 rounded-full hover:bg-black/20 p-0.5"
                    aria-label={`Remove pin ${idx + 1}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
