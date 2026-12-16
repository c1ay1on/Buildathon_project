import { DETECTION_RULES } from '../data/rules';
import {
  AnalysisResult,
  CommunityReport,
  InputType,
  QRAnalysisResult,
  QRClaimIntent,
  QRPaymentDirection,
  RedFlag,
  RiskLevel,
  SafePayCategory,
} from '../types';

export function normalizeText(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function maskVpa(vpa: string): string {
  const parts = vpa.split('@');
  if (parts.length !== 2) return '***';
  const [user, handle] = parts;
  if (user.length <= 3) {
    return `${user[0] ?? '*'}***@${handle}`;
  }
  return `${user.slice(0, 3)}***${user.slice(-2)}@${handle}`;
}

export function maskQrPayload(payload: string): string {
  if (/^upi:\/\//i.test(payload)) {
    return payload.replace(/([?&]pa=)([^&]+)/i, (_, prefix, vpa) => `${prefix}${maskVpa(decodeURIComponent(vpa))}`);
  }
  return payload.length > 140 ? `${payload.slice(0, 140)}…` : payload;
}

export function classifyRiskLevel(score: number | null): RiskLevel {
  if (score === null) return 'UNKNOWN';
  if (score >= 70) return 'HIGH';
  if (score >= 30) return 'MEDIUM';
  return 'LOW';
}

function deriveScamCategory(flags: RedFlag[]): { en: string; hi: string } {
  const ids = new Set(flags.map((f) => f.rule_id));
  if (ids.has('QR_REFUND_CONTRADICTION') || ids.has('REFUND_PAYMENT_BAIT')) {
    return { en: 'Possible Refund Scam', hi: 'संभावित रिफ़ंड घोटाला' };
  }
  if (ids.has('CREDENTIAL_REQUEST') || ids.has('REMOTE_ACCESS_APP')) {
    return { en: 'Credential / Remote Access Fraud Risk', hi: 'क्रेडेंशियल / रिमोट एक्सेस धोखाधड़ी जोखिम' };
  }
  if (ids.has('IMPERSONATION_ELECTRICITY')) {
    return { en: 'Possible Electricity Bill Scam', hi: 'संभावित बिजली बिल घोटाला' };
  }
  if (ids.has('IMPERSONATION_CHALLAN')) {
    return { en: 'Possible Traffic Challan Scam', hi: 'संभावित ट्रैफ़िक चालान घोटाला' };
  }
  if (ids.has('IMPERSONATION_DELIVERY')) {
    return { en: 'Possible Delivery / Parcel Scam', hi: 'संभावित डिलीवरी / पार्सल घोटाला' };
  }
  if (ids.has('IMPERSONATION_BANK_KYC')) {
    return { en: 'Possible Bank / KYC Impersonation', hi: 'संभावित बैंक / KYC नकल घोटाला' };
  }
  if (ids.has('SUSPICIOUS_URL') || ids.has('URGENT_THREAT')) {
    return { en: 'Suspicious Payment Pressure', hi: 'संदिग्ध भुगतान दबाव' };
  }
  if (flags.length > 0) {
    return { en: 'Warning Indicators Found', hi: 'चेतावनी संकेत मिले' };
  }
  return { en: 'Few Risk Indicators Detected', hi: 'कम जोखिम संकेत मिले' };
}

function buildExplanations(
  riskLevel: RiskLevel,
  flags: RedFlag[],
  scamTypeEn: string
): {
  explanation: { en: string; hi: string; mr: string; ta: string; bn: string };
  recommended_action: { en: string; hi: string; mr: string; ta: string; bn: string };
} {
  if (riskLevel === 'UNKNOWN') {
    return {
      explanation: {
        en: 'We could not extract enough verifiable text or payment details from this submission to assess its risk reliably.',
        hi: 'इस सबमिशन से जोखिम का भरोसेमंद आकलन करने के लिए पर्याप्त सत्यापन योग्य टेक्स्ट या भुगतान विवरण नहीं मिल सका।',
        mr: 'या नोंदीतून जोखमीचे विश्वासार्ह मूल्यांकन करण्यासाठी पुरेसा पडताळणीयोग्य मजकूर किंवा पेमेंट तपशील मिळाला नाही.',
        ta: 'அபாயத்தை நம்பகமாக மதிப்பிட போதுமான சரிபார்க்கக்கூடிய உரை அல்லது கட்டண விவரங்கள் இதில் இல்லை.',
        bn: 'ঝুঁকি নির্ভরযোগ্যভাবে মূল্যায়ন করার জন্য পর্যাপ্ত যাচাইযোগ্য লেখা বা পেমেন্টের তথ্য পাওয়া যায়নি।',
      },
      recommended_action: {
        en: 'Do not proceed if you are unsure. Paste the message text manually or verify directly on an official website.',
        hi: 'यदि आप अनिश्चित हैं तो आगे न बढ़ें। संदेश को स्वयं पेस्ट करें या आधिकारिक वेबसाइट पर जाँच करें।',
        mr: 'खात्री नसल्यास पुढे जाऊ नका. संदेश स्वतः पेस्ट करा किंवा अधिकृत वेबसाइटवर तपासा.',
        ta: 'உறுதியாகத் தெரியாவிட்டால் தொடராதீர்கள். செய்தியை நீங்களே ஒட்டவும் அல்லது அதிகாரப்பூர்வ இணையதளத்தில் சரிபார்க்கவும்.',
        bn: 'নিশ্চিত না হলে এগোবেন না। বার্তাটি নিজে পেস্ট করুন অথবা সরাসরি অফিসিয়াল ওয়েবসাইটে যাচাই করুন।',
      },
    };
  }

  if (riskLevel === 'HIGH') {
    return {
      explanation: {
        en: `This submission shows ${flags.length} strong warning indicator${flags.length === 1 ? '' : 's'} commonly associated with ${scamTypeEn.toLowerCase()}. Scammers combine urgency, unverified links, or misleading payment actions to rush you into transferring money.`,
        hi: `इस सामग्री में ${flags.length} गंभीर चेतावनी संकेत मिले हैं जो अक्सर धोखाधड़ी के मामलों में देखे जाते हैं। ठग जल्दबाज़ी, अनौपचारिक लिंक या भ्रामक भुगतान अनुरोध का उपयोग करके पैसे ट्रांसफ़र करवाते हैं।`,
        mr: `या नोंदीत ${flags.length} गंभीर धोक्याचे संकेत आढळले आहेत जे सामान्यतः फसवणुकीशी संबंधित असतात. फसवणूक करणारे घाई, अनधिकृत लिंक किंवा दिशाभूल करणाऱ्या पेमेंट विनंत्या वापरून पैसे पाठवायला लावतात.`,
        ta: `இதில் மோசடிகளுடன் தொடர்புடைய ${flags.length} வலுவான எச்சரிக்கை அறிகுறி${flags.length === 1 ? '' : 'கள்'} காணப்பட்டுள்ளன. அவசரம், சரிபார்க்கப்படாத இணைப்புகள் அல்லது தவறான கட்டணச் செயல்கள் மூலம் உங்களைப் பணம் அனுப்பத் தூண்டுகிறார்கள்.`,
        bn: `এই তথ্যে ${flags.length}টি জোরালো সতর্কতার সংকেত পাওয়া গেছে যা সাধারণত প্রতারণার সাথে যুক্ত। প্রতারকরা তাড়াহুড়ো, অযাচাইকৃত লিংক বা বিভ্রান্তিকর পেমেন্ট অনুরোধ ব্যবহার করে টাকা পাঠাতে বাধ্য করে।`,
      },
      recommended_action: {
        en: 'Do not proceed with the payment, scan the code, or click any link in this message until you independently verify the request on an official website or app.',
        hi: 'जब तक आप आधिकारिक वेबसाइट या ऐप पर स्वतंत्र रूप से जाँच न कर लें, तब तक कोई भुगतान न करें, कोड स्कैन न करें और संदेश में दिए गए किसी भी लिंक पर क्लिक न करें।',
        mr: 'अधिकृत वेबसाइट किंवा अ‍ॅपवर स्वतंत्रपणे पडताळणी करेपर्यंत कोणतेही पेमेंट करू नका, कोड स्कॅन करू नका आणि संदेशातील कोणत्याही लिंकवर क्लिक करू नका.',
        ta: 'அதிகாரப்பூர்வ இணையதளம் அல்லது செயலியில் நீங்களே சரிபார்க்கும் வரை பணம் செலுத்தாதீர்கள், QR ஸ்கேன் செய்யாதீர்கள், எந்த இணைப்பையும் கிளிக் செய்யாதீர்கள்.',
        bn: 'অফিসিয়াল ওয়েবসাইট বা অ্যাপে স্বাধীনভাবে যাচাই না করা পর্যন্ত কোনো পেমেন্ট করবেন না, কোড স্ক্যান করবেন না এবং কোনো লিংকে ক্লিক করবেন না।',
      },
    };
  }

  if (riskLevel === 'MEDIUM') {
    return {
      explanation: {
        en: `We detected ${flags.length} warning signal${flags.length === 1 ? '' : 's'} that deserve caution. Even when an urgent notice or bill reference looks plausible, verify the sender independently before transferring funds.`,
        hi: `हमें ${flags.length} ऐसे चेतावनी संकेत मिले हैं जिन पर सावधानी बरतनी ज़रूरी है। भले ही संदेश या बिल का संदर्भ सही लगे, पैसे भेजने से पहले स्वतंत्र रूप से जाँच ज़रूर करें।`,
        mr: `आम्हाला ${flags.length} सावधगिरी बाळगण्याजोगे धोक्याचे संकेत आढळले आहेत. तातडीची सूचना किंवा बिल संदर्भ खरा वाटला तरी पैसे पाठवण्यापूर्वी स्वतंत्रपणे खात्री करा.`,
        ta: `கவனம் தேவைப்படும் ${flags.length} எச்சரிக்கை அறிகுறி${flags.length === 1 ? '' : 'கள்'} கண்டறியப்பட்டுள்ளன. அவசர அறிவிப்பு அல்லது கட்டண விவரம் உண்மை போல் தோன்றினாலும் பணம் அனுப்பும் முன் சுயாதீனமாகச் சரிபார்க்கவும்.`,
        bn: `আমরা সতর্কতার যোগ্য ${flags.length}টি সংকেত পেয়েছি। জরুরি নোটিশ বা বিলের তথ্য বিশ্বাসযোগ্য মনে হলেও টাকা পাঠানোর আগে প্রেরককে স্বাধীনভাবে যাচাই করুন।`,
      },
      recommended_action: {
        en: 'Pause and verify the organisation or recipient independently through an official portal before taking any payment action.',
        hi: 'रुकें और कोई भी भुगतान करने से पहले आधिकारिक पोर्टल के माध्यम से संस्था या प्राप्तकर्ता की स्वतंत्र रूप से जाँच करें।',
        mr: 'थांबा आणि कोणतेही पेमेंट करण्यापूर्वी अधिकृत पोर्टलद्वारे संस्था किंवा प्राप्तकर्त्याची स्वतंत्रपणे पडताळणी करा.',
        ta: 'நிறுத்தி, எந்தக் கட்டண நடவடிக்கையும் எடுப்பதற்கு முன் அதிகாரப்பூர்வ தளம் வழியாக நிறுவனம் அல்லது பெறுநரைச் சுயாதீனமாகச் சரிபார்க்கவும்.',
        bn: 'থামুন এবং কোনো পেমেন্ট করার আগে অফিসিয়াল পোর্টালের মাধ্যমে সংস্থা বা প্রাপককে স্বাধীনভাবে যাচাই করুন।',
      },
    };
  }

  return {
    explanation: {
      en: 'Few known scam patterns matched this input. However, a low indicator score does not guarantee that the message or recipient is genuine.',
      hi: 'इस सामग्री में बहुत कम ज्ञात ठगी संकेत मिले हैं। फिर भी, कम स्कोर इस बात की गारंटी नहीं देता कि संदेश या प्राप्तकर्ता असली है।',
      mr: 'या मजकुरात खूप कमी ज्ञात फसवणूक नमुने जुळले आहेत. तरीही, कमी गुण म्हणजे संदेश किंवा प्राप्तकर्ता खरा असल्याची हमी नाही.',
      ta: 'அறியப்பட்ட மோசடி அறிகுறிகள் மிகக் குறைவாகவே இதில் காணப்பட்டன. இருப்பினும், குறைந்த மதிப்பெண் செய்தியோ பெறுநரோ உண்மையானவர் என்பதற்கான உத்தரவாதம் அல்ல.',
      bn: 'এই তথ্যে পরিচিত প্রতারণার খুব কম সংকেত মিলেছে। তবুও, কম স্কোর মানেই বার্তা বা প্রাপক আসল—এমন কোনো নিশ্চয়তা নেই।',
    },
    recommended_action: {
      en: 'Confirm the recipient name in your UPI app and verify the request independently if you do not personally recognise the sender.',
      hi: 'यदि आप भेजने वाले को व्यक्तिगत रूप से नहीं जानते हैं, तो अपने UPI ऐप में प्राप्तकर्ता का नाम जाँचें और अनुरोध की स्वतंत्र पुष्टि करें।',
      mr: 'पाठवणारा व्यक्ती तुमच्या ओळखीचा नसल्यास तुमच्या UPI अ‍ॅपमध्ये प्राप्तकर्त्याचे नाव तपासा आणि विनंतीची स्वतंत्रपणे खात्री करा.',
      ta: 'அனுப்புநரை நீங்கள் தனிப்பட்ட முறையில் அறியாவிட்டால், உங்கள் UPI செயலியில் பெறுநரின் பெயரை உறுதிப்படுத்தி கோரிக்கையைச் சுயாதீனமாகச் சரிபார்க்கவும்.',
      bn: 'প্রেরককে ব্যক্তিগতভাবে না চিনলে আপনার UPI অ্যাপে প্রাপকের নাম নিশ্চিত করুন এবং অনুরোধটি স্বাধীনভাবে যাচাই করুন।',
    },
  };
}

export const HEURISTIC_DISCLAIMER = {
  en: 'This score is a heuristic indicator based on detected patterns, not proof of fraud or guaranteed safety.',
  hi: 'यह स्कोर पहचाने गए संकेतों पर आधारित एक अनुमान है, न कि धोखाधड़ी का प्रमाण या सुरक्षा की गारंटी।',
  mr: 'हा गुण आढळलेल्या संकेतांवर आधारित मार्गदर्शक अंदाज आहे; फसवणुकीचा पुरावा किंवा सुरक्षिततेची हमी नाही.',
  ta: 'இந்த மதிப்பெண் கண்டறியப்பட்ட அறிகுறிகளின் அடிப்படையிலான வழிகாட்டி மட்டுமே; மோசடிக்கான ஆதாரமோ பாதுகாப்பு உத்தரவாதமோ அல்ல.',
  bn: 'এই স্কোরটি শনাক্ত করা সংকেতের ওপর ভিত্তি করে একটি অনুমানমাত্র, প্রতারণার প্রমাণ বা নিরাপত্তার নিশ্চয়তা নয়।',
};

export function analyzeTextContent(
  rawText: string,
  options: {
    inputType?: InputType;
    communityReports?: CommunityReport[];
    extraFlags?: RedFlag[];
    analysisId?: string;
    isDemoResult?: boolean;
  } = {}
): AnalysisResult {
  const start = Date.now();
  const normalized = normalizeText(rawText);
  const inputType = options.inputType ?? 'text';
  const analysisId = options.analysisId ?? `an-${Date.now().toString(36)}`;
  const isDemoResult = options.isDemoResult ?? true;

  if (!normalized || normalized.length < 4) {
    const copy = buildExplanations('UNKNOWN', [], 'Insufficient Data');
    return {
      analysis_id: analysisId,
      input_type: inputType,
      status: 'insufficient_data',
      risk_score: null,
      risk_level: 'UNKNOWN',
      scam_type: 'Unable to Assess',
      scam_type_hi: 'आकलन करने में असमर्थ',
      red_flags: [],
      explanation: copy.explanation,
      recommended_action: copy.recommended_action,
      disclaimer: HEURISTIC_DISCLAIMER,
      input_preview: normalized,
      processing_ms: Math.max(4, Date.now() - start),
      is_demo_result: isDemoResult,
      created_at: new Date().toISOString(),
    };
  }

  const matchedFlags: RedFlag[] = [];
  const seenCategories = new Set<string>();
  let suggestedSafePay: SafePayCategory | undefined;

  for (const rule of DETECTION_RULES) {
    if (seenCategories.has(rule.category)) continue;

    for (const pattern of rule.patterns) {
      const match = normalized.match(pattern);
      if (match) {
        seenCategories.add(rule.category);
        if (!suggestedSafePay && rule.suggested_safepay) {
          suggestedSafePay = rule.suggested_safepay;
        }
        matchedFlags.push({
          rule_id: rule.id,
          category: rule.category,
          title: rule.title,
          title_hi: rule.title_hi,
          explanation: rule.explanation,
          evidence: match[0].trim(),
          severity: rule.severity,
          points: rule.weight,
        });
        break;
      }
    }
  }

  if (options.extraFlags) {
    for (const extra of options.extraFlags) {
      if (!matchedFlags.some((f) => f.rule_id === extra.rule_id)) {
        matchedFlags.push(extra);
      }
    }
  }

  // Check community reports for domain or UPI matches inside text
  if (options.communityReports && options.communityReports.length > 0) {
    const lowerText = normalized.toLowerCase();
    const matchedReport = options.communityReports.find((report) => {
      const indicator = report.indicator_summary.toLowerCase();
      return indicator.length >= 5 && !indicator.includes('***') && lowerText.includes(indicator);
    });
    if (matchedReport) {
      matchedFlags.push({
        rule_id: 'COMMUNITY_REPORT_MATCH',
        category: 'COMMUNITY',
        title: 'Identifier matches a community-submitted report',
        title_hi: 'यह विवरण समुदाय द्वारा रिपोर्ट किए गए पैटर्न से मेल खाता है',
        explanation: {
          en: `Community members have submitted ${matchedReport.report_count} report(s) mentioning this indicator (Status: ${matchedReport.status.replace('_', ' ')}). Community reports are allegations until reviewed.`,
          hi: `समुदाय के सदस्यों ने इस संकेत के बारे में ${matchedReport.report_count} रिपोर्ट दर्ज की हैं (स्थिति: ${matchedReport.status})। समीक्षा होने तक ये रिपोर्ट केवल आरोप हैं।`,
        },
        evidence: matchedReport.indicator_summary,
        severity: 'MEDIUM',
        points: matchedReport.status === 'confirmed_pattern' ? 20 : 12,
      });
    }
  }

  const rawScore = matchedFlags.reduce((acc, f) => acc + f.points, 0);
  const clampedScore = Math.min(100, Math.max(0, rawScore));
  const riskLevel = classifyRiskLevel(clampedScore);
  const scamCategory = deriveScamCategory(matchedFlags);
  const copy = buildExplanations(riskLevel, matchedFlags, scamCategory.en);

  return {
    analysis_id: analysisId,
    input_type: inputType,
    status: 'completed',
    risk_score: clampedScore,
    risk_level: riskLevel,
    scam_type: scamCategory.en,
    scam_type_hi: scamCategory.hi,
    red_flags: matchedFlags,
    explanation: copy.explanation,
    recommended_action: copy.recommended_action,
    disclaimer: HEURISTIC_DISCLAIMER,
    suggested_safepay_category: suggestedSafePay,
    input_preview: normalized.slice(0, 140),
    processing_ms: Math.max(6, Date.now() - start),
    is_demo_result: isDemoResult,
    created_at: new Date().toISOString(),
  };
}

export function validateUpiIdFormat(upiId: string): boolean {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(upiId.trim());
}

export function analyzeUpiSubmission(
  params: {
    upi_id: string;
    amount?: string;
    note?: string;
    claimed_organisation?: string;
  },
  communityReports: CommunityReport[] = []
): AnalysisResult {
  const start = Date.now();
  const cleanUpi = normalizeText(params.upi_id).toLowerCase();
  const cleanNote = normalizeText(params.note ?? '');
  const cleanOrg = normalizeText(params.claimed_organisation ?? '');
  const extraFlags: RedFlag[] = [];

  if (!validateUpiIdFormat(cleanUpi)) {
    const copy = buildExplanations('UNKNOWN', [], 'Invalid UPI ID');
    return {
      analysis_id: `upi-${Date.now().toString(36)}`,
      input_type: 'upi',
      status: 'insufficient_data',
      risk_score: null,
      risk_level: 'UNKNOWN',
      scam_type: 'Invalid UPI ID Format',
      scam_type_hi: 'अमान्य UPI ID प्रारूप',
      red_flags: [],
      explanation: {
        en: 'The entered UPI ID does not match standard name@handle syntax. Check for typos before assessing.',
        hi: 'दर्ज किया गया UPI ID मानक name@handle प्रारूप से मेल नहीं खाता। कृपया जाँच करें।',
        mr: 'प्रविष्ट केलेला UPI ID मानक name@handle स्वरूपाशी जुळत नाही. मूल्यांकनापूर्वी चूक तपासा.',
        ta: 'உள்ளிடப்பட்ட UPI ID நிலையான name@handle வடிவத்துடன் பொருந்தவில்லை. பிழைகள் உள்ளதா எனச் சரிபார்க்கவும்.',
        bn: 'প্রবেশ করানো UPI ID মানক name@handle ফরম্যাটের সাথে মেলে না। অনুগ্রহ করে বানান যাচাই করুন।',
      },
      recommended_action: copy.recommended_action,
      disclaimer: HEURISTIC_DISCLAIMER,
      processing_ms: Math.max(4, Date.now() - start),
      is_demo_result: true,
      created_at: new Date().toISOString(),
    };
  }

  // Check suspicious VPA handles/keywords
  if (/(?:refund|cashback|helpline|support|kyc|officer|prize|reward|lottery|customs|challan)/i.test(cleanUpi)) {
    extraFlags.push({
      rule_id: 'SUSPICIOUS_VPA_KEYWORD',
      category: 'VPA_SYNTAX',
      title: 'UPI ID contains impersonation or refund-bait keywords',
      title_hi: 'UPI ID में रिफ़ंड या हेल्पलाइन जैसे संदिग्ध शब्द हैं',
      explanation: {
        en: 'Official banks and government utilities rarely use personal-looking UPI handles containing words like "refunddesk", "officer", or "helpline".',
        hi: 'आधिकारिक बैंक या सरकारी सेवाएँ आमतौर पर "refund", "officer" या "helpline" जैसे शब्दों वाले UPI ID का उपयोग नहीं करतीं।',
      },
      evidence: maskVpa(cleanUpi),
      severity: 'HIGH',
      points: 28,
    });
  }

  // Check if user entered a claimed org vs personal VPA pattern
  if (cleanOrg && /\d{6,}/.test(cleanUpi.split('@')[0] ?? '')) {
    extraFlags.push({
      rule_id: 'ORG_PERSONAL_VPA_MISMATCH',
      category: 'IMPERSONATION',
      title: 'Claimed organisation paired with phone-number-style UPI ID',
      title_hi: 'दावा की गई संस्था के साथ व्यक्तिगत मोबाइल-नंबर जैसा UPI ID',
      explanation: {
        en: `You noted the claimed organisation is "${cleanOrg}", but the UPI ID looks like an individual mobile number rather than a verified institutional merchant handle.`,
        hi: `आपने "${cleanOrg}" का उल्लेख किया है, लेकिन यह UPI ID किसी संस्थागत मर्चेंट खाते के बजाय व्यक्तिगत फ़ोन नंबर जैसा दिखता है।`,
      },
      evidence: `${cleanOrg} -> ${maskVpa(cleanUpi)}`,
      severity: 'HIGH',
      points: 25,
    });
  }

  // Community check on UPI ID
  const matchedCommunity = communityReports.find(
    (r) => r.indicator_summary.toLowerCase() === cleanUpi
  );
  if (matchedCommunity) {
    extraFlags.push({
      rule_id: 'COMMUNITY_UPI_REPORT',
      category: 'COMMUNITY',
      title: 'UPI ID appears in community reports (unverified)',
      title_hi: 'यह UPI ID समुदाय की रिपोर्ट में दर्ज है (असत्यापित)',
      explanation: {
        en: `${matchedCommunity.report_count} community report(s) mention this identifier under "${matchedCommunity.category}". Note that SatarkPay cannot verify account ownership.`,
        hi: `समुदाय की ${matchedCommunity.report_count} रिपोर्ट में "${matchedCommunity.category}" के तहत इस UPI ID का उल्लेख है। SatarkPay खाते के स्वामित्व की पुष्टि नहीं कर सकता।`,
      },
      evidence: maskVpa(cleanUpi),
      severity: 'MEDIUM',
      points: matchedCommunity.status === 'confirmed_pattern' ? 24 : 16,
    });
  }

  const combinedText = `${cleanNote} ${cleanOrg}`.trim() || cleanUpi;
  const result = analyzeTextContent(combinedText, {
    inputType: 'upi',
    communityReports,
    extraFlags,
    analysisId: `upi-${Date.now().toString(36)}`,
  });

  // Always append note that SatarkPay does not verify account ownership
  result.explanation = {
    en: `${result.explanation.en} SatarkPay does not perform live bank or UPI account ownership verification.`,
    hi: `${result.explanation.hi} SatarkPay किसी बैंक या UPI खाते के वास्तविक मालिक की लाइव पुष्टि नहीं करता है।`,
    mr: `${result.explanation.mr ?? result.explanation.en} SatarkPay बँक किंवा UPI खात्याच्या मालकीची थेट पडताळणी करत नाही.`,
    ta: `${result.explanation.ta ?? result.explanation.en} SatarkPay வங்கி அல்லது UPI கணக்கு உரிமையை நேரடியாகச் சரிபார்க்காது.`,
    bn: `${result.explanation.bn ?? result.explanation.en} SatarkPay ব্যাংক বা UPI অ্যাকাউন্টের মালিকানা সরাসরি যাচাই করে না।`,
  };
  result.input_preview = `${maskVpa(cleanUpi)}${params.amount ? ` · ₹${params.amount}` : ''}`;
  return result;
}

export function analyzeQrPayload(
  rawPayload: string | null,
  claimIntent: QRClaimIntent,
  communityReports: CommunityReport[] = []
): QRAnalysisResult {
  const start = Date.now();
  if (!rawPayload || !rawPayload.trim()) {
    const unknownAnalysis = analyzeTextContent('', { inputType: 'qr' });
    unknownAnalysis.scam_type = 'No QR Code Detected';
    unknownAnalysis.scam_type_hi = 'कोई QR कोड नहीं मिला';
    return {
      decode_status: 'not_decoded',
      raw_preview_masked: '',
      payload_type: 'unknown',
      payee_vpa: null,
      masked_vpa: null,
      payee_name: null,
      amount: null,
      transaction_note: null,
      direction: 'UNKNOWN',
      claim_intent: claimIntent,
      claim_mismatch: null,
      analysis: unknownAnalysis,
    };
  }

  const trimmed = rawPayload.trim();
  const maskedPreview = maskQrPayload(trimmed);

  // Parse UPI payment URI: upi://pay?pa=...&pn=...&am=...&tn=...
  if (/^upi:\/\/pay\b/i.test(trimmed)) {
    const queryIndex = trimmed.indexOf('?');
    const searchParams = new URLSearchParams(queryIndex >= 0 ? trimmed.slice(queryIndex + 1) : '');
    const pa = searchParams.get('pa')?.trim() || null;
    const pn = searchParams.get('pn')?.trim() || null;
    const am = searchParams.get('am')?.trim() || null;
    const tn = searchParams.get('tn')?.trim() || null;

    const direction: QRPaymentDirection = 'PAYMENT_REQUEST';
    const claimMismatch = claimIntent === 'receive_refund';
    const extraFlags: RedFlag[] = [];

    if (claimMismatch) {
      extraFlags.push({
        rule_id: 'QR_REFUND_CONTRADICTION',
        category: 'REFUND_BAIT',
        title: 'Contradiction: QR encodes a payment request, not a refund',
        title_hi: 'विरोधाभास: यह QR पैसे भेजने (Debit) का अनुरोध है, रिफ़ंड का नहीं',
        explanation: {
          en: 'You indicated the sender claims you will receive a refund, but this QR code uses the "upi://pay" payment-request format which debits money from your account.',
          hi: 'आपने बताया कि संदेश रिफ़ंड मिलने का दावा करता है, लेकिन यह QR कोड "upi://pay" प्रारूप का है जो आपके खाते से पैसे काटने (भुगतान करने) के लिए है।',
        },
        evidence: `Claim: Receive refund vs QR scheme: upi://pay (${pa ? maskVpa(pa) : 'recipient'})`,
        severity: 'HIGH',
        points: 55,
      });
    } else {
      extraFlags.push({
        rule_id: 'QR_OUTGOING_PAYMENT',
        category: 'QR_DIRECTION',
        title: 'QR initiates an outgoing UPI payment (Debit)',
        title_hi: 'यह QR आपके खाते से पैसे भेजने (Debit) की शुरुआत करता है',
        explanation: {
          en: 'Scanning a upi://pay QR always initiates a debit from your account to the recipient shown. Verify the recipient name and amount carefully.',
          hi: 'upi://pay QR कोड स्कैन करने से हमेशा आपके खाते से पैसे कटते हैं। प्राप्तकर्ता का नाम और राशि ध्यान से जाँचें।',
        },
        evidence: pa ? `Payee: ${maskVpa(pa)}${am ? `, Amount: ₹${am}` : ''}` : 'upi://pay intent',
        severity: 'LOW',
        points: 15,
      });
    }

    if (pa && /(?:refund|cashback|officer|helpline|support|prize)/i.test(pa)) {
      extraFlags.push({
        rule_id: 'SUSPICIOUS_QR_VPA',
        category: 'VPA_SYNTAX',
        title: 'QR recipient VPA uses deceptive refund/support wording',
        title_hi: 'QR प्राप्तकर्ता का UPI ID भ्रामक रिफ़ंड या सहायता शब्दों का उपयोग करता है',
        explanation: {
          en: 'The encoded UPI ID contains keywords often used by scammers to impersonate refund desks or support officers.',
          hi: 'इस QR में मौजूद UPI ID में ऐसे शब्द हैं जिनका उपयोग ठग नकली रिफ़ंड डेस्क या अधिकारी बनने के लिए करते हैं।',
        },
        evidence: maskVpa(pa),
        severity: 'HIGH',
        points: 25,
      });
    }

    const textForRules = [pn, tn, pa].filter(Boolean).join(' ') || 'upi payment';
    const analysis = analyzeTextContent(textForRules, {
      inputType: 'qr',
      communityReports,
      extraFlags,
      analysisId: `qr-${Date.now().toString(36)}`,
    });

    if (claimMismatch) {
      analysis.scam_type = 'Refund Claim vs Payment QR Contradiction';
      analysis.scam_type_hi = 'रिफ़ंड दावा बनाम भुगतान QR विरोधाभास';
      analysis.recommended_action = {
        en: 'Do NOT approve or enter your UPI PIN. Scanning this QR will send money out of your account instead of crediting a refund.',
        hi: 'कृपया भुगतान को मंज़ूरी न दें और अपना UPI PIN न डालें। इस QR को स्कैन करने से आपके खाते से पैसे कट जाएंगे, रिफ़ंड नहीं मिलेगा।',
        mr: 'कृपया पेमेंट मान्य करू नका किंवा तुमचा UPI PIN टाकू नका. हा QR स्कॅन केल्यास रिफंड मिळण्याऐवजी तुमच्या खात्यातून पैसे पाठवले जातील.',
        ta: 'அனுமதி அளிக்காதீர்கள் அல்லது உங்கள் UPI PIN-ஐ உள்ளிடாதீர்கள். இந்த QR-ஐ ஸ்கேன் செய்தால் பணம் திரும்ப வராது, உங்கள் கணக்கிலிருந்து பணம் அனுப்பப்படும்.',
        bn: 'অনুমোদন করবেন না বা আপনার UPI PIN দেবেন না। এই QR স্ক্যান করলে রিফান্ডের বদলে আপনার অ্যাকাউন্ট থেকে টাকা চলে যাবে।',
      };
    }

    analysis.processing_ms = Math.max(5, Date.now() - start);
    return {
      decode_status: 'decoded',
      raw_preview_masked: maskedPreview,
      payload_type: 'upi_payment',
      payee_vpa: pa,
      masked_vpa: pa ? maskVpa(pa) : null,
      payee_name: pn,
      amount: am,
      transaction_note: tn,
      direction,
      claim_intent: claimIntent,
      claim_mismatch: claimMismatch,
      analysis,
    };
  }

  // Non-UPI URL QR: do not guess payment direction
  if (/^https?:\/\//i.test(trimmed)) {
    const analysis = analyzeTextContent(trimmed, {
      inputType: 'qr',
      communityReports,
      extraFlags: [
        {
          rule_id: 'QR_NON_PAYMENT_URL',
          category: 'QR_URL',
          title: 'QR points to an external web link rather than a UPI payment',
          title_hi: 'यह QR कोड किसी UPI भुगतान के बजाय बाहरी वेबसाइट लिंक पर ले जाता है',
          explanation: {
            en: 'We could not determine payment direction because this QR contains a website URL. Do not open unfamiliar links from QR codes.',
            hi: 'हम इस QR से भुगतान की दिशा तय नहीं कर सके क्योंकि इसमें एक वेबसाइट लिंक है। अनजान QR लिंक न खोलें।',
          },
          evidence: maskedPreview,
          severity: 'MEDIUM',
          points: 25,
        },
      ],
      analysisId: `qr-${Date.now().toString(36)}`,
    });
    analysis.scam_type = 'External URL in QR (Direction Unknown)';
    analysis.scam_type_hi = 'QR में बाहरी वेब लिंक (दिशा अज्ञात)';
    analysis.processing_ms = Math.max(5, Date.now() - start);

    return {
      decode_status: 'decoded',
      raw_preview_masked: maskedPreview,
      payload_type: 'url',
      payee_vpa: null,
      masked_vpa: null,
      payee_name: null,
      amount: null,
      transaction_note: null,
      direction: 'UNKNOWN',
      claim_intent: claimIntent,
      claim_mismatch: null,
      analysis,
    };
  }

  // Unknown/unstructured payload -> UNKNOWN direction, never guess
  const unknownAnalysis = analyzeTextContent(trimmed, { inputType: 'qr', communityReports });
  unknownAnalysis.risk_level = 'UNKNOWN';
  unknownAnalysis.risk_score = null;
  unknownAnalysis.status = 'unsupported';
  unknownAnalysis.scam_type = 'Unsupported QR Payload (Direction Unknown)';
  unknownAnalysis.scam_type_hi = 'असमर्थित QR डेटा (दिशा अज्ञात)';
  unknownAnalysis.explanation = {
    en: 'The QR decoded into text that does not follow a standard UPI payment format. SatarkPay cannot determine payment direction.',
    hi: 'यह QR मानक UPI भुगतान प्रारूप में नहीं है। SatarkPay इसकी भुगतान दिशा तय नहीं कर सकता।',
    mr: 'हा QR मानक UPI पेमेंट स्वरूपात नाही. SatarkPay पेमेंटची दिशा ठरवू शकत नाही.',
    ta: 'இந்த QR நிலையான UPI கட்டண வடிவத்தில் இல்லை. SatarkPay கட்டணத் திசையைத் தீர்மானிக்க முடியாது.',
    bn: 'এই QR কোডের লেখা মানক UPI পেমেন্ট ফরম্যাটে নেই। SatarkPay পেমেন্টের দিক নির্ধারণ করতে পারছে না।',
  };

  return {
    decode_status: 'decoded',
    raw_preview_masked: maskedPreview,
    payload_type: 'text',
    payee_vpa: null,
    masked_vpa: null,
    payee_name: null,
    amount: null,
    transaction_note: null,
    direction: 'UNKNOWN',
    claim_intent: claimIntent,
    claim_mismatch: null,
    analysis: unknownAnalysis,
  };
}
