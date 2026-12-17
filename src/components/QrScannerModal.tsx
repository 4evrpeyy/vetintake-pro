'use client';

import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, ClipboardPaste, X } from 'lucide-react';
import { decodeIntakeFromQr } from '@/utils/qrPayload';
import { IntakeSubmission } from '@/types/intake';

interface QrScannerModalProps {
  darkMode: boolean;
  onImport: (submission: IntakeSubmission) => void;
  onClose: () => void;
}

export function QrScannerModal({ darkMode, onImport, onClose }: QrScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraError, setCameraError] = useState<string>('');
  const [cameraActive, setCameraActive] = useState(false);
  const [pasteValue, setPasteValue] = useState('');
  const [decodeError, setDecodeError] = useState('');

  useEffect(() => {
    let stream: MediaStream | null = null;
    let rafId = 0;
    let cancelled = false;

    const startCamera = async () => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API unavailable in this browser. Use the paste-code box below.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraActive(true);
          scanFrame();
        }
      } catch {
        setCameraError('Camera permission denied or no camera found. Use the paste-code box below.');
      }
    };

    const scanFrame = () => {
      if (cancelled) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (code?.data) {
            const decoded = decodeIntakeFromQr(code.data);
            if (decoded) {
              onImport(decoded);
              return;
            }
          }
        }
      }
      rafId = requestAnimationFrame(scanFrame);
    };

    startCamera();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [onImport]);

  const handlePasteImport = () => {
    setDecodeError('');
    const decoded = decodeIntakeFromQr(pasteValue);
    if (!decoded) {
      setDecodeError('Invalid QR payload. Please check the code and try again.');
      return;
    }
    onImport(decoded);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div
        className={`w-full max-w-lg rounded-2xl border p-5 sm:p-6 shadow-xl space-y-4 ${
          darkMode
            ? 'bg-slate-900 border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-teal-500" />
            <h3 className="text-lg font-bold">Scan / Import Owner QR Code</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-500/15"
            aria-label="Close scanner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl overflow-hidden bg-black/90 aspect-video flex items-center justify-center relative">
          <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
          <canvas ref={canvasRef} className="hidden" />
          {!cameraActive && (
            <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-slate-300">
              {cameraError || 'Starting camera...'}
            </div>
          )}
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-500/20">
          <label htmlFor="qr-paste-input" className="flex items-center gap-1.5 text-sm font-semibold">
            <ClipboardPaste className="w-4 h-4 text-teal-500" />
            Paste QR Payload Fallback
          </label>
          <textarea
            id="qr-paste-input"
            rows={2}
            value={pasteValue}
            onChange={(e) => setPasteValue(e.target.value)}
            placeholder="Paste VIP1:... code here"
            className={`w-full px-3 py-2 rounded-xl border text-sm ${
              darkMode
                ? 'bg-slate-800 border-slate-600 text-slate-100 placeholder:text-slate-400'
                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
            }`}
          />
          {decodeError && <p className="text-xs font-semibold text-red-500">{decodeError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                darkMode ? 'border-slate-600 text-slate-200' : 'border-slate-300 text-slate-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePasteImport}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800"
            >
              Import Check-In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
