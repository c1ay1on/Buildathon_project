import { TRUSTED_SOURCES } from '../data/trustedSources';
import {
  AnalysisResult,
  CommunityReport,
  CommunityReportPayload,
  CommunityStats,
  DashboardStats,
  QRAnalysisResult,
  QRClaimIntent,
  RecentAnalysisItem,
  ReportCategory,
  SafePayCategory,
  TrustedSource,
} from '../types';
import {
  analyzeQrPayload,
  analyzeTextContent,
  analyzeUpiSubmission,
  maskVpa,
} from '../utils/rulesEngine';

const STORAGE_ANALYSES_KEY = 'satarkpay_demo_analyses_v1';
const STORAGE_REPORTS_KEY = 'satarkpay_demo_reports_v1';

const SEED_COMMUNITY_REPORTS: CommunityReport[] = [
  {
    id: 'rep-101',
    created_at: '2026-12-15T10:15:00Z',
    category: 'Electricity Bill Scam',
    indicator_summary: 'bit.ly/ebill-urgent-pay',
    indicator_type: 'domain',
    message_pattern: 'Threatens power disconnection at 9:30 PM unless paid via shortened link or mobile number.',
    status: 'confirmed_pattern',
    report_count: 14,
  },
  {
    id: 'rep-102',
    created_at: '2026-12-15T08:40:00Z',
    category: 'Fake Refund',
    indicator_summary: 'ref***lp@okicici',
    indicator_type: 'upi_id',
    message_pattern: 'Sender promises ₹2,500 cashback refund and sends a payment QR code.',
    status: 'under_review',
    report_count: 8,
  },
  {
    id: 'rep-103',
    created_at: '2026-12-14T19:20:00Z',
    category: 'Traffic Challan Scam',
    indicator_summary: 'parivahan-challan-pay.xyz',
    indicator_type: 'domain',
    message_pattern: 'Lok Adalat eChallan notice linking to .xyz payment portal.',
    status: 'confirmed_pattern',
    report_count: 19,
  },
  {
    id: 'rep-104',
    created_at: '2026-12-14T15:05:00Z',
    category: 'Bank / KYC Impersonation',
    indicator_summary: 'kyc***rt@ybl',
    indicator_type: 'upi_id',
    message_pattern: 'Asks user to install QuickSupport app and enter UPI PIN to avoid account freeze.',
    status: 'unverified',
    report_count: 4,
  },
  {
    id: 'rep-105',
    created_at: '2026-12-13T11:30:00Z',
    category: 'Fake Delivery / Parcel',
    indicator_summary: 'indiapost-redelivery.online',
    indicator_type: 'domain',
    message_pattern: 'Requests ₹25 address verification fee for stalled parcel delivery.',
    status: 'unverified',
    report_count: 6,
  },
];

function buildSeedRecentAnalyses(): RecentAnalysisItem[] {
  const electricity = analyzeTextContent(
    'Dear Consumer, your electricity connection will be disconnected tonight at 9:30 PM. Call officer on 9876543210 or pay via https://bit.ly/ebill-urgent-pay',
    { analysisId: 'demo-001', isDemoResult: true }
  );
  const refundQr = analyzeQrPayload(
    'upi://pay?pa=refunddesk-help@okicici&pn=Instant%20Refund%20Desk&am=2500&cu=INR',
    'receive_refund'
  );
  refundQr.analysis.analysis_id = 'demo-002';

  const challan = analyzeTextContent(
    'NOTICE: Vehicle MH12AB1234 has a pending traffic challan of Rs 1500. Pay today via https://parivahan-challan-pay.xyz/settle',
    { analysisId: 'demo-003', isDemoResult: true }
  );

  const routine = analyzeTextContent(
    'Reminder: Your monthly broadband invoice of Rs 799 is generated for December. Please pay via your preferred banking app before the 20th.',
    { analysisId: 'demo-004', isDemoResult: true }
  );

  return [
    {
      analysis_id: 'demo-001',
      title: 'Electricity Disconnection Urgent SMS',
      input_type: 'text',
      risk_level: electricity.risk_level,
      risk_score: electricity.risk_score,
      scam_type: electricity.scam_type,
      date: '2026-12-15 · 14:20',
      result: electricity,
    },
    {
      analysis_id: 'demo-002',
      title: 'Refund Claim QR Inspection (₹2,500)',
      input_type: 'qr',
      risk_level: refundQr.analysis.risk_level,
      risk_score: refundQr.analysis.risk_score,
      scam_type: refundQr.analysis.scam_type,
      date: '2026-12-15 · 11:05',
      result: refundQr.analysis,
    },
    {
      analysis_id: 'demo-003',
      title: 'Pending eChallan SMS Link Check',
      input_type: 'text',
      risk_level: challan.risk_level,
      risk_score: challan.risk_score,
      scam_type: challan.scam_type,
      date: '2026-12-14 · 17:45',
      result: challan,
    },
    {
      analysis_id: 'demo-004',
      title: 'Monthly Broadband Invoice Reminder',
      input_type: 'text',
      risk_level: routine.risk_level,
      risk_score: routine.risk_score,
      scam_type: routine.scam_type,
      date: '2026-12-14 · 09:15',
      result: routine,
    },
  ];
}

function readReports(): CommunityReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_REPORTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CommunityReport[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage failures
  }
  return SEED_COMMUNITY_REPORTS;
}

function writeReports(reports: CommunityReport[]) {
  try {
    localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // ignore storage failures
  }
}

function readRecentAnalyses(): RecentAnalysisItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_ANALYSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RecentAnalysisItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage failures
  }
  return buildSeedRecentAnalyses();
}

function saveAnalysisHistory(result: AnalysisResult, title: string) {
  const existing = readRecentAnalyses();
  const entry: RecentAnalysisItem = {
    analysis_id: result.analysis_id,
    title: title.slice(0, 56) || 'Submitted Safety Check',
    input_type: result.input_type,
    risk_level: result.risk_level,
    risk_score: result.risk_score,
    scam_type: result.scam_type,
    date: 'Just now',
    result,
  };
  const updated = [entry, ...existing.filter((item) => item.analysis_id !== result.analysis_id)].slice(0, 12);
  try {
    localStorage.setItem(STORAGE_ANALYSES_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

export function clearMockLocalHistory() {
  try {
    localStorage.removeItem(STORAGE_ANALYSES_KEY);
    localStorage.removeItem(STORAGE_REPORTS_KEY);
  } catch {
    // ignore
  }
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockApi = {
  async analyzeText(text: string): Promise<AnalysisResult> {
    await delay(320);
    const reports = readReports();
    const result = analyzeTextContent(text, {
      inputType: 'text',
      communityReports: reports,
      isDemoResult: true,
    });
    saveAnalysisHistory(result, text.trim().slice(0, 48));
    return result;
  },

  async analyzeImage(params: {
    fileName: string;
    extractedText: string;
  }): Promise<AnalysisResult> {
    await delay(380);
    const reports = readReports();
    const result = analyzeTextContent(params.extractedText, {
      inputType: 'image',
      communityReports: reports,
      isDemoResult: true,
    });
    result.extracted_text = params.extractedText;
    result.explanation = {
      en: `${result.explanation.en} (Analysed from screenshot text reviewed by you; OCR extraction can make mistakes on blurry text.)`,
      hi: `${result.explanation.hi} (आपके द्वारा जाँचे गए स्क्रीनशॉट टेक्स्ट का विश्लेषण किया गया; धुंधले चित्रों में OCR त्रुटि हो सकती है।)`,
    };
    saveAnalysisHistory(result, `Screenshot: ${params.fileName}`);
    return result;
  },

  async analyzeQR(params: {
    decodedPayload: string | null;
    claimIntent: QRClaimIntent;
  }): Promise<QRAnalysisResult> {
    await delay(260);
    const reports = readReports();
    const qrResult = analyzeQrPayload(params.decodedPayload, params.claimIntent, reports);
    if (qrResult.decode_status === 'decoded') {
      saveAnalysisHistory(
        qrResult.analysis,
        qrResult.masked_vpa ? `QR Check (${qrResult.masked_vpa})` : 'QR Payload Inspection'
      );
    }
    return qrResult;
  },

  async analyzeUPI(params: {
    upi_id: string;
    amount?: string;
    note?: string;
    claimed_organisation?: string;
  }): Promise<AnalysisResult> {
    await delay(280);
    const reports = readReports();
    const result = analyzeUpiSubmission(params, reports);
    saveAnalysisHistory(result, `UPI Check: ${maskVpa(params.upi_id)}`);
    return result;
  },

  async getDashboardStats(): Promise<DashboardStats> {
    await delay(120);
    const analyses = readRecentAnalyses();
    const reports = readReports();
    const highRiskCount = analyses.filter((a) => a.risk_level === 'HIGH').length;
    const totalReportsCount = reports.reduce((sum, r) => sum + r.report_count, 0);
    return {
      total_analyses: 124 + Math.max(0, analyses.length - 4),
      high_risk_detections: 38 + Math.max(0, highRiskCount - 2),
      suspicious_patterns_identified: 19 + reports.length,
      community_reports: totalReportsCount,
      is_demo_data: true,
    };
  },

  async getRecentAnalyses(): Promise<RecentAnalysisItem[]> {
    await delay(120);
    return readRecentAnalyses();
  },

  async getTrustedSources(category?: SafePayCategory | 'all', query?: string): Promise<TrustedSource[]> {
    await delay(100);
    return TRUSTED_SOURCES.filter((src) => {
      const catMatch = !category || category === 'all' || src.category === category;
      const q = (query ?? '').trim().toLowerCase();
      const qMatch =
        !q ||
        src.organisation.toLowerCase().includes(q) ||
        src.display_name.toLowerCase().includes(q) ||
        src.official_domain.toLowerCase().includes(q) ||
        src.category_label.toLowerCase().includes(q);
      return catMatch && qMatch && src.status === 'active';
    });
  },

  async submitCommunityReport(payload: CommunityReportPayload): Promise<CommunityReport> {
    await delay(260);
    const reports = readReports();

    let indicatorSummary = 'Pattern submission';
    let indicatorType: CommunityReport['indicator_type'] = 'pattern';
    if (payload.suspicious_upi_id?.trim()) {
      indicatorSummary = maskVpa(payload.suspicious_upi_id.trim());
      indicatorType = 'upi_id';
    } else if (payload.suspicious_domain?.trim()) {
      indicatorSummary = payload.suspicious_domain.trim().toLowerCase();
      indicatorType = 'domain';
    } else if (payload.suspicious_phone?.trim()) {
      const digits = payload.suspicious_phone.trim();
      indicatorSummary = digits.length >= 6 ? `${digits.slice(0, 2)}******${digits.slice(-2)}` : 'Masked phone';
      indicatorType = 'phone';
    }

    const newReport: CommunityReport = {
      id: `rep-${Date.now().toString(36)}`,
      created_at: new Date().toISOString(),
      category: payload.category,
      indicator_summary: indicatorSummary,
      indicator_type: indicatorType,
      message_pattern: payload.message_pattern.trim(),
      additional_context: payload.additional_context?.trim() || undefined,
      status: 'unverified',
      report_count: 1,
    };

    const updated = [newReport, ...reports];
    writeReports(updated);
    return newReport;
  },

  async getCommunityStats(): Promise<CommunityStats> {
    await delay(140);
    const reports = readReports();
    const total = reports.reduce((sum, r) => sum + r.report_count, 0);
    const unverifiedCount = reports
      .filter((r) => r.status === 'unverified' || r.status === 'under_review')
      .reduce((sum, r) => sum + r.report_count, 0);
    const reviewedCount = total - unverifiedCount;

    const categoryMap = new Map<ReportCategory, number>();
    for (const r of reports) {
      categoryMap.set(r.category, (categoryMap.get(r.category) ?? 0) + r.report_count);
    }
    const categoryBreakdown = Array.from(categoryMap.entries())
      .map(([category, count]) => ({
        category,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      total_reports: total,
      unverified_count: unverifiedCount,
      reviewed_count: reviewedCount,
      category_breakdown: categoryBreakdown,
      recent_reports: reports,
      trend_series: [
        { label: 'Mon', count: 6 },
        { label: 'Tue', count: 9 },
        { label: 'Wed', count: 7 },
        { label: 'Thu', count: 12 },
        { label: 'Fri', count: 10 },
        { label: 'Sat', count: 8 },
        { label: 'Today', count: Math.max(5, reports.length) },
      ],
      is_demo_data: true,
    };
  },
};
