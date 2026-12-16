import {
  AnalysisResult,
  BilingualText,
  InputType,
  QRAnalysisResult,
  RecentAnalysisItem,
  RedFlag,
  RiskLevel,
} from '../types';

/** Raw response from the FastAPI backend (backend/app/engine.py). */
export interface EngineFlag {
  id: string;
  weight: number;
  category: string;
  en: string;
  hi: string;
  evidence?: Array<{ text?: string }>;
  critical?: boolean;
  points?: number;
}

export interface EngineResult {
  analysis_id: number;
  risk_score: number | null;
  level: string;
  verdict: { en: string; hi: string };
  scam_type: { key: string; en: string; hi: string };
  action: { en: string; hi: string };
  red_flags: EngineFlag[];
  warnings?: string[];
  ocr_text?: string | null;
  latency_ms?: number;
  score_breakdown?: { rules?: number | null; model?: number | null; blend?: string };
}

export interface BackendQRResult {
  decode_status: 'decoded' | 'not_decoded';
  raw_preview_masked: string;
  payload_type: 'upi_payment' | 'url' | 'text' | 'unknown';
  payee_vpa: string | null;
  masked_vpa: string | null;
  payee_name: string | null;
  amount: string | null;
  transaction_note: string | null;
  direction: 'PAYMENT_REQUEST' | 'CREDIT' | 'UNKNOWN';
  claim_intent: QRAnalysisResult['claim_intent'];
  claim_mismatch: boolean | null;
  analysis: EngineResult;
}

export interface BackendRecentRow {
  id: number;
  score: number | null;
  level: string;
  scam_type: string;
  scam_type_en: string;
  scam_type_hi: string;
  input_kinds: string[];
  identifiers: string[] | null;
  latency_ms: number | null;
  created_at: number;
}

const DISCLAIMER: BilingualText = {
  en: 'This score is an estimate based on detected signals, not proof of fraud or a guarantee of safety.',
  hi: 'यह स्कोर पहचाने गए संकेतों पर आधारित एक अनुमान है, न कि धोखाधड़ी का प्रमाण या सुरक्षा की गारंटी।',
};

function mapRiskLevel(level: string): RiskLevel {
  switch (level) {
    case 'high':
      return 'HIGH';
    case 'medium':
      return 'MEDIUM';
    case 'unsure':
      return 'UNKNOWN';
    case 'low':
      return 'LOW';
    default:
      return 'UNKNOWN';
  }
}

function severityOf(flag: EngineFlag): RedFlag['severity'] {
  if (flag.critical) return 'HIGH';
  const points = flag.points ?? Math.round(flag.weight * 100);
  if (points >= 35) return 'HIGH';
  if (points >= 20) return 'MEDIUM';
  return 'LOW';
}

function mapFlag(flag: EngineFlag): RedFlag {
  const evidence = (flag.evidence ?? [])
    .map((ev) => (ev?.text ?? '').trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(' · ');
  return {
    rule_id: flag.id,
    category: flag.category,
    title: flag.en,
    title_hi: flag.hi,
    explanation: { en: flag.en, hi: flag.hi },
    evidence: evidence || '—',
    severity: severityOf(flag),
    points: flag.points ?? Math.round(flag.weight * 100),
  };
}

export function adaptEngineResult(
  raw: EngineResult,
  opts: { inputType: InputType; inputPreview?: string; extractedText?: string }
): AnalysisResult {
  const empty = (raw.warnings ?? []).some((w) => w.includes('Nothing to analyse'));
  const riskScore = empty ? null : raw.risk_score;
  const riskLevel: RiskLevel = empty ? 'UNKNOWN' : mapRiskLevel(raw.level);

  return {
    analysis_id: String(raw.analysis_id),
    input_type: opts.inputType,
    status: empty ? 'insufficient_data' : 'completed',
    risk_score: riskScore,
    risk_level: riskLevel,
    scam_type: raw.scam_type.en,
    scam_type_hi: raw.scam_type.hi,
    red_flags: (raw.red_flags ?? []).map(mapFlag),
    explanation: { en: raw.verdict.en, hi: raw.verdict.hi },
    recommended_action: { en: raw.action.en, hi: raw.action.hi },
    disclaimer: DISCLAIMER,
    extracted_text: opts.extractedText ?? raw.ocr_text ?? undefined,
    input_preview: opts.inputPreview,
    score_breakdown: raw.score_breakdown,
    processing_ms: raw.latency_ms ?? 0,
    is_demo_result: false,
    created_at: new Date().toISOString(),
  };
}

export function adaptQrResult(raw: BackendQRResult): QRAnalysisResult {
  return {
    decode_status: raw.decode_status,
    raw_preview_masked: raw.raw_preview_masked,
    payload_type: raw.payload_type,
    payee_vpa: raw.payee_vpa,
    masked_vpa: raw.masked_vpa,
    payee_name: raw.payee_name,
    amount: raw.amount,
    transaction_note: raw.transaction_note,
    direction: raw.direction,
    claim_intent: raw.claim_intent,
    claim_mismatch: raw.claim_mismatch,
    analysis: adaptEngineResult(raw.analysis, { inputType: 'qr' }),
  };
}

function mapInputType(kinds: string[]): InputType {
  if (kinds.includes('qr')) return 'qr';
  if (kinds.includes('screenshot')) return 'image';
  if (kinds.includes('upi')) return 'upi';
  return 'text';
}

export function adaptRecentRow(row: BackendRecentRow): RecentAnalysisItem {
  const created = new Date(row.created_at * 1000);
  const dateLabel = `${created.toISOString().slice(0, 10)} · ${created.toTimeString().slice(0, 5)}`;
  const level = mapRiskLevel(row.level);
  const result: AnalysisResult = {
    analysis_id: String(row.id),
    input_type: mapInputType(row.input_kinds ?? []),
    status: 'completed',
    risk_score: row.score,
    risk_level: level,
    scam_type: row.scam_type_en,
    scam_type_hi: row.scam_type_hi,
    red_flags: [],
    explanation: { en: row.scam_type_en, hi: row.scam_type_hi },
    recommended_action: {
      en: 'Pause. Verify with the official app or helpline before you pay.',
      hi: 'रुकें। भुगतान से पहले आधिकारिक ऐप या हेल्पलाइन से पुष्टि करें।',
    },
    disclaimer: DISCLAIMER,
    processing_ms: row.latency_ms ?? 0,
    is_demo_result: false,
    created_at: created.toISOString(),
  };
  return {
    analysis_id: String(row.id),
    title: row.scam_type_en,
    input_type: result.input_type,
    risk_level: level,
    risk_score: row.score,
    scam_type: row.scam_type_en,
    date: dateLabel,
    result,
  };
}
