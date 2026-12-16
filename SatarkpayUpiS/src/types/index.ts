export type Language = 'en' | 'hi' | 'mr' | 'ta' | 'bn';
export type ThemeMode = 'light' | 'dark';

export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';
export type SeverityLevel = 'HIGH' | 'MEDIUM' | 'LOW';
export type InputType = 'text' | 'image' | 'qr' | 'upi';

export interface BilingualText {
  en: string;
  hi: string;
  mr?: string;
  ta?: string;
  bn?: string;
}

export type LocalizedText = Record<Language, string>;

export interface RedFlag {
  rule_id: string;
  category: string;
  title: string;
  title_hi: string;
  explanation: BilingualText;
  evidence: string;
  severity: SeverityLevel;
  points: number;
}

export type SafePayCategory =
  | 'traffic_challan'
  | 'electricity_provider'
  | 'banking'
  | 'government_services'
  | 'delivery_services';

export interface ScoreBreakdown {
  rules?: number | null;
  model?: number | null;
  blend?: string;
}

export interface AnalysisResult {
  analysis_id: string;
  input_type: InputType;
  status: 'completed' | 'insufficient_data' | 'unsupported';
  risk_score: number | null;
  risk_level: RiskLevel;
  scam_type: string;
  scam_type_hi: string;
  red_flags: RedFlag[];
  explanation: BilingualText;
  recommended_action: BilingualText;
  disclaimer: BilingualText;
  suggested_safepay_category?: SafePayCategory;
  extracted_text?: string;
  input_preview?: string;
  score_breakdown?: ScoreBreakdown;
  processing_ms: number;
  is_demo_result: boolean;
  created_at: string;
}

export interface LinkXrayFlag {
  id: string;
  points?: number;
  critical?: boolean;
  en: string;
  hi?: string;
}

export interface LinkXrayResult {
  input: string;
  final_url: string;
  final_host: string;
  redirects: number;
  redirect_chain: string[];
  http_status: number | null;
  error: string | null;
  red_flags: LinkXrayFlag[];
}

export interface GuardianAlertResult {
  message: string;
  whatsapp_url: string;
  sms_url: string;
}

export interface ReviewItem {
  id: number;
  analysis_id: number;
  label: string;
  comment: string;
  status: string;
  created_at: number;
  score: number | null;
  scam_type: string | null;
  flags: string | null;
}

export interface LiveNewHandle {
  identifier: string;
  id_type: string;
  reports: number;
  first_seen: number;
}

export interface LiveDashboard {
  today: {
    checks: number;
    high_risk: number | null;
    avg_latency_ms: number | null;
    reports: number;
  };
  top_scam_types: Array<{ scam_type: string; n: number }>;
  new_handles_today: LiveNewHandle[];
  most_reported: Array<{ identifier: string; id_type: string; reports: number }>;
  generated_at: number;
}

export type QRClaimIntent =
  | 'receive_refund'
  | 'pay_bill'
  | 'send_money'
  | 'other_unsure';

export type QRPaymentDirection = 'PAYMENT_REQUEST' | 'CREDIT' | 'UNKNOWN';

export interface QRAnalysisResult {
  decode_status: 'decoded' | 'not_decoded';
  raw_preview_masked: string;
  payload_type: 'upi_payment' | 'url' | 'text' | 'unknown';
  payee_vpa: string | null;
  masked_vpa: string | null;
  payee_name: string | null;
  amount: string | null;
  transaction_note: string | null;
  direction: QRPaymentDirection;
  claim_intent: QRClaimIntent;
  claim_mismatch: boolean | null;
  analysis: AnalysisResult;
}

export interface TrustedSource {
  id: string;
  organisation: string;
  category: SafePayCategory;
  category_label: string;
  display_name: string;
  official_domain: string;
  destination_url: string;
  verification_source: string;
  last_reviewed_at: string;
  status: 'active' | 'pending_review';
  notes: string;
}

export type ReportStatus = 'unverified' | 'under_review' | 'confirmed_pattern' | 'rejected';

export type ReportCategory =
  | 'Fake Refund'
  | 'Electricity Bill Scam'
  | 'Traffic Challan Scam'
  | 'Bank / KYC Impersonation'
  | 'Fake Delivery / Parcel'
  | 'Suspicious QR Payment'
  | 'Other';

export interface CommunityReportPayload {
  category: ReportCategory;
  suspicious_upi_id?: string;
  suspicious_phone?: string;
  suspicious_domain?: string;
  message_pattern: string;
  additional_context?: string;
  consent_to_share: boolean;
}

export interface CommunityReport {
  id: string;
  created_at: string;
  category: ReportCategory;
  indicator_summary: string;
  indicator_type: 'upi_id' | 'phone' | 'domain' | 'pattern';
  message_pattern: string;
  additional_context?: string;
  status: ReportStatus;
  report_count: number;
}

export interface CategoryTrendItem {
  category: ReportCategory;
  count: number;
  percentage: number;
}

export interface CommunityStats {
  total_reports: number;
  unverified_count: number;
  reviewed_count: number;
  category_breakdown: CategoryTrendItem[];
  recent_reports: CommunityReport[];
  trend_series: Array<{ label: string; count: number }>;
  is_demo_data: boolean;
}

export interface RecentAnalysisItem {
  analysis_id: string;
  title: string;
  input_type: InputType;
  risk_level: RiskLevel;
  risk_score: number | null;
  scam_type: string;
  date: string;
  result: AnalysisResult;
}

export interface DashboardStats {
  total_analyses: number;
  high_risk_detections: number;
  suspicious_patterns_identified: number;
  community_reports: number;
  is_demo_data: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  region: string;
  preferred_language: Language;
  theme: ThemeMode;
}
