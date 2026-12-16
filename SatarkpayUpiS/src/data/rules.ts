import { BilingualText, SafePayCategory, SeverityLevel } from '../types';

export interface DetectionRule {
  id: string;
  category: string;
  weight: number;
  severity: SeverityLevel;
  title: string;
  title_hi: string;
  explanation: BilingualText;
  patterns: RegExp[];
  suggested_safepay?: SafePayCategory;
}

export const DETECTION_RULES: DetectionRule[] = [
  {
    id: 'CREDENTIAL_REQUEST',
    category: 'CREDENTIALS',
    weight: 35,
    severity: 'HIGH',
    title: 'Requests OTP, UPI PIN, or banking credentials',
    title_hi: 'OTP, UPI PIN या बैंकिंग विवरण माँगा जा रहा है',
    explanation: {
      en: 'Legitimate banks, merchants, and government bodies never ask for your UPI PIN, OTP, CVV, or password to receive money or update KYC.',
      hi: 'कोई भी असली बैंक, मर्चेंट या सरकारी संस्था पैसे भेजने या KYC अपडेट करने के लिए कभी आपका UPI PIN, OTP, CVV या पासवर्ड नहीं माँगती।',
    },
    patterns: [
      /\b(?:share|send|enter|provide|verify|confirm)\s+(?:your\s+)?(?:otp|upi\s*pin|pin|cvv|mpin|password|atm\s*pin)\b/i,
      /\b(?:otp|upi\s*pin|mpin)\s+(?:required|needed|to\s+receive|for\s+refund|for\s+kyc)\b/i,
      /\benter\s+pin\s+to\s+(?:receive|claim|credit|get)\b/i,
    ],
    suggested_safepay: 'banking',
  },
  {
    id: 'REMOTE_ACCESS_APP',
    category: 'REMOTE_ACCESS',
    weight: 35,
    severity: 'HIGH',
    title: 'Asks to install screen-sharing or remote access app',
    title_hi: 'स्क्रीन-शेयरिंग या रिमोट एक्सेस ऐप इंस्टॉल करने को कहा गया',
    explanation: {
      en: 'Scammers ask victims to install AnyDesk, TeamViewer, or QuickSupport to view OTPs and control banking apps remotely.',
      hi: 'ठग पीड़ितों से AnyDesk, TeamViewer या QuickSupport जैसे ऐप इंस्टॉल करवाते हैं ताकि वे आपके OTP देख सकें और फ़ोन नियंत्रित कर सकें।',
    },
    patterns: [
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|airdroid)\b/i,
      /\b(?:screen\s*share|remote\s*support|download\s+support\s+apk|\.apk)\b/i,
    ],
    suggested_safepay: 'banking',
  },
  {
    id: 'REFUND_PAYMENT_BAIT',
    category: 'REFUND_BAIT',
    weight: 30,
    severity: 'HIGH',
    title: 'Claims a refund or prize requires scanning a QR or approving a request',
    title_hi: 'रिफ़ंड या इनाम पाने के लिए QR स्कैन या पेमेंट अप्रूव करने का दावा',
    explanation: {
      en: 'You never need to scan a QR code, approve a collect request, or enter a UPI PIN to receive a refund or cashback.',
      hi: 'रिफ़ंड या कैशबैक प्राप्त करने के लिए कभी भी QR कोड स्कैन करने, पेमेंट रिक्वेस्ट अप्रूव करने या UPI PIN डालने की ज़रूरत नहीं होती।',
    },
    patterns: [
      /\b(?:scan|open|approve|pay)\b.{0,45}\b(?:receive|get|claim)\s+(?:your\s+)?(?:refund|cashback|reward|prize|money)\b/i,
      /\b(?:refund|cashback|reward)\b.{0,45}\b(?:scan\s+(?:this\s+)?qr|approve\s+(?:collect|request)|enter\s+upi\s*pin)\b/i,
      /\bcredited\s+(?:after|once)\s+you\s+(?:scan|approve|pay)\b/i,
    ],
  },
  {
    id: 'URGENT_THREAT',
    category: 'URGENCY',
    weight: 20,
    severity: 'MEDIUM',
    title: 'Urgent deadline or threat of service disconnection / account block',
    title_hi: 'बिजली काटने या खाता बंद करने की तत्काल धमकी',
    explanation: {
      en: 'Artificial urgency ("tonight", "within 2 hours", "immediately") is used to make you pay without checking official records.',
      hi: 'तुरंत कार्रवाई करने का दबाव ("आज रात", "2 घंटे में", "तत्काल") इसलिए बनाया जाता है ताकि आप आधिकारिक जाँच किए बिना पैसे भेज दें।',
    },
    patterns: [
      /\b(?:disconnect(?:ed)?|cut\s*off|suspend(?:ed)?|blocked|frozen|deactivat(?:e|ed))\b.{0,35}\b(?:tonight|today|within\s+\d+\s*(?:hrs?|hours?|mins?|minutes?)|immediately|urgent)\b/i,
      /\b(?:tonight|within\s+\d+\s*(?:hrs?|hours?)|final\s+warning|last\s+chance|urgent\s+action)\b.{0,40}\b(?:power|electricity|bill|account|kyc|sim|challan)\b/i,
      /\b(?:electricity|power)\s+(?:connection|supply)\s+(?:will\s+be\s+)?(?:disconnected|cut)\b/i,
    ],
  },
  {
    id: 'SUSPICIOUS_URL',
    category: 'URL_RISK',
    weight: 22,
    severity: 'HIGH',
    title: 'Contains shortened, IP-based, or non-official payment link',
    title_hi: 'संदिग्ध, छोटा किया गया (shortened) या अनौपचारिक लिंक मिला',
    explanation: {
      en: 'Shortened URLs and look-alike web domains hide the real destination and are commonly used in phishing messages.',
      hi: 'छोटे किए गए URL और नकली वेबसाइट डोमेन असली पते को छुपाते हैं और अक्सर फ़िशिंग संदेशों में इस्तेमाल होते हैं।',
    },
    patterns: [
      /\bhttps?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at|is\.gd|goo\.su|ow\.ly)\/[^\s]+/i,
      /\bhttps?:\/\/\d{1,3}(?:\.\d{1,3}){3}[^\s]*/i,
      /\bhttps?:\/\/[a-z0-9.-]*(?:pay|kyc|challan|bill|refund|update|verify|ebill|discom)[a-z0-9.-]*\.(?:xyz|top|tk|ml|ga|cf|gq|click|link|online|site|info|live|shop|in\.net|co\.in)[^\s]*/i,
      /\bhttps?:\/\/(?!.*(?:gov\.in|nic\.in|rbi\.org\.in|npci\.org\.in|bharatbillpay\.com))[a-z0-9.-]*parivahan[a-z0-9.-]*\.[a-z]{2,}[^\s]*/i,
    ],
  },
  {
    id: 'IMPERSONATION_ELECTRICITY',
    category: 'IMPERSONATION',
    weight: 18,
    severity: 'MEDIUM',
    title: 'Claims to be an electricity provider or bill officer',
    title_hi: 'बिजली विभाग या बिल अधिकारी होने का दावा',
    explanation: {
      en: 'Scammers impersonate electricity officers and ask victims to call a personal mobile number or pay via an external link.',
      hi: 'ठग बिजली अधिकारी बनकर व्यक्तिगत मोबाइल नंबर पर कॉल करने या बाहरी लिंक से बिल भरने को कहते हैं।',
    },
    patterns: [
      /\b(?:electricity|power|discom|bijli|mseb|mahavitaran|bescom|bses|tata\s*power|adani\s*electricity)\b.{0,50}\b(?:officer|bill|update|pending|disconnected|helpline|contact)\b/i,
    ],
    suggested_safepay: 'electricity_provider',
  },
  {
    id: 'IMPERSONATION_CHALLAN',
    category: 'IMPERSONATION',
    weight: 18,
    severity: 'MEDIUM',
    title: 'Claims an unpaid traffic challan or court notice',
    title_hi: 'ट्रैफ़िक चालान या कोर्ट नोटिस का दावा',
    explanation: {
      en: 'Fake eChallan messages copy real government wording and attach look-alike links. Even if a real challan exists, verify only on echallan.parivahan.gov.in.',
      hi: 'नकली eChallan संदेश सरकारी भाषा की नकल करते हैं। यदि असली चालान हो भी, तो केवल echallan.parivahan.gov.in पर ही जाँचें।',
    },
    patterns: [
      /\b(?:e-?challan|traffic\s+challan|parivahan|lok\s+adalat|vehicle\s+fine|pending\s+challan)\b/i,
    ],
    suggested_safepay: 'traffic_challan',
  },
  {
    id: 'IMPERSONATION_DELIVERY',
    category: 'IMPERSONATION',
    weight: 16,
    severity: 'MEDIUM',
    title: 'Claims a failed delivery or customs fee for a parcel',
    title_hi: 'पार्सल डिलीवरी या कस्टम शुल्क का दावा',
    explanation: {
      en: 'Messages asking for a small ₹10–₹50 address-update or redelivery fee via an unknown link often harvest payment details.',
      hi: 'अज्ञात लिंक के ज़रिए पता अपडेट या रीडिलीवरी के लिए ₹10–₹50 माँगने वाले संदेश अक्सर भुगतान जानकारी चुराते हैं।',
    },
    patterns: [
      /\b(?:india\s*post|parcel|courier|consignment|delivery|customs)\b.{0,55}\b(?:address\s+incomplete|redelivery|update\s+address|fee|suspended|returned)\b/i,
    ],
    suggested_safepay: 'delivery_services',
  },
  {
    id: 'IMPERSONATION_BANK_KYC',
    category: 'IMPERSONATION',
    weight: 18,
    severity: 'MEDIUM',
    title: 'Claims urgent bank KYC, PAN, or account verification',
    title_hi: 'तत्काल बैंक KYC, PAN या खाता सत्यापन का दावा',
    explanation: {
      en: 'Banks do not suspend accounts via random SMS links or personal mobile numbers asking you to complete KYC immediately.',
      hi: 'बैंक अनजान SMS लिंक या व्यक्तिगत फ़ोन नंबर से तत्काल KYC पूरा करने के लिए खाता बंद करने की धमकी नहीं देते।',
    },
    patterns: [
      /\b(?:kyc|pan\s*card|bank\s*account|net\s*banking|yono|upi\s*id)\b.{0,45}\b(?:expire|blocked|update\s+now|suspended|verify\s+immediately)\b/i,
    ],
    suggested_safepay: 'banking',
  },
  {
    id: 'PERSONAL_CONTACT_ESCALATION',
    category: 'CONTACT_PATTERN',
    weight: 14,
    severity: 'MEDIUM',
    title: 'Directs you to call a personal 10-digit mobile number for resolution',
    title_hi: 'समस्या सुलझाने के लिए व्यक्तिगत 10-अंकीय मोबाइल नंबर पर कॉल करने को कहा गया',
    explanation: {
      en: 'Official utility and banking support centres use verified shortcodes or official portals, not personal mobile numbers in urgent SMS alerts.',
      hi: 'असली बिजली और बैंक सहायता केंद्र ऐसे तत्काल SMS में व्यक्तिगत मोबाइल नंबर पर कॉल करने को नहीं कहते।',
    },
    patterns: [
      /\b(?:call|contact|whatsapp)\s+(?:our\s+)?(?:officer|helpline|support|executive|no\.?|number)?\s*(?:on|at|:)?\s*(?:\+91[\s-]?)?[6-9]\d{9}\b/i,
    ],
  },
];
