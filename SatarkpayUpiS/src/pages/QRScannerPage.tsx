import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import {
  AlertOctagon,
  Building2,
  Camera,
  CameraOff,
  HelpCircle,
  Loader2,
  QrCode,
  Trash2,
  Upload,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { RiskMeter } from '../components/common/RiskMeter';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { EvidenceCard } from '../components/analysis/EvidenceCard';
import { SYNTHETIC_QR_SAMPLES } from '../data/sampleScenarios';
import { useAppSettings } from '../hooks/useAppSettings';
import { getStrings } from '../i18n';
import { analyzeQR } from '../services/api';
import { QRAnalysisResult, QRClaimIntent } from '../types';

const CLAIM_VALUES: QRClaimIntent[] = ['receive_refund', 'pay_bill', 'send_money', 'other_unsure'];

export function QRScannerPage() {
  const { language, setLatestResult } = useAppSettings();
  const t = getStrings(language).qr;

  const [claimIntent, setClaimIntent] = useState<QRClaimIntent>('receive_refund');
  const [qrImagePreview, setQrImagePreview] = useState<string | null>(null);
  const [decodedRaw, setDecodedRaw] = useState<string | null>(null);
  const [qrResult, setQrResult] = useState<QRAnalysisResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const decodeImageDataUrl = (dataUrl: string): Promise<string | null> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        resolve(code?.data ?? null);
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  };

  const runQrAnalysis = async (payload: string | null, intent: QRClaimIntent) => {
    setIsScanning(true);
    setError(null);
    try {
      const res = await analyzeQR({ decodedPayload: payload, claimIntent: intent });
      setQrResult(res);
      if (res.decode_status === 'decoded') {
        setLatestResult(res.analysis);
        setStatusMessage(t.statusDecoded);
      } else {
        setStatusMessage(t.statusNotDetected);
      }
    } catch {
      setError(t.errAnalyze);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileUpload = (file: File) => {
    setError(null);
    setQrResult(null);
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      setError(t.errFormat);
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setQrImagePreview(dataUrl);
      const decoded = await decodeImageDataUrl(dataUrl);
      setDecodedRaw(decoded);
      setStatusMessage(decoded ? t.statusReady : t.statusNoPayload);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSyntheticQR = async (sampleId: string) => {
    const sample = SYNTHETIC_QR_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    stopCamera();
    setError(null);
    setClaimIntent(sample.suggested_claim);
    try {
      const dataUrl = await QRCode.toDataURL(sample.payload, {
        width: 260,
        margin: 2,
        color: { dark: '#101B2D', light: '#FFFFFF' },
      });
      setQrImagePreview(dataUrl);
      const decoded = await decodeImageDataUrl(dataUrl);
      setDecodedRaw(decoded);
      await runQrAnalysis(decoded, sample.suggested_claim);
    } catch {
      setError(t.errAnalyze);
    }
  };

  const startCamera = async () => {
    setError(null);
    setQrResult(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(t.errCameraUnavailable);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const scanFrame = async () => {
        const video = videoRef.current;
        if (!video || !streamRef.current) return;
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height);
            if (code?.data) {
              const snapshot = canvas.toDataURL('image/png');
              setQrImagePreview(snapshot);
              setDecodedRaw(code.data);
              stopCamera();
              await runQrAnalysis(code.data, claimIntent);
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };
      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      setError(t.errCameraDenied);
      stopCamera();
    }
  };

  const handleClear = () => {
    stopCamera();
    setQrImagePreview(null);
    setDecodedRaw(null);
    setQrResult(null);
    setStatusMessage(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const directionLabel = (dir: QRAnalysisResult['direction']) => {
    if (dir === 'PAYMENT_REQUEST') return t.dirPaymentRequest;
    if (dir === 'CREDIT') return t.dirCredit;
    return t.dirUnknown;
  };

  return (
    <DashboardLayout title={t.pageTitle} subtitle={t.pageSubtitle}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column */}
          <section className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="font-display text-lg font-bold text-[#101B2D] dark:text-white">
                {t.step1Title}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.step1Desc}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={cameraActive ? stopCamera : startCamera}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] whitespace-nowrap hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="h-4 w-4" aria-hidden="true" />
                    {t.stopCamera}
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    {t.useCamera}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] whitespace-nowrap hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {t.uploadQrImage}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                className="hidden"
                aria-label={t.uploadQrImage}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
            </div>

            {cameraActive ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-black dark:border-slate-700">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="h-60 w-full object-cover"
                />
              </div>
            ) : qrImagePreview ? (
              <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60">
                <img
                  src={qrImagePreview}
                  alt="QR code preview"
                  className="h-44 w-44 rounded-lg border border-slate-200 bg-white object-contain p-2 dark:border-slate-700"
                />
                {statusMessage && (
                  <p className="mt-2.5 text-center text-xs text-slate-600 dark:text-slate-300">
                    {statusMessage}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
                <QrCode className="h-9 w-9 text-slate-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  {t.noQrLoaded}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.noQrLoadedSub}
                </p>
              </div>
            )}

            {/* What does the message claim? */}
            <div>
              <label
                htmlFor="qr-claim-select"
                className="block text-sm font-medium text-[#101B2D] dark:text-slate-200"
              >
                {t.step2Label}
              </label>
              <select
                id="qr-claim-select"
                value={claimIntent}
                onChange={(e) => setClaimIntent(e.target.value as QRClaimIntent)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#101B2D] focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {CLAIM_VALUES.map((val) => (
                  <option key={val} value={val}>
                    {t.claimLabels[val]}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isScanning || (!qrImagePreview && !decodedRaw)}
                onClick={() => runQrAnalysis(decodedRaw, claimIntent)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    {t.inspectingBtn}
                  </>
                ) : (
                  t.scanInspectBtn
                )}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {t.clearBtn}
              </button>
            </div>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.syntheticTitle}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SYNTHETIC_QR_SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleLoadSyntheticQR(sample.id)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-600 hover:bg-[#EFF6FF] hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {t.syntheticLabels[sample.id] ?? sample.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Right Column */}
          <section className="min-w-0 space-y-4 lg:col-span-6">
            {!qrResult ? (
              <div className="flex h-full flex-col justify-center rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                <HelpCircle className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
                <h2 className="mt-3 font-display text-lg font-bold text-[#101B2D] dark:text-white">
                  {t.emptyTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t.emptyBody}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {qrResult.claim_mismatch === true && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-300 bg-red-50 p-5 dark:border-red-900/70 dark:bg-red-950/40"
                  >
                    <div className="flex items-start gap-3">
                      <AlertOctagon
                        className="mt-0.5 h-6 w-6 shrink-0 text-[#DC2626] dark:text-red-400"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-display text-base font-bold text-[#DC2626] dark:text-red-400">
                          {t.contradictionTitle}
                        </h3>
                        <p className="mt-1 text-sm text-[#101B2D] dark:text-slate-200">
                          {t.contradictionBody}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <RiskMeter
                  score={qrResult.analysis.risk_score}
                  level={qrResult.analysis.risk_level}
                  language={language}
                />

                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="font-display text-base font-bold text-[#101B2D] dark:text-white">
                    {t.decodedInfoTitle}
                  </h3>
                  <dl className="mt-3 divide-y divide-slate-100 text-sm dark:divide-slate-800">
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">{t.decodeStatus}</dt>
                      <dd className="font-medium text-[#101B2D] dark:text-white">
                        {qrResult.decode_status === 'decoded' ? t.decodedLocally : t.notDecoded}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">{t.paymentDirection}</dt>
                      <dd
                        className={`text-right font-semibold ${
                          qrResult.direction === 'PAYMENT_REQUEST'
                            ? 'text-[#DC2626] dark:text-red-400'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {directionLabel(qrResult.direction)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">{t.recipientUpi}</dt>
                      <dd className="font-mono text-xs text-[#101B2D] dark:text-slate-200">
                        {qrResult.masked_vpa ?? t.notPresent}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">{t.recipientName}</dt>
                      <dd className="font-medium text-[#101B2D] dark:text-white">
                        {qrResult.payee_name ?? t.notPresent}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">{t.encodedAmount}</dt>
                      <dd className="font-mono tabular-nums text-[#101B2D] dark:text-white">
                        {qrResult.amount ? `₹${qrResult.amount}` : t.notSpecified}
                      </dd>
                    </div>
                    {qrResult.raw_preview_masked && (
                      <div className="pt-3">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">
                          {t.maskedPayload}
                        </dt>
                        <dd className="mt-1 break-all rounded-lg bg-slate-50 p-2.5 font-mono text-xs text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                          {qrResult.raw_preview_masked}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      to="/verify"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#101B2D] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600"
                    >
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.verifyOrgBtn}
                    </Link>
                  </div>
                </div>

                {qrResult.analysis.red_flags.length > 0 && (
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                    {qrResult.analysis.red_flags.map((flag, i) => (
                      <EvidenceCard
                        key={flag.rule_id}
                        flag={flag}
                        language={language}
                        index={i}
                      />
                    ))}
                  </div>
                )}

                <DisclaimerBanner>{t.disclaimer}</DisclaimerBanner>
              </div>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
