import {
  AnalysisResult,
  CommunityReport,
  CommunityReportPayload,
  CommunityStats,
  DashboardStats,
  GuardianAlertResult,
  LinkXrayResult,
  LiveDashboard,
  QRAnalysisResult,
  QRClaimIntent,
  RecentAnalysisItem,
  ReviewItem,
  SafePayCategory,
  TrustedSource,
} from '../types';
import { maskVpa } from '../utils/rulesEngine';
import { mockApi } from './mockApi';
import {
  adaptEngineResult,
  adaptQrResult,
  adaptRecentRow,
  BackendQRResult,
  BackendRecentRow,
  EngineResult,
} from './backendAdapter';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';

export const isConnectedBackend = Boolean(API_BASE_URL);

const SESSION_KEY = 'satarkpay_session_id_v1';

/** One session id per browser tab, so the backend can spot attack chains across several checks. */
export function getSessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return 'web-session';
  }
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

export async function analyzeText(text: string): Promise<AnalysisResult> {
  if (!API_BASE_URL) {
    return mockApi.analyzeText(text);
  }
  const raw = await fetchJson<EngineResult>('/api/analyze/text', {
    method: 'POST',
    body: JSON.stringify({ text, session_id: getSessionId() }),
  });
  return adaptEngineResult(raw, { inputType: 'text', inputPreview: text.trim().slice(0, 140) });
}

export async function analyzeImage(params: {
  file?: File;
  fileName: string;
  extractedText: string;
}): Promise<AnalysisResult> {
  if (!API_BASE_URL) {
    return mockApi.analyzeImage({
      fileName: params.fileName,
      extractedText: params.extractedText,
    });
  }
  const form = new FormData();
  if (params.file) form.append('file', params.file);
  form.append('context_text', params.extractedText);
  form.append('session_id', getSessionId());
  const res = await fetch(`${API_BASE_URL}/api/analyze/image`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error(`Image analysis failed (${res.status})`);
  const raw = (await res.json()) as EngineResult;
  return adaptEngineResult(raw, {
    inputType: 'image',
    inputPreview: `Screenshot: ${params.fileName}`,
    extractedText: params.extractedText,
  });
}

export async function extractTextFromImage(
  file: File
): Promise<{ text: string; warning: string | null }> {
  if (!API_BASE_URL) {
    return { text: '', warning: null };
  }
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API_BASE_URL}/api/ocr`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error(`OCR request failed (${res.status})`);
  return (await res.json()) as { text: string; warning: string | null };
}

export async function analyzeQR(params: {
  decodedPayload: string | null;
  claimIntent: QRClaimIntent;
  file?: File;
}): Promise<QRAnalysisResult> {
  if (!API_BASE_URL) {
    return mockApi.analyzeQR({
      decodedPayload: params.decodedPayload,
      claimIntent: params.claimIntent,
    });
  }
  const raw = await fetchJson<BackendQRResult>('/api/analyze/qr', {
    method: 'POST',
    body: JSON.stringify({
      payload: params.decodedPayload,
      message_claim: params.claimIntent,
    }),
  });
  return adaptQrResult(raw);
}

export async function analyzeUPI(params: {
  upi_id: string;
  amount?: string;
  note?: string;
  claimed_organisation?: string;
}): Promise<AnalysisResult> {
  if (!API_BASE_URL) {
    return mockApi.analyzeUPI(params);
  }
  const amountNumber = params.amount ? Number(params.amount) : null;
  const raw = await fetchJson<EngineResult>('/api/analyze/upi', {
    method: 'POST',
    body: JSON.stringify({
      upi_id: params.upi_id,
      amount: amountNumber !== null && Number.isFinite(amountNumber) ? amountNumber : null,
      note: params.note ?? '',
      payee_name: params.claimed_organisation ?? '',
      context_text: params.note ?? '',
      session_id: getSessionId(),
    }),
  });
  return adaptEngineResult(raw, {
    inputType: 'upi',
    inputPreview: maskVpa(params.upi_id),
  });
}

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!API_BASE_URL) {
    const [baseStats, recent] = await Promise.all([
      mockApi.getDashboardStats(),
      getRecentAnalyses(),
    ]);
    const cloudOnlyCount = recent.filter((r) => !r.result.is_demo_result).length;
    const cloudHighRisk = recent.filter(
      (r) => !r.result.is_demo_result && r.risk_level === 'HIGH'
    ).length;
    return {
      ...baseStats,
      total_analyses: baseStats.total_analyses + cloudOnlyCount,
      high_risk_detections: baseStats.high_risk_detections + cloudHighRisk,
    };
  }
  return fetchJson<DashboardStats>('/api/dashboard/stats');
}

export async function getRecentAnalyses(): Promise<RecentAnalysisItem[]> {
  if (!API_BASE_URL) {
    return mockApi.getRecentAnalyses();
  }
  const rows = await fetchJson<BackendRecentRow[]>('/api/analyses/recent');
  return rows.map(adaptRecentRow);
}

export async function getTrustedSources(
  category?: SafePayCategory | 'all',
  query?: string
): Promise<TrustedSource[]> {
  if (!API_BASE_URL) {
    return mockApi.getTrustedSources(category, query);
  }
  // The trusted-source directory is static frontend data, so it is served locally in both modes.
  return mockApi.getTrustedSources(category, query);
}

export async function submitCommunityReport(
  payload: CommunityReportPayload
): Promise<CommunityReport> {
  if (!API_BASE_URL) {
    return mockApi.submitCommunityReport(payload);
  }
  return fetchJson<CommunityReport>('/api/reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getCommunityStats(): Promise<CommunityStats> {
  if (!API_BASE_URL) {
    return mockApi.getCommunityStats();
  }
  return fetchJson<CommunityStats>('/api/community/stats');
}

// ---------------------------------------------------------------- extras
export async function xrayLink(url: string): Promise<LinkXrayResult> {
  if (!API_BASE_URL) {
    throw new Error('Link X-ray needs the backend connection.');
  }
  return fetchJson<LinkXrayResult>('/api/link-xray', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
}

export async function getGuardianAlert(params: {
  guardianPhone: string;
  userName?: string;
  riskScore: number;
  scamType: string;
  action: string;
  snippet?: string;
}): Promise<GuardianAlertResult> {
  if (!API_BASE_URL) {
    throw new Error('Guardian alert needs the backend connection.');
  }
  return fetchJson<GuardianAlertResult>('/api/guardian-alert', {
    method: 'POST',
    body: JSON.stringify({
      guardian_phone: params.guardianPhone,
      user_name: params.userName ?? '',
      risk_score: params.riskScore,
      scam_type: params.scamType,
      action: params.action,
      snippet: params.snippet ?? '',
    }),
  });
}

export async function sendFeedback(
  analysisId: number,
  label: 'false_positive' | 'false_negative' | 'correct',
  comment = ''
): Promise<void> {
  if (!API_BASE_URL) {
    throw new Error('Feedback needs the backend connection.');
  }
  await fetchJson<{ feedback_id: number }>('/api/feedback', {
    method: 'POST',
    body: JSON.stringify({ analysis_id: analysisId, label, comment }),
  });
}

export async function getReviewQueue(): Promise<ReviewItem[]> {
  if (!API_BASE_URL) return [];
  return fetchJson<ReviewItem[]>('/api/review');
}

export async function resolveReview(
  feedbackId: number,
  status: 'confirmed_safe' | 'confirmed_scam'
): Promise<void> {
  if (!API_BASE_URL) {
    throw new Error('Review needs the backend connection.');
  }
  const body = new URLSearchParams({ status });
  const res = await fetch(`${API_BASE_URL}/api/review/${feedbackId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(`Review update failed (${res.status})`);
}

export async function getLiveDashboard(): Promise<LiveDashboard | null> {
  if (!API_BASE_URL) return null;
  return fetchJson<LiveDashboard>('/api/dashboard');
}

/** Subscribe to /api/stream (SSE, one update every 3 s). Returns an unsubscribe function. */
export function subscribeDashboardStream(
  onData: (data: LiveDashboard) => void,
  onError?: () => void
): () => void {
  if (!API_BASE_URL || typeof EventSource === 'undefined') {
    return () => {};
  }
  const source = new EventSource(`${API_BASE_URL}/api/stream`);
  source.onmessage = (event) => {
    try {
      onData(JSON.parse(event.data) as LiveDashboard);
    } catch {
      // ignore malformed frames
    }
  };
  source.onerror = () => {
    onError?.();
  };
  return () => source.close();
}
