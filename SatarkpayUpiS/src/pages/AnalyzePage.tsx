import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CreditCard,
  ImageUp,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { UPIForm } from '../components/analysis/UPIForm';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import { useAppSettings } from '../hooks/useAppSettings';
import { getStrings } from '../i18n';
import { analyzeImage, analyzeText, analyzeUPI, extractTextFromImage } from '../services/api';
import { canListen, startListening } from '../utils/speech';
import { SHARED_TEXT_KEY } from './SharePage';

type AnalyzeTab = 'text' | 'image' | 'upi';

const ACCEPTED_MIME = new Set(['image/png', 'image/jpeg', 'image/jpg']);
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function AnalyzePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language, setLatestResult } = useAppSettings();
  const t = getStrings(language).analyze;

  const initialTab = (searchParams.get('tab') as AnalyzeTab) || 'text';
  const [activeTab, setActiveTab] = useState<AnalyzeTab>(
    ['text', 'image', 'upi'].includes(initialTab) ? initialTab : 'text'
  );

  // Tab A: Text state
  const [messageText, setMessageText] = useState('');
  const [textError, setTextError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const stopListenRef = useRef<(() => void) | null>(null);

  // Tab B: Screenshot state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState('');
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isReadingText, setIsReadingText] = useState(false);
  const [ocrWarning, setOcrWarning] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const ocrRequestRef = useRef(0);
  const lastOcrTextRef = useRef('');

  // Shared loading/progress state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);

  // Pick up text shared to the app (PWA share target)
  useEffect(() => {
    try {
      const shared = sessionStorage.getItem(SHARED_TEXT_KEY);
      if (shared) {
        sessionStorage.removeItem(SHARED_TEXT_KEY);
        setActiveTab('text');
        setMessageText(shared.slice(0, 2000));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    return () => {
      stopListenRef.current?.();
      stopListenRef.current = null;
    };
  }, []);

  const handleToggleListening = () => {
    setVoiceError(null);
    if (isListening) {
      stopListenRef.current?.();
      stopListenRef.current = null;
      setIsListening(false);
      return;
    }
    const stop = startListening(language, {
      onResult: (text) => {
        if (text) {
          setMessageText(text.slice(0, 2000));
          setTextError(null);
        }
      },
      onError: (message) => {
        setVoiceError(`Voice input error: ${message}`);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
        stopListenRef.current = null;
      },
    });
    if (!stop) {
      setVoiceError('Voice input is not supported in this browser.');
      return;
    }
    stopListenRef.current = stop;
    setIsListening(true);
  };

  // Load sample if ?sample= is present
  useEffect(() => {
    const sampleId = searchParams.get('sample');
    if (sampleId) {
      const found = SAMPLE_SCENARIOS.find((s) => s.id === sampleId);
      if (found) {
        setActiveTab('text');
        setMessageText(found.message);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleTabChange = (tab: AnalyzeTab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const handleAnalyzeText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) {
      setTextError(t.emptyTextError);
      return;
    }
    setTextError(null);
    setIsAnalyzing(true);
    setProgressStep(35);
    try {
      const timer = setTimeout(() => setProgressStep(78), 120);
      const result = await analyzeText(messageText);
      clearTimeout(timer);
      setProgressStep(100);
      setLatestResult(result);
      navigate('/result');
    } catch {
      setTextError(t.textFailedError);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const processSelectedFile = async (file: File) => {
    setImageError(null);
    if (!ACCEPTED_MIME.has(file.type)) {
      setImageError(t.unsupportedFileError);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setImageError(t.fileTooLargeError);
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    const previewUrl = URL.createObjectURL(file);
    setImageFile(file);
    setImagePreview(previewUrl);
    setUploadStatus(`${file.name} (${Math.round(file.size / 1024)} KB)`);

    const requestId = ++ocrRequestRef.current;
    setOcrWarning(null);
    setIsReadingText(true);
    let extracted = '';
    try {
      const ocr = await extractTextFromImage(file);
      extracted = ocr.text.trim();
      if (requestId === ocrRequestRef.current && ocr.warning) {
        setOcrWarning(ocr.warning);
      }
    } catch {
      // OCR is optional: the user can still type the screenshot text by hand.
    } finally {
      if (requestId === ocrRequestRef.current) setIsReadingText(false);
    }
    if (requestId !== ocrRequestRef.current) return;

    if (extracted) {
      setOcrText((prev) =>
        prev.trim() === '' || prev === lastOcrTextRef.current ? extracted : prev
      );
      lastOcrTextRef.current = extracted;
    } else if (!ocrText.trim()) {
      const lower = file.name.toLowerCase();
      if (lower.includes('challan')) {
        setOcrText(SAMPLE_SCENARIOS[1].message);
      } else if (lower.includes('refund')) {
        setOcrText(SAMPLE_SCENARIOS[2].message);
      } else {
        setOcrText('');
      }
    }
  };

  const handleRemoveImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    setUploadStatus(null);
    setImageError(null);
    setOcrWarning(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyzeScreenshot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      setImageError(t.noImageError);
      return;
    }
    if (!ocrText.trim()) {
      setImageError(t.noOcrTextError);
      return;
    }
    setImageError(null);
    setIsAnalyzing(true);
    setProgressStep(40);
    try {
      const result = await analyzeImage({
        file: imageFile,
        fileName: imageFile.name,
        extractedText: ocrText,
      });
      setProgressStep(100);
      setLatestResult(result);
      navigate('/result');
    } catch {
      setImageError(t.imageFailedError);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeUpi = async (payload: {
    upi_id: string;
    amount?: string;
    note?: string;
    claimed_organisation?: string;
  }) => {
    setIsAnalyzing(true);
    setProgressStep(45);
    try {
      const result = await analyzeUPI(payload);
      setProgressStep(100);
      setLatestResult(result);
      navigate('/result');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <DashboardLayout title={t.pageTitle} subtitle={t.pageSubtitle}>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          {/* Segmented Input Mode Tabs */}
          <div
            role="tablist"
            aria-label="Choose input method"
            className="grid grid-cols-1 gap-2 rounded-xl bg-slate-100 p-1 sm:grid-cols-3 dark:bg-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'text'}
              onClick={() => handleTabChange('text')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'text'
                  ? 'bg-white text-[#101B2D] shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-[#101B2D] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.tabText}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'image'}
              onClick={() => handleTabChange('image')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'image'
                  ? 'bg-white text-[#101B2D] shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-[#101B2D] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <ImageUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.tabImage}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'upi'}
              onClick={() => handleTabChange('upi')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'upi'
                  ? 'bg-white text-[#101B2D] shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-[#101B2D] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t.tabUpi}
            </button>
          </div>

          {/* Progress indicator when analysing */}
          {isAnalyzing && (
            <div
              role="status"
              aria-live="polite"
              className="mt-5 rounded-xl border border-blue-200 bg-[#EFF6FF] p-4 dark:border-blue-900/60 dark:bg-blue-950/30"
            >
              <div className="flex items-center justify-between text-sm font-medium text-[#101B2D] dark:text-white">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
                  {t.checkingProgress}
                </span>
                <span className="font-mono text-xs tabular-nums">{progressStep}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-200"
                  style={{ width: `${progressStep}%` }}
                />
              </div>
            </div>
          )}

          {/* TAB A: Paste Message */}
          {activeTab === 'text' && (
            <form onSubmit={handleAnalyzeText} className="mt-6 space-y-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="message-textarea"
                    className="text-sm font-medium text-[#101B2D] dark:text-slate-200"
                  >
                    {t.messageLabel}
                  </label>
                  <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {messageText.length} / 2000 {t.charsSuffix}
                  </span>
                </div>

                {canListen() && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleToggleListening}
                      aria-pressed={isListening}
                      className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isListening
                          ? 'border-red-300 bg-red-50 text-[#DC2626] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400'
                          : 'border-slate-200 bg-white text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isListening ? (
                        <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {isListening ? 'Stop listening' : 'Speak message'}
                    </button>
                    {isListening && (
                      <span role="status" className="text-xs font-medium text-blue-600 dark:text-blue-400">
                        Listening... speak now.
                      </span>
                    )}
                  </div>
                )}
                {voiceError && (
                  <p role="alert" className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                    {voiceError}
                  </p>
                )}

                <textarea
                  id="message-textarea"
                  rows={6}
                  maxLength={2000}
                  value={messageText}
                  onChange={(e) => {
                    setMessageText(e.target.value);
                    if (textError) setTextError(null);
                  }}
                  placeholder={t.messagePlaceholder}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {/* Sample Test Scenarios */}
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.loadDemoLabel}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SAMPLE_SCENARIOS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => {
                        setMessageText(sample.message);
                        setTextError(null);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-600 hover:bg-[#EFF6FF] hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500"
                    >
                      {t.sampleLabels[sample.id] ?? sample.label}
                    </button>
                  ))}
                </div>
              </div>

              {textError && (
                <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
                  {textError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
                >
                  {isAnalyzing ? t.analysingBtn : t.analyseMessageBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMessageText('');
                    setTextError(null);
                  }}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t.clearBtn}
                </button>
              </div>
            </form>
          )}

          {/* TAB B: Upload Screenshot */}
          {activeTab === 'image' && (
            <form onSubmit={handleAnalyzeScreenshot} className="mt-6 space-y-5">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) processSelectedFile(file);
                }}
                className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? 'border-blue-600 bg-[#EFF6FF] dark:bg-blue-950/30'
                    : 'border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-950/40'
                }`}
              >
                <input
                  ref={fileInputRef}
                  id="screenshot-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) processSelectedFile(file);
                  }}
                />

                {!imagePreview ? (
                  <div className="space-y-3">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center text-blue-600 dark:text-blue-400">
                      <Upload className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-[#101B2D] dark:text-white">
                        {t.dragDropTitle}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {t.dragDropSub}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#101B2D] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                    >
                      {t.browseFiles}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <img
                      src={imagePreview}
                      alt="Uploaded payment screenshot preview"
                      className="mx-auto max-h-64 rounded-xl border border-slate-200 object-contain dark:border-slate-700"
                    />
                    <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <span>{uploadStatus}</span>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold text-[#DC2626] hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.removeImage}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Editable OCR review field */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="ocr-review-textarea"
                    className="text-sm font-medium text-[#101B2D] dark:text-slate-200"
                  >
                    {t.ocrLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => setOcrText(SAMPLE_SCENARIOS[0].message)}
                    className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {t.fillSampleOcr}
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.ocrHint}</p>
                {isReadingText && (
                  <p role="status" className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Reading text from screenshot...
                  </p>
                )}
                {ocrWarning && (
                  <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">{ocrWarning}</p>
                )}
                <textarea
                  id="ocr-review-textarea"
                  rows={4}
                  value={ocrText}
                  onChange={(e) => {
                    setOcrText(e.target.value);
                    if (imageError) setImageError(null);
                  }}
                  placeholder={t.ocrPlaceholder}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-[#101B2D] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              {imageError && (
                <p role="alert" className="text-sm font-medium text-[#DC2626] dark:text-red-400">
                  {imageError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
                >
                  {isAnalyzing ? t.analysingScreenshotBtn : t.analyseScreenshotBtn}
                </button>
              </div>
            </form>
          )}

          {/* TAB C: Check UPI ID */}
          {activeTab === 'upi' && (
            <div className="mt-6">
              <UPIForm onSubmit={handleAnalyzeUpi} isLoading={isAnalyzing} />
            </div>
          )}

          {/* Privacy Note */}
          <div className="mt-6 flex items-start gap-2.5 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <span>{t.privacyNote}</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
