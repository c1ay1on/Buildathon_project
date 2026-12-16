import { Language, QRClaimIntent, ReportCategory, SafePayCategory } from '../types';

export interface AppPagesStrings {
  dashboard: {
    title: string;
    subtitle: string;
    demoBannerTitle: string;
    demoBannerBody: string;
    metricsLabel: string;
    totalAnalyses: string;
    totalAnalysesSub: string;
    highRiskDetections: string;
    highRiskDetectionsSub: string;
    suspiciousPatterns: string;
    suspiciousPatternsSub: string;
    communityReports: string;
    communityReportsSub: string;
    quickActions: string;
    actions: Array<{ title: string; desc: string }>;
    recentAnalyses: string;
    recentAnalysesSub: string;
    newCheck: string;
    emptyRecent: string;
    viewReport: string;
    unknownScore: string;
    commonPatterns: string;
    communityTrends: string;
    testSample: string;
    patterns: Array<{ title: string; note: string }>;
    safetyTipTitle: string;
    nextTip: string;
    tips: string[];
  };
  analyze: {
    pageTitle: string;
    pageSubtitle: string;
    tabText: string;
    tabImage: string;
    tabUpi: string;
    checkingProgress: string;
    messageLabel: string;
    charsSuffix: string;
    messagePlaceholder: string;
    loadDemoLabel: string;
    sampleLabels: Record<string, string>;
    emptyTextError: string;
    textFailedError: string;
    analyseMessageBtn: string;
    analysingBtn: string;
    clearBtn: string;
    dragDropTitle: string;
    dragDropSub: string;
    browseFiles: string;
    removeImage: string;
    unsupportedFileError: string;
    fileTooLargeError: string;
    noImageError: string;
    noOcrTextError: string;
    imageFailedError: string;
    ocrLabel: string;
    fillSampleOcr: string;
    ocrHint: string;
    ocrPlaceholder: string;
    analyseScreenshotBtn: string;
    analysingScreenshotBtn: string;
    privacyNote: string;
    upiIntro: string;
    upiSampleBtn: string;
    upiIdLabel: string;
    upiIdPlaceholder: string;
    upiAmountLabel: string;
    upiAmountPlaceholder: string;
    upiNoteLabel: string;
    upiNotePlaceholder: string;
    upiOrgLabel: string;
    upiOrgPlaceholder: string;
    upiDisclaimer: string;
    upiSubmitBtn: string;
    upiCheckingBtn: string;
    upiEmptyError: string;
    upiFormatError: string;
    upiAmountError: string;
  };
  result: {
    pageTitle: string;
    demoSubtitle: string;
    liveSubtitle: string;
    noReportTitle: string;
    noReportSubtitle: string;
    noReportBody: string;
    analyseBtn: string;
    returnDashboard: string;
    backToCheck: string;
    demoCategoryLabel: string;
    categoryLabel: string;
    riskHigh: string;
    riskHighSub: string;
    riskMedium: string;
    riskMediumSub: string;
    riskLow: string;
    riskLowSub: string;
    riskUnknown: string;
    riskUnknownSub: string;
    riskScoreLabel: string;
    scaleLow: string;
    scaleMedium: string;
    scaleHigh: string;
    sevHigh: string;
    sevMedium: string;
    sevLow: string;
    matchedEvidence: string;
    recommendedActionTitle: string;
    verifyInSafePay: string;
    whySuspicious: string;
    redFlagsHeading: string;
    noFlagsText: string;
    analyseAnother: string;
    copyReport: string;
    reportCopied: string;
    reportPattern: string;
  };
  qr: {
    pageTitle: string;
    pageSubtitle: string;
    step1Title: string;
    step1Desc: string;
    useCamera: string;
    stopCamera: string;
    uploadQrImage: string;
    noQrLoaded: string;
    noQrLoadedSub: string;
    step2Label: string;
    claimLabels: Record<QRClaimIntent, string>;
    scanInspectBtn: string;
    inspectingBtn: string;
    clearBtn: string;
    syntheticTitle: string;
    syntheticLabels: Record<string, string>;
    emptyTitle: string;
    emptyBody: string;
    contradictionTitle: string;
    contradictionBody: string;
    decodedInfoTitle: string;
    decodeStatus: string;
    decodedLocally: string;
    notDecoded: string;
    paymentDirection: string;
    dirPaymentRequest: string;
    dirCredit: string;
    dirUnknown: string;
    recipientUpi: string;
    recipientName: string;
    encodedAmount: string;
    notPresent: string;
    notSpecified: string;
    maskedPayload: string;
    verifyOrgBtn: string;
    disclaimer: string;
    errFormat: string;
    errCameraUnavailable: string;
    errCameraDenied: string;
    errAnalyze: string;
    statusDecoded: string;
    statusNotDetected: string;
    statusReady: string;
    statusNoPayload: string;
  };
  safepay: {
    pageTitle: string;
    pageSubtitle: string;
    bannerTitle: string;
    bannerBody: string;
    searchLabel: string;
    searchPlaceholder: string;
    categoryLabel: string;
    categories: Record<SafePayCategory | 'all', string>;
    searchBtn: string;
    noResultsTitle: string;
    noResultsBody: string;
    resetFilters: string;
    curatedEntry: string;
    reviewedPrefix: string;
    officialDomain: string;
    openWebsite: string;
    modalTitle: string;
    modalBodyBefore: string;
    modalBodyAfter: string;
    modalReminder: string;
    cancel: string;
    continueTo: string;
  };
  community: {
    pageTitle: string;
    pageSubtitle: string;
    bannerTitle: string;
    bannerBody: string;
    totalReports: string;
    totalReportsSub: string;
    unverifiedCount: string;
    unverifiedCountSub: string;
    reviewedPatterns: string;
    reviewedPatternsSub: string;
    formTitle: string;
    formSub: string;
    categoryLabel: string;
    upiLabel: string;
    upiPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    domainLabel: string;
    domainPlaceholder: string;
    patternLabel: string;
    patternPlaceholder: string;
    contextLabel: string;
    contextPlaceholder: string;
    consentLabel: string;
    errPattern: string;
    errConsent: string;
    errSubmit: string;
    successMsg: string;
    submitBtn: string;
    submittingBtn: string;
    commonCategories: string;
    weeklyVolume: string;
    weeklyVolumeSub: string;
    recentReportsTitle: string;
    allegationsNote: string;
    colCategoryPattern: string;
    colIndicator: string;
    colStatus: string;
    colReports: string;
    statusConfirmed: string;
    statusUnderReview: string;
    statusRejected: string;
    statusUnverified: string;
    categoryNames: Record<ReportCategory, string>;
  };
}

export const APP_PAGES_STRINGS: Record<Language, AppPagesStrings> = {
  en: {
    dashboard: {
      title: 'Safety Dashboard',
      subtitle: 'Stay informed. Verify before you pay.',
      demoBannerTitle: 'Demo Data',
      demoBannerBody:
        'Metrics and sample recent checks below combine demonstration records with your session checks.',
      metricsLabel: 'Safety metrics',
      totalAnalyses: 'Total Analyses',
      totalAnalysesSub: 'Sample + session checks',
      highRiskDetections: 'High-Risk Detections',
      highRiskDetectionsSub: 'Score 70–100 indicators',
      suspiciousPatterns: 'Suspicious Patterns',
      suspiciousPatternsSub: 'Tracked rule categories',
      communityReports: 'Community Reports',
      communityReportsSub: 'Unverified + reviewed',
      quickActions: 'Quick Actions',
      actions: [
        { title: 'Analyse SMS', desc: 'Paste SMS or WhatsApp text' },
        { title: 'Scan QR', desc: 'Inspect payment direction' },
        { title: 'Check UPI ID', desc: 'Check VPA, amount & note' },
        { title: 'Verify an Organisation', desc: 'Open curated SafePay portals' },
      ],
      recentAnalyses: 'Recent Analyses',
      recentAnalysesSub: 'Demo records and your latest checks',
      newCheck: 'New check',
      emptyRecent: 'No analyses recorded yet. Start by pasting a suspicious message.',
      viewReport: 'View report',
      unknownScore: 'Unknown',
      commonPatterns: 'Common Scam Patterns',
      communityTrends: 'Community trends',
      testSample: 'Test sample',
      patterns: [
        {
          title: 'Fake refund messages',
          note: 'Claims cashback is waiting if you approve a collect request or scan a QR.',
        },
        {
          title: 'Impersonation',
          note: 'Poses as bank KYC staff, police, or utility officers using mobile numbers.',
        },
        {
          title: 'Fake electricity bill notices',
          note: 'Threatens midnight power disconnection unless paid via a shortened URL.',
        },
        {
          title: 'Suspicious payment links',
          note: 'Uses bit.ly or .xyz domains imitating government eChallan or India Post.',
        },
        {
          title: 'Fake delivery requests',
          note: 'Asks for a ₹10–₹50 address update fee to release a supposed parcel.',
        },
      ],
      safetyTipTitle: 'Safety Tip',
      nextTip: 'Next tip',
      tips: [
        'You never need to scan a QR code or enter your UPI PIN to receive a refund or cashback.',
        'Even if an SMS mentions a real electricity bill or traffic challan, open the official portal yourself instead of tapping message links.',
        'Never install screen-sharing apps like AnyDesk or QuickSupport when someone promises to help reverse a failed transaction.',
        'A low risk score only means few known scam indicators were detected—it never guarantees that a sender is genuine.',
      ],
    },
    analyze: {
      pageTitle: 'Check Before You Pay',
      pageSubtitle: 'Paste a suspicious message, upload a screenshot, or inspect a UPI ID.',
      tabText: 'Paste Message',
      tabImage: 'Upload Screenshot',
      tabUpi: 'Check UPI ID',
      checkingProgress: 'Checking for warning signs…',
      messageLabel: 'Suspicious SMS or WhatsApp Message',
      charsSuffix: 'chars',
      messagePlaceholder: 'Paste SMS or WhatsApp message here...',
      loadDemoLabel: 'Load a synthetic demo scenario:',
      sampleLabels: {
        'electricity-disconnect': 'Electricity Disconnection SMS',
        'traffic-challan': 'Fake Traffic eChallan SMS',
        'refund-bait': 'Fake UPI Refund / Cashback Bait',
        'benign-reminder': 'Routine Bill Reminder (Low Indicators)',
      },
      emptyTextError: 'Please paste or type a message before running analysis.',
      textFailedError: 'Analysis could not be completed. Your entered text has been preserved.',
      analyseMessageBtn: 'Analyse Message',
      analysingBtn: 'Analysing…',
      clearBtn: 'Clear',
      dragDropTitle: 'Drag and drop a payment or message screenshot',
      dragDropSub: 'Supported formats: PNG, JPG, JPEG · Max 5 MB',
      browseFiles: 'Browse files',
      removeImage: 'Remove image',
      unsupportedFileError: 'Unsupported file format. Please upload a PNG, JPG, or JPEG screenshot.',
      fileTooLargeError: 'File exceeds 5 MB limit. Please choose a smaller screenshot.',
      noImageError: 'Please upload a PNG or JPG screenshot first.',
      noOcrTextError:
        'No extracted text to inspect. Type or paste the text visible in your screenshot below.',
      imageFailedError: 'Screenshot analysis failed. Please try again.',
      ocrLabel: 'Extracted Screenshot Text (Review & Correct Before Analysis)',
      fillSampleOcr: 'Fill sample extracted text',
      ocrHint:
        'OCR extraction can miss characters on blurry screenshots. Confirm or type the text shown in your screenshot before scoring.',
      ocrPlaceholder: 'Review OCR text or type the message shown in your screenshot...',
      analyseScreenshotBtn: 'Analyse Screenshot Text',
      analysingScreenshotBtn: 'Analysing Screenshot…',
      privacyNote:
        'Never submit OTPs, UPI PINs, passwords, or other sensitive credentials. Remove personal account numbers before submitting if possible.',
      upiIntro: 'Inspect UPI ID syntax, context notes, and matching community reports.',
      upiSampleBtn: 'Fill synthetic demo UPI',
      upiIdLabel: 'UPI ID (VPA)',
      upiIdPlaceholder: 'e.g. merchant@okaxis',
      upiAmountLabel: 'Amount in ₹ (optional)',
      upiAmountPlaceholder: 'e.g. 1500',
      upiNoteLabel: 'Payment Note / Reason (optional)',
      upiNotePlaceholder: 'e.g. Refund verification or pending bill',
      upiOrgLabel: 'Claimed Organisation (optional)',
      upiOrgPlaceholder: 'e.g. Electricity board, Bank, Courier',
      upiDisclaimer: 'Note: SatarkPay does not verify bank account ownership or initiate payments.',
      upiSubmitBtn: 'Check UPI Details',
      upiCheckingBtn: 'Checking UPI details…',
      upiEmptyError: 'Please enter a UPI ID (for example, merchant@okicici).',
      upiFormatError: 'Invalid UPI ID format. Expected format: name@bankhandle.',
      upiAmountError: 'Amount must be a positive number if entered.',
    },
    result: {
      pageTitle: 'Safety Analysis Result',
      demoSubtitle: 'Demonstration rules engine assessment · Heuristic indicator only',
      liveSubtitle: 'Heuristic safety assessment',
      noReportTitle: 'No safety report in this session yet',
      noReportSubtitle: 'No active check selected',
      noReportBody:
        'Submit an SMS, WhatsApp message, screenshot, QR code, or UPI ID to inspect warning indicators.',
      analyseBtn: 'Analyse a Message',
      returnDashboard: 'Return to Dashboard',
      backToCheck: 'Back to Check',
      demoCategoryLabel: 'Demonstration Result · Detected Category',
      categoryLabel: 'Detected Category',
      riskHigh: 'High Risk',
      riskHighSub: 'Strong warning indicators found',
      riskMedium: 'Medium Risk · Suspicious',
      riskMediumSub: 'Verify independently before proceeding',
      riskLow: 'Low Risk · Few Indicators',
      riskLowSub: 'Few known indicators (does not guarantee safety)',
      riskUnknown: 'Unable to Assess',
      riskUnknownSub: 'Insufficient or unsupported data',
      riskScoreLabel: 'Risk Score',
      scaleLow: 'Few indicators',
      scaleMedium: 'Suspicious',
      scaleHigh: 'High risk',
      sevHigh: 'High Severity',
      sevMedium: 'Medium Severity',
      sevLow: 'Low Severity',
      matchedEvidence: 'Matched evidence: ',
      recommendedActionTitle: 'Recommended Next Action',
      verifyInSafePay: 'Verify Independently in SafePay',
      whySuspicious: 'Why does this look suspicious?',
      redFlagsHeading: 'Red Flags Detected',
      noFlagsText:
        'No specific rule patterns matched this submission. Even so, verify the sender independently before making any payment.',
      analyseAnother: 'Analyse Another Message',
      copyReport: 'Copy Safety Report',
      reportCopied: 'Report Copied',
      reportPattern: 'Report This Pattern',
    },
    qr: {
      pageTitle: 'QR Payment Direction Scanner',
      pageSubtitle: 'Decode QR payloads locally and detect receive-vs-pay contradictions.',
      step1Title: '1. Scan or Upload a QR Code',
      step1Desc: 'SatarkPay decodes QR images locally in your browser and never executes payments.',
      useCamera: 'Use Camera',
      stopCamera: 'Stop Camera',
      uploadQrImage: 'Upload QR Image',
      noQrLoaded: 'No QR image loaded yet',
      noQrLoadedSub: 'Upload a QR image or load a synthetic demo QR below.',
      step2Label: '2. What does the sender claim this QR does?',
      claimLabels: {
        receive_refund: 'Message claims I will receive a refund / cashback',
        pay_bill: 'Paying a bill, challan, or merchant order',
        send_money: 'Sending money to a known person',
        other_unsure: 'Other / Not sure what it claims',
      },
      scanInspectBtn: 'Scan & Inspect QR',
      inspectingBtn: 'Inspecting QR…',
      clearBtn: 'Clear',
      syntheticTitle: 'Test with a synthetic demo QR image:',
      syntheticLabels: {
        'qr-refund-trap': 'Synthetic Refund-Trap QR',
        'qr-electricity-bill': 'Synthetic Disconnection QR',
        'qr-non-payment-url': 'Non-Payment URL QR',
      },
      emptyTitle: 'QR Inspection Report Will Appear Here',
      emptyBody:
        'We inspect decoded payment fields, determine payment direction only when reliably encoded, and alert you if a “refund” QR actually asks you to pay.',
      contradictionTitle: 'Contradiction Detected: Refund Claim vs. Payment Request QR',
      contradictionBody:
        'The sender claimed you would receive a refund, but this QR encodes a upi://pay outgoing payment request. Proceeding in a UPI app would debit money from your account.',
      decodedInfoTitle: 'Decoded QR Information',
      decodeStatus: 'Decode Status',
      decodedLocally: 'Decoded locally',
      notDecoded: 'Not decoded',
      paymentDirection: 'Payment Direction',
      dirPaymentRequest: 'Debit / Outgoing Payment Request',
      dirCredit: 'Credit',
      dirUnknown: 'Unknown (Could not be reliably determined)',
      recipientUpi: 'Recipient UPI ID',
      recipientName: 'Recipient Name',
      encodedAmount: 'Encoded Amount',
      notPresent: 'Not present',
      notSpecified: 'Not specified',
      maskedPayload: 'Masked QR Payload',
      verifyOrgBtn: 'Verify Organisation Independently',
      disclaimer:
        'Successfully decoding a QR code does not prove the recipient is legitimate. Never scan a QR code or enter your UPI PIN to receive money.',
      errFormat: 'Please upload a PNG, JPG, or JPEG QR image.',
      errCameraUnavailable:
        'Camera access is unavailable in this browser. Please upload a QR image instead.',
      errCameraDenied:
        'Camera permission denied or no camera device detected. You can upload a QR image or test a synthetic QR sample below.',
      errAnalyze: 'Unable to analyse QR payload right now.',
      statusDecoded: 'QR decoded and inspected. No payment has been initiated.',
      statusNotDetected:
        'No readable QR code detected in the image. Try a clearer image without glare.',
      statusReady: 'QR image loaded and ready. Click "Scan & Inspect QR" to review.',
      statusNoPayload:
        'Image loaded, but no QR payload was found automatically. Try a sharper crop.',
    },
    safepay: {
      pageTitle: 'Verify Before You Trust',
      pageSubtitle:
        'Find independently sourced official destinations for organisations mentioned in payment requests.',
      bannerTitle: 'Important Independent Verification Notice',
      bannerBody:
        'Finding a matching bill or record does not prove that the message you received is genuine. Independently open the official website and verify the details. The entries below belong to a curated sample registry for demonstration.',
      searchLabel: 'Organisation or Portal Search',
      searchPlaceholder: 'e.g. Parivahan, Mahavitaran, RBI, India Post...',
      categoryLabel: 'Organisation Category',
      categories: {
        all: 'All Categories',
        traffic_challan: 'Traffic Challan',
        electricity_provider: 'Electricity Provider',
        banking: 'Banking',
        government_services: 'Government Services',
        delivery_services: 'Delivery Services',
      },
      searchBtn: 'Search',
      noResultsTitle: 'No matching entries in the curated sample registry',
      noResultsBody:
        'Try clearing your search filter or manually navigate to the official website written on your physical bill or bank card.',
      resetFilters: 'Reset filters',
      curatedEntry: 'Sample Curated Entry',
      reviewedPrefix: 'Reviewed',
      officialDomain: 'Official Domain',
      openWebsite: 'Open Official Website',
      modalTitle: 'Confirm Official Destination',
      modalBodyBefore: 'You are about to visit the independently curated destination for',
      modalBodyAfter: 'Always verify the address bar domain before entering details:',
      modalReminder:
        'Reminder: A real bill or challan found here does not prove an SMS link was genuine.',
      cancel: 'Cancel',
      continueTo: 'Continue to',
    },
    community: {
      pageTitle: 'Community Scam Intelligence',
      pageSubtitle: 'Report suspicious patterns and monitor recurring scam trends safely.',
      bannerTitle: 'Unverified Community Signals',
      bannerBody:
        'All community reports are user-submitted allegations and remain labelled as unverified until reviewed by moderators. Do not submit OTPs, UPI PINs, passwords, or private bank details.',
      totalReports: 'Total Community Reports',
      totalReportsSub: 'Demo + session submissions',
      unverifiedCount: 'Unverified / Under Review',
      unverifiedCountSub: 'Pending moderation review',
      reviewedPatterns: 'Reviewed Patterns',
      reviewedPatternsSub: 'Confirmed recurring templates',
      formTitle: 'Report a Suspicious Pattern',
      formSub: 'Help others pause before paying. Never include your UPI PIN, OTP, or bank password.',
      categoryLabel: 'Report Category',
      upiLabel: 'Suspicious UPI ID (optional)',
      upiPlaceholder: 'e.g. refunddesk@okicici (will be masked publicly)',
      phoneLabel: 'Phone Number (optional)',
      phonePlaceholder: 'e.g. 98xxxxxx10',
      domainLabel: 'Suspicious Domain (optional)',
      domainPlaceholder: 'e.g. bit.ly/ebill-pay',
      patternLabel: 'Message Pattern',
      patternPlaceholder:
        'Describe what the message claimed (do not paste personal OTPs or account numbers)...',
      contextLabel: 'Additional Context (optional)',
      contextPlaceholder: 'e.g. Received via WhatsApp claiming refund',
      consentLabel:
        'I confirm this report contains no OTPs, UPI PINs, passwords, or private bank credentials, and I consent to sharing this pattern as an unverified community indicator.',
      errPattern: 'Please describe the suspicious message pattern (at least 8 characters).',
      errConsent: 'Please confirm consent and ensure no sensitive credentials are included.',
      errSubmit: 'Could not submit report right now. Please try again.',
      successMsg:
        'Thanks. Your report has been recorded as unverified and added to the community trends.',
      submitBtn: 'Submit Community Report',
      submittingBtn: 'Submitting report…',
      commonCategories: 'Commonly Reported Categories',
      weeklyVolume: 'Weekly Report Volume',
      weeklyVolumeSub: 'Pattern submission trend',
      recentReportsTitle: 'Recently Reported Patterns',
      allegationsNote: 'Allegations until reviewed',
      colCategoryPattern: 'Category & Pattern',
      colIndicator: 'Indicator (Masked)',
      colStatus: 'Status',
      colReports: 'Reports',
      statusConfirmed: 'Confirmed Pattern',
      statusUnderReview: 'Under Review (Unverified)',
      statusRejected: 'Rejected',
      statusUnverified: 'Unverified Submission',
      categoryNames: {
        'Fake Refund': 'Fake Refund',
        'Electricity Bill Scam': 'Electricity Bill Scam',
        'Traffic Challan Scam': 'Traffic Challan Scam',
        'Bank / KYC Impersonation': 'Bank / KYC Impersonation',
        'Fake Delivery / Parcel': 'Fake Delivery / Parcel',
        'Suspicious QR Payment': 'Suspicious QR Payment',
        Other: 'Other',
      },
    },
  },
  hi: {
    dashboard: {
      title: 'सुरक्षा डैशबोर्ड',
      subtitle: 'सतर्क रहें। भुगतान से पहले जाँच करें।',
      demoBannerTitle: 'डेमो डेटा',
      demoBannerBody:
        'नीचे दिए गए आँकड़े और हालिया जाँचें प्रदर्शन रिकॉर्ड और आपकी सत्र जाँचों को मिलाकर दिखाई गई हैं।',
      metricsLabel: 'सुरक्षा आँकड़े',
      totalAnalyses: 'कुल जाँचें',
      totalAnalysesSub: 'नमूना + सत्र जाँचें',
      highRiskDetections: 'उच्च-जोखिम पहचान',
      highRiskDetectionsSub: 'स्कोर 70–100 संकेत',
      suspiciousPatterns: 'संदिग्ध पैटर्न',
      suspiciousPatternsSub: 'ट्रैक किए गए नियम वर्ग',
      communityReports: 'समुदाय रिपोर्ट',
      communityReportsSub: 'असत्यापित + समीक्षित',
      quickActions: 'त्वरित कार्य',
      actions: [
        { title: 'SMS जाँचें', desc: 'SMS या WhatsApp टेक्स्ट पेस्ट करें' },
        { title: 'QR स्कैन करें', desc: 'भुगतान दिशा की जाँच करें' },
        { title: 'UPI ID जाँचें', desc: 'VPA, राशि और नोट जाँचें' },
        { title: 'संस्था सत्यापित करें', desc: 'SafePay आधिकारिक पोर्टल खोलें' },
      ],
      recentAnalyses: 'हाल की जाँचें',
      recentAnalysesSub: 'डेमो रिकॉर्ड और आपकी ताज़ा जाँचें',
      newCheck: 'नई जाँच',
      emptyRecent: 'अभी तक कोई जाँच दर्ज नहीं है। संदिग्ध संदेश पेस्ट करके शुरू करें।',
      viewReport: 'रिपोर्ट देखें',
      unknownScore: 'अज्ञात',
      commonPatterns: 'आम ठगी के तरीके',
      communityTrends: 'समुदाय रुझान',
      testSample: 'नमूना जाँचें',
      patterns: [
        {
          title: 'नकली रिफ़ंड संदेश',
          note: 'पेमेंट रिक्वेस्ट अप्रूव करने या QR स्कैन करने पर कैशबैक मिलने का दावा।',
        },
        {
          title: 'नकली अधिकारी बनना',
          note: 'मोबाइल नंबर से बैंक KYC स्टाफ़, पुलिस या बिजली अधिकारी बनकर बात करना।',
        },
        {
          title: 'नकली बिजली बिल नोटिस',
          note: 'छोटे लिंक से भुगतान न करने पर रात में बिजली काटने की धमकी।',
        },
        {
          title: 'संदिग्ध भुगतान लिंक',
          note: 'सरकारी eChallan या India Post की नकल करने वाले bit.ly या .xyz डोमेन।',
        },
        {
          title: 'नकली डिलीवरी शुल्क',
          note: 'अटके पार्सल को छुड़ाने के लिए ₹10–₹50 पता अपडेट शुल्क माँगना।',
        },
      ],
      safetyTipTitle: 'सुरक्षा सुझाव',
      nextTip: 'अगला सुझाव',
      tips: [
        'रिफ़ंड या कैशबैक पाने के लिए कभी भी QR कोड स्कैन करने या UPI PIN डालने की ज़रूरत नहीं होती।',
        'भले ही SMS में असली बिजली बिल या चालान का ज़िक्र हो, संदेश के लिंक पर क्लिक करने के बजाय स्वयं आधिकारिक पोर्टल खोलें।',
        'असफल लेनदेन सुधारने के नाम पर कभी भी AnyDesk या QuickSupport जैसे स्क्रीन-शेयरिंग ऐप इंस्टॉल न करें।',
        'कम जोखिम स्कोर का अर्थ केवल इतना है कि कम संकेत मिले—यह किसी भेजने वाले के असली होने की गारंटी नहीं है।',
      ],
    },
    analyze: {
      pageTitle: 'भुगतान से पहले जाँच करें',
      pageSubtitle: 'संदिग्ध संदेश पेस्ट करें, स्क्रीनशॉट अपलोड करें या UPI ID की जाँच करें।',
      tabText: 'संदेश पेस्ट करें',
      tabImage: 'स्क्रीनशॉट अपलोड',
      tabUpi: 'UPI ID जाँचें',
      checkingProgress: 'चेतावनी संकेतों की जाँच हो रही है…',
      messageLabel: 'संदिग्ध SMS या WhatsApp संदेश',
      charsSuffix: 'अक्षर',
      messagePlaceholder: 'SMS या WhatsApp संदेश यहाँ पेस्ट करें...',
      loadDemoLabel: 'सिंथेटिक डेमो उदाहरण लोड करें:',
      sampleLabels: {
        'electricity-disconnect': 'बिजली काटने वाला SMS',
        'traffic-challan': 'नकली ट्रैफ़िक eChallan SMS',
        'refund-bait': 'नकली UPI रिफ़ंड / कैशबैक झाँसा',
        'benign-reminder': 'सामान्य बिल अनुस्मारक (कम संकेत)',
      },
      emptyTextError: 'विश्लेषण चलाने से पहले कृपया संदेश पेस्ट करें या लिखें।',
      textFailedError: 'विश्लेषण पूरा नहीं हो सका। आपका दर्ज टेक्स्ट सुरक्षित रखा गया है।',
      analyseMessageBtn: 'संदेश जाँचें',
      analysingBtn: 'जाँच हो रही है…',
      clearBtn: 'साफ़ करें',
      dragDropTitle: 'भुगतान या संदेश का स्क्रीनशॉट यहाँ खींचें और छोड़ें',
      dragDropSub: 'समर्थित प्रारूप: PNG, JPG, JPEG · अधिकतम 5 MB',
      browseFiles: 'फ़ाइल चुनें',
      removeImage: 'चित्र हटाएँ',
      unsupportedFileError: 'असमर्थित फ़ाइल प्रारूप। कृपया PNG, JPG या JPEG अपलोड करें।',
      fileTooLargeError: 'फ़ाइल 5 MB से बड़ी है। कृपया छोटा स्क्रीनशॉट चुनें।',
      noImageError: 'कृपया पहले PNG या JPG स्क्रीनशॉट अपलोड करें।',
      noOcrTextError: 'जाँचने के लिए कोई टेक्स्ट नहीं है। कृपया स्क्रीनशॉट में दिख रहा टेक्स्ट नीचे लिखें।',
      imageFailedError: 'स्क्रीनशॉट विश्लेषण विफल रहा। कृपया पुनः प्रयास करें।',
      ocrLabel: 'स्क्रीनशॉट से निकाला गया टेक्स्ट (विश्लेषण से पहले जाँचें और सुधारें)',
      fillSampleOcr: 'नमूना टेक्स्ट भरें',
      ocrHint: 'धुंधले स्क्रीनशॉट में OCR से अक्षर छूट सकते हैं। स्कोरिंग से पहले नीचे दिख रहे टेक्स्ट की पुष्टि करें।',
      ocrPlaceholder: 'OCR टेक्स्ट की समीक्षा करें या स्क्रीनशॉट में दिख रहा संदेश लिखें...',
      analyseScreenshotBtn: 'स्क्रीनशॉट टेक्स्ट जाँचें',
      analysingScreenshotBtn: 'स्क्रीनशॉट जाँच हो रही है…',
      privacyNote:
        'कभी भी OTP, UPI PIN, पासवर्ड या संवेदनशील बैंकिंग विवरण न डालें। संभव हो तो व्यक्तिगत खाता संख्या हटा दें।',
      upiIntro: 'UPI ID प्रारूप, भुगतान नोट और समुदाय रिपोर्ट की जाँच करें।',
      upiSampleBtn: 'नमूना UPI भरें',
      upiIdLabel: 'UPI ID (VPA)',
      upiIdPlaceholder: 'जैसे merchant@okaxis',
      upiAmountLabel: 'राशि ₹ में (वैकल्पिक)',
      upiAmountPlaceholder: 'जैसे 1500',
      upiNoteLabel: 'भुगतान नोट / कारण (वैकल्पिक)',
      upiNotePlaceholder: 'जैसे Refund verification या pending bill',
      upiOrgLabel: 'दावा की गई संस्था (वैकल्पिक)',
      upiOrgPlaceholder: 'जैसे बिजली बोर्ड, बैंक, कूरियर',
      upiDisclaimer: 'नोट: SatarkPay बैंक खाते के स्वामित्व की पुष्टि नहीं करता और न ही भुगतान शुरू करता है।',
      upiSubmitBtn: 'UPI विवरण जाँचें',
      upiCheckingBtn: 'UPI विवरण जाँचे जा रहे हैं…',
      upiEmptyError: 'कृपया UPI ID दर्ज करें (उदाहरण: merchant@okicici)।',
      upiFormatError: 'अमान्य UPI ID प्रारूप। अपेक्षित प्रारूप: name@bankhandle।',
      upiAmountError: 'राशि दर्ज करने पर वह धनात्मक संख्या होनी चाहिए।',
    },
    result: {
      pageTitle: 'सुरक्षा विश्लेषण परिणाम',
      demoSubtitle: 'डेमो नियम इंजन आकलन · केवल अनुमानित संकेत',
      liveSubtitle: 'अनुमानित सुरक्षा आकलन',
      noReportTitle: 'इस सत्र में अभी कोई सुरक्षा रिपोर्ट नहीं है',
      noReportSubtitle: 'कोई सक्रिय जाँच चयनित नहीं',
      noReportBody: 'चेतावनी संकेत देखने के लिए SMS, WhatsApp संदेश, स्क्रीनशॉट, QR कोड या UPI ID जमा करें।',
      analyseBtn: 'संदेश जाँचें',
      returnDashboard: 'डैशबोर्ड पर लौटें',
      backToCheck: 'वापस जाएँ',
      demoCategoryLabel: 'डेमो विश्लेषण परिणाम · पहचानी गई श्रेणी',
      categoryLabel: 'पहचानी गई श्रेणी',
      riskHigh: 'उच्च जोखिम',
      riskHighSub: 'गंभीर चेतावनी संकेत मिले',
      riskMedium: 'मध्यम जोखिम · संदिग्ध',
      riskMediumSub: 'आगे बढ़ने से पहले स्वतंत्र जाँच करें',
      riskLow: 'कम जोखिम · कम संकेत',
      riskLowSub: 'कम संकेत मिले (यह सुरक्षा की गारंटी नहीं है)',
      riskUnknown: 'आकलन करने में असमर्थ',
      riskUnknownSub: 'पर्याप्त या समर्थित डेटा नहीं मिला',
      riskScoreLabel: 'जोखिम स्कोर',
      scaleLow: 'कम संकेत',
      scaleMedium: 'संदिग्ध',
      scaleHigh: 'उच्च जोखिम',
      sevHigh: 'उच्च गंभीरता',
      sevMedium: 'मध्यम गंभीरता',
      sevLow: 'कम गंभीरता',
      matchedEvidence: 'मिला प्रमाण: ',
      recommendedActionTitle: 'सुझाया गया अगला कदम',
      verifyInSafePay: 'SafePay में स्वतंत्र रूप से जाँच करें',
      whySuspicious: 'यह संदिग्ध क्यों लग रहा है?',
      redFlagsHeading: 'मिले चेतावनी संकेत',
      noFlagsText:
        'कोई विशिष्ट नियम संकेत नहीं मिला। फिर भी, किसी भी भुगतान से पहले भेजने वाले की स्वतंत्र जाँच करें।',
      analyseAnother: 'दूसरा संदेश जाँचें',
      copyReport: 'सुरक्षा रिपोर्ट कॉपी करें',
      reportCopied: 'रिपोर्ट कॉपी हो गई',
      reportPattern: 'इस पैटर्न की रिपोर्ट करें',
    },
    qr: {
      pageTitle: 'QR भुगतान दिशा स्कैनर',
      pageSubtitle: 'QR डेटा को स्थानीय रूप से डिकोड करें और रिफ़ंड बनाम भुगतान विरोधाभास पकड़ें।',
      step1Title: '1. QR कोड स्कैन या अपलोड करें',
      step1Desc: 'SatarkPay आपके ब्राउज़र में ही QR चित्र डिकोड करता है और कभी भुगतान शुरू नहीं करता।',
      useCamera: 'कैमरा उपयोग करें',
      stopCamera: 'कैमरा बंद करें',
      uploadQrImage: 'QR चित्र अपलोड करें',
      noQrLoaded: 'अभी कोई QR चित्र लोड नहीं है',
      noQrLoadedSub: 'QR चित्र अपलोड करें या नीचे से नमूना QR चुनें।',
      step2Label: '2. भेजने वाले के अनुसार यह QR क्या करता है?',
      claimLabels: {
        receive_refund: 'संदेश का दावा है कि मुझे रिफ़ंड / कैशबैक मिलेगा',
        pay_bill: 'बिल, चालान या मर्चेंट ऑर्डर का भुगतान',
        send_money: 'किसी परिचित को पैसे भेजना',
        other_unsure: 'अन्य / पक्का नहीं पता',
      },
      scanInspectBtn: 'QR स्कैन और जाँच करें',
      inspectingBtn: 'QR की जाँच हो रही है…',
      clearBtn: 'साफ़ करें',
      syntheticTitle: 'सिंथेटिक डेमो QR चित्र से परीक्षण करें:',
      syntheticLabels: {
        'qr-refund-trap': 'नकली रिफ़ंड-ट्रैप QR',
        'qr-electricity-bill': 'नकली बिजली कनेक्शन QR',
        'qr-non-payment-url': 'गैर-भुगतान URL QR',
      },
      emptyTitle: 'QR निरीक्षण रिपोर्ट यहाँ दिखाई देगी',
      emptyBody:
        'हम डिकोड किए गए भुगतान फ़ील्ड जाँचते हैं, केवल विश्वसनीय जानकारी होने पर दिशा तय करते हैं और नकली रिफ़ंड QR पर चेतावनी देते हैं।',
      contradictionTitle: 'विरोधाभास मिला: रिफ़ंड दावा बनाम भुगतान अनुरोध QR',
      contradictionBody:
        'भेजने वाले ने रिफ़ंड मिलने का दावा किया है, लेकिन यह QR upi://pay भुगतान अनुरोध है। UPI ऐप में आगे बढ़ने पर आपके खाते से पैसे कट जाएंगे।',
      decodedInfoTitle: 'डिकोड की गई QR जानकारी',
      decodeStatus: 'डिकोड स्थिति',
      decodedLocally: 'स्थानीय रूप से डिकोड',
      notDecoded: 'डिकोड नहीं हुआ',
      paymentDirection: 'भुगतान दिशा',
      dirPaymentRequest: 'डेबिट / पैसे भेजने का अनुरोध',
      dirCredit: 'क्रेडिट',
      dirUnknown: 'अज्ञात (विश्वसनीय रूप से तय नहीं हो सका)',
      recipientUpi: 'प्राप्तकर्ता UPI ID',
      recipientName: 'प्राप्तकर्ता नाम',
      encodedAmount: 'दर्ज राशि',
      notPresent: 'उपलब्ध नहीं',
      notSpecified: 'निर्दिष्ट नहीं',
      maskedPayload: 'मास्क किया गया QR डेटा',
      verifyOrgBtn: 'संस्था को स्वतंत्र रूप से सत्यापित करें',
      disclaimer:
        'QR कोड का डिकोड होना प्राप्तकर्ता के असली होने का प्रमाण नहीं है। पैसे पाने के लिए कभी भी QR स्कैन न करें या UPI PIN न डालें।',
      errFormat: 'कृपया PNG, JPG या JPEG QR चित्र अपलोड करें।',
      errCameraUnavailable: 'इस ब्राउज़र में कैमरा उपलब्ध नहीं है। कृपया QR चित्र अपलोड करें।',
      errCameraDenied:
        'कैमरा अनुमति अस्वीकृत या कैमरा नहीं मिला। आप QR चित्र अपलोड कर सकते हैं या नीचे नमूना चुन सकते हैं।',
      errAnalyze: 'अभी QR डेटा का विश्लेषण नहीं हो पा रहा है।',
      statusDecoded: 'QR डिकोड और जाँच पूर्ण। कोई भुगतान शुरू नहीं किया गया।',
      statusNotDetected: 'चित्र में कोई पठनीय QR कोड नहीं मिला। बिना चमक वाला स्पष्ट चित्र चुनें।',
      statusReady: 'QR चित्र लोड हो गया। समीक्षा के लिए "QR स्कैन और जाँच करें" दबाएँ।',
      statusNoPayload: 'चित्र लोड हुआ, लेकिन स्वचालित रूप से कोई QR डेटा नहीं मिला।',
    },
    safepay: {
      pageTitle: 'भरोसा करने से पहले जाँच करें',
      pageSubtitle: 'भुगतान अनुरोधों में उल्लिखित संस्थाओं के आधिकारिक वेब पते स्वतंत्र रूप से खोजें।',
      bannerTitle: 'महत्वपूर्ण स्वतंत्र सत्यापन सूचना',
      bannerBody:
        'आधिकारिक पोर्टल पर असली बिल या रिकॉर्ड मिलना यह साबित नहीं करता कि आपको मिला संदेश असली है। आधिकारिक वेबसाइट स्वयं खोलकर पुष्टि करें। नीचे दिए गए पते प्रदर्शन के लिए क्यूरेटेड निर्देशिका से हैं।',
      searchLabel: 'संस्था या पोर्टल खोजें',
      searchPlaceholder: 'जैसे Parivahan, Mahavitaran, RBI, India Post...',
      categoryLabel: 'संस्था श्रेणी',
      categories: {
        all: 'सभी श्रेणियाँ',
        traffic_challan: 'ट्रैफ़िक चालान',
        electricity_provider: 'बिजली प्रदाता',
        banking: 'बैंकिंग',
        government_services: 'सरकारी सेवाएँ',
        delivery_services: 'डिलीवरी सेवाएँ',
      },
      searchBtn: 'खोजें',
      noResultsTitle: 'क्यूरेटेड निर्देशिका में कोई मेल नहीं मिला',
      noResultsBody:
        'फ़िल्टर साफ़ करें या अपने वास्तविक बिल या बैंक कार्ड पर लिखी आधिकारिक वेबसाइट पर स्वयं जाएँ।',
      resetFilters: 'फ़िल्टर रीसेट करें',
      curatedEntry: 'क्यूरेटेड प्रविष्टि',
      reviewedPrefix: 'समीक्षित',
      officialDomain: 'आधिकारिक डोमेन',
      openWebsite: 'आधिकारिक वेबसाइट खोलें',
      modalTitle: 'आधिकारिक गंतव्य की पुष्टि करें',
      modalBodyBefore: 'आप स्वतंत्र रूप से क्यूरेटेड आधिकारिक वेबसाइट पर जाने वाले हैं:',
      modalBodyAfter: 'विवरण दर्ज करने से पहले ब्राउज़र एड्रेस बार में डोमेन की पुष्टि ज़रूर करें:',
      modalReminder: 'याद रखें: यहाँ असली बिल मिलने से किसी SMS का लिंक असली साबित नहीं होता।',
      cancel: 'रद्द करें',
      continueTo: 'आगे जाएँ:',
    },
    community: {
      pageTitle: 'समुदाय ठगी जानकारी',
      pageSubtitle: 'संदिग्ध पैटर्न की रिपोर्ट करें और बार-बार आने वाले ठगी रुझानों को सुरक्षित रूप से देखें।',
      bannerTitle: 'असत्यापित समुदाय संकेत',
      bannerBody:
        'सभी समुदाय रिपोर्ट उपयोगकर्ताओं द्वारा भेजे गए आरोप हैं और मॉडरेटर समीक्षा तक असत्यापित रहती हैं। OTP, UPI PIN, पासवर्ड या निजी बैंक विवरण कभी न भेजें।',
      totalReports: 'कुल समुदाय रिपोर्ट',
      totalReportsSub: 'डेमो + सत्र सबमिशन',
      unverifiedCount: 'असत्यापित / समीक्षाधीन',
      unverifiedCountSub: 'समीक्षा प्रतीक्षारत',
      reviewedPatterns: 'समीक्षित पैटर्न',
      reviewedPatternsSub: 'पुष्ट आवर्ती पैटर्न',
      formTitle: 'संदिग्ध पैटर्न की रिपोर्ट करें',
      formSub: 'भुगतान से पहले दूसरों को रुकने में मदद करें। अपना UPI PIN, OTP या पासवर्ड कभी न लिखें।',
      categoryLabel: 'रिपोर्ट श्रेणी',
      upiLabel: 'संदिग्ध UPI ID (वैकल्पिक)',
      upiPlaceholder: 'जैसे refunddesk@okicici (सार्वजनिक रूप से मास्क रहेगा)',
      phoneLabel: 'फ़ोन नंबर (वैकल्पिक)',
      phonePlaceholder: 'जैसे 98xxxxxx10',
      domainLabel: 'संदिग्ध डोमेन (वैकल्पिक)',
      domainPlaceholder: 'जैसे bit.ly/ebill-pay',
      patternLabel: 'संदेश पैटर्न',
      patternPlaceholder: 'बताएँ संदेश ने क्या दावा किया (निजी OTP या खाता संख्या न लिखें)...',
      contextLabel: 'अतिरिक्त संदर्भ (वैकल्पिक)',
      contextPlaceholder: 'जैसे WhatsApp पर रिफ़ंड के नाम पर प्राप्त हुआ',
      consentLabel:
        'मैं पुष्टि करता/करती हूँ कि इस रिपोर्ट में कोई OTP, UPI PIN, पासवर्ड या निजी बैंकिंग विवरण नहीं है, और मैं इसे असत्यापित समुदाय संकेत के रूप में साझा करने की सहमति देता/देती हूँ।',
      errPattern: 'कृपया संदिग्ध संदेश पैटर्न का कम से कम 8 अक्षरों में वर्णन करें।',
      errConsent: 'कृपया सहमति की पुष्टि करें और सुनिश्चित करें कि कोई संवेदनशील विवरण शामिल नहीं है।',
      errSubmit: 'अभी रिपोर्ट सबमिट नहीं हो सकी। कृपया पुनः प्रयास करें।',
      successMsg: 'धन्यवाद। आपकी रिपोर्ट असत्यापित के रूप में दर्ज कर समुदाय रुझानों में जोड़ दी गई है।',
      submitBtn: 'समुदाय रिपोर्ट सबमिट करें',
      submittingBtn: 'रिपोर्ट भेजी जा रही है…',
      commonCategories: 'अधिक रिपोर्ट की गई श्रेणियाँ',
      weeklyVolume: 'साप्ताहिक रिपोर्ट संख्या',
      weeklyVolumeSub: 'पैटर्न सबमिशन रुझान',
      recentReportsTitle: 'हाल ही में रिपोर्ट किए गए पैटर्न',
      allegationsNote: 'समीक्षा तक केवल आरोप',
      colCategoryPattern: 'श्रेणी और पैटर्न',
      colIndicator: 'संकेत (मास्क किया गया)',
      colStatus: 'स्थिति',
      colReports: 'रिपोर्ट',
      statusConfirmed: 'पुष्ट पैटर्न',
      statusUnderReview: 'समीक्षाधीन (असत्यापित)',
      statusRejected: 'अस्वीकृत',
      statusUnverified: 'असत्यापित सबमिशन',
      categoryNames: {
        'Fake Refund': 'नकली रिफ़ंड',
        'Electricity Bill Scam': 'बिजली बिल घोटाला',
        'Traffic Challan Scam': 'ट्रैफ़िक चालान घोटाला',
        'Bank / KYC Impersonation': 'बैंक / KYC नकल',
        'Fake Delivery / Parcel': 'नकली डिलीवरी / पार्सल',
        'Suspicious QR Payment': 'संदिग्ध QR भुगतान',
        Other: 'अन्य',
      },
    },
  },
  mr: {
    dashboard: {
      title: 'सुरक्षा डॅशबोर्ड',
      subtitle: 'सतर्क रहा. पेमेंट करण्यापूर्वी तपासा.',
      demoBannerTitle: 'डेमो डेटा',
      demoBannerBody:
        'खालील आकडेवारी आणि अलीकडील तपासण्या नमुना नोंदी आणि तुमच्या सत्रातील तपासण्या एकत्रित दाखवतात.',
      metricsLabel: 'सुरक्षा आकडेवारी',
      totalAnalyses: 'एकूण तपासण्या',
      totalAnalysesSub: 'नमुना + सत्र तपासण्या',
      highRiskDetections: 'उच्च-धोका ओळख',
      highRiskDetectionsSub: 'गुण ७०–१०० संकेत',
      suspiciousPatterns: 'संशयास्पद नमुने',
      suspiciousPatternsSub: 'ट्रॅक केलेले नियम प्रकार',
      communityReports: 'समुदाय अहवाल',
      communityReportsSub: 'अप्रमाणित + समीक्षित',
      quickActions: 'जलद कृती',
      actions: [
        { title: 'SMS तपासा', desc: 'SMS किंवा WhatsApp मजकूर पेस्ट करा' },
        { title: 'QR स्कॅन करा', desc: 'पेमेंट दिशा तपासा' },
        { title: 'UPI ID तपासा', desc: 'VPA, रक्कम आणि टीप तपासा' },
        { title: 'संस्था पडताळा', desc: 'SafePay अधिकृत पोर्टल उघडा' },
      ],
      recentAnalyses: 'अलीकडील तपासण्या',
      recentAnalysesSub: 'डेमो नोंदी आणि तुमच्या ताज्या तपासण्या',
      newCheck: 'नवीन तपासणी',
      emptyRecent: 'अद्याप कोणतीही तपासणी नोंदलेली नाही. संशयास्पद संदेश पेस्ट करून सुरुवात करा.',
      viewReport: 'अहवाल पहा',
      unknownScore: 'अज्ञात',
      commonPatterns: 'सामान्य फसवणूक प्रकार',
      communityTrends: 'समुदाय कल',
      testSample: 'नमुना तपासा',
      patterns: [
        {
          title: 'बनावट रिफंड संदेश',
          note: 'पेमेंट विनंती मान्य केल्यास किंवा QR स्कॅन केल्यास कॅशबॅक मिळेल असा दावा.',
        },
        {
          title: 'बनावट अधिकारी तोतयागिरी',
          note: 'मोबाईल क्रमांकावरून बँक KYC कर्मचारी, पोलीस किंवा वीज अधिकारी असल्याचे सांगणे.',
        },
        {
          title: 'बनावट वीज बिल नोटीस',
          note: 'लहान लिंकवरून पैसे न भरल्यास रात्री वीज तोडण्याची धमकी.',
        },
        {
          title: 'संशयास्पद पेमेंट लिंक',
          note: 'सरकारी eChallan किंवा India Post ची नक्कल करणारी bit.ly किंवा .xyz डोमेन.',
        },
        {
          title: 'बनावट डिलिव्हरी शुल्क',
          note: 'अडकलेल्या पार्सलसाठी ₹१०–₹५० पत्ता अद्यतन शुल्क मागणे.',
        },
      ],
      safetyTipTitle: 'सुरक्षा सूचना',
      nextTip: 'पुढील सूचना',
      tips: [
        'रिफंड किंवा कॅशबॅक मिळवण्यासाठी कधीही QR कोड स्कॅन करण्याची किंवा UPI PIN टाकण्याची गरज नसते.',
        'SMS मध्ये खरे वीज बिल किंवा चालान नमूद असले तरी लिंकवर क्लिक करण्याऐवजी स्वतः अधिकृत पोर्टल उघडा.',
        'अयशस्वी व्यवहार दुरुस्त करण्याच्या नावाखाली AnyDesk किंवा QuickSupport सारखे स्क्रीन-शेअरिंग अ‍ॅप्स कधीही इन्स्टॉल करू नका.',
        'कमी धोका गुण म्हणजे फक्त कमी ज्ञात संकेत आढळले—ते पाठवणारा खरा असल्याची हमी देत नाही.',
      ],
    },
    analyze: {
      pageTitle: 'पेमेंट करण्यापूर्वी तपासा',
      pageSubtitle: 'संशयास्पद संदेश पेस्ट करा, स्क्रीनशॉट अपलोड करा किंवा UPI ID तपासा.',
      tabText: 'संदेश पेस्ट करा',
      tabImage: 'स्क्रीनशॉट अपलोड',
      tabUpi: 'UPI ID तपासा',
      checkingProgress: 'धोक्याचे संकेत तपासत आहे…',
      messageLabel: 'संशयास्पद SMS किंवा WhatsApp संदेश',
      charsSuffix: 'अक्षरे',
      messagePlaceholder: 'SMS किंवा WhatsApp संदेश येथे पेस्ट करा...',
      loadDemoLabel: 'सिंथेटिक डेमो नमुना निवडा:',
      sampleLabels: {
        'electricity-disconnect': 'वीज तोडण्याचा SMS',
        'traffic-challan': 'बनावट ट्रॅफिक eChallan SMS',
        'refund-bait': 'बनावट UPI रिफंड / कॅशबॅक आमिष',
        'benign-reminder': 'नियमित बिल स्मरणपत्र (कमी संकेत)',
      },
      emptyTextError: 'विश्लेषण सुरू करण्यापूर्वी कृपया संदेश पेस्ट किंवा टाइप करा.',
      textFailedError: 'विश्लेषण पूर्ण होऊ शकले नाही. तुमचा मजकूर सुरक्षित आहे.',
      analyseMessageBtn: 'संदेश तपासा',
      analysingBtn: 'तपासत आहे…',
      clearBtn: 'साफ करा',
      dragDropTitle: 'पेमेंट किंवा संदेशाचा स्क्रीनशॉट येथे ड्रॅग करून सोडा',
      dragDropSub: 'समर्थित प्रकार: PNG, JPG, JPEG · कमाल ५ MB',
      browseFiles: 'फाइल निवडा',
      removeImage: 'प्रतिमा काढा',
      unsupportedFileError: 'असमर्थित फाइल प्रकार. कृपया PNG, JPG किंवा JPEG अपलोड करा.',
      fileTooLargeError: 'फाइल ५ MB पेक्षा मोठी आहे. कृपया लहान स्क्रीनशॉट निवडा.',
      noImageError: 'कृपया प्रथम PNG किंवा JPG स्क्रीनशॉट अपलोड करा.',
      noOcrTextError: 'तपासण्यासाठी कोणताही मजकूर नाही. स्क्रीनशॉटमधील मजकूर खाली लिहा.',
      imageFailedError: 'स्क्रीनशॉट विश्लेषण अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा.',
      ocrLabel: 'स्क्रीनशॉटमधून काढलेला मजकूर (विश्लेषणापूर्वी तपासा व दुरुस्त करा)',
      fillSampleOcr: 'नमुना मजकूर भरा',
      ocrHint: 'अस्पष्ट स्क्रीनशॉटमध्ये OCR काही अक्षरे चुकवू शकते. तपासणीपूर्वी खालील मजकूर तपासा.',
      ocrPlaceholder: 'OCR मजकूर तपासा किंवा स्क्रीनशॉटमधील संदेश लिहा...',
      analyseScreenshotBtn: 'स्क्रीनशॉट मजकूर तपासा',
      analysingScreenshotBtn: 'स्क्रीनशॉट तपासत आहे…',
      privacyNote:
        'कधीही OTP, UPI PIN, पासवर्ड किंवा गोपनीय बँकिंग माहिती देऊ नका. शक्य असल्यास वैयक्तिक खाते क्रमांक काढा.',
      upiIntro: 'UPI ID रचना, पेमेंट टीप आणि समुदाय अहवाल तपासा.',
      upiSampleBtn: 'नमुना UPI भरा',
      upiIdLabel: 'UPI ID (VPA)',
      upiIdPlaceholder: 'उदा. merchant@okaxis',
      upiAmountLabel: 'रक्कम ₹ मध्ये (ऐच्छिक)',
      upiAmountPlaceholder: 'उदा. 1500',
      upiNoteLabel: 'पेमेंट टीप / कारण (ऐच्छिक)',
      upiNotePlaceholder: 'उदा. Refund verification किंवा pending bill',
      upiOrgLabel: 'दावा केलेली संस्था (ऐच्छिक)',
      upiOrgPlaceholder: 'उदा. वीज मंडळ, बँक, कुरिअर',
      upiDisclaimer: 'टीप: SatarkPay बँक खात्याच्या मालकीची खात्री करत नाही किंवा पेमेंट सुरू करत नाही.',
      upiSubmitBtn: 'UPI तपशील तपासा',
      upiCheckingBtn: 'UPI तपशील तपासत आहे…',
      upiEmptyError: 'कृपया UPI ID प्रविष्ट करा (उदा. merchant@okicici).',
      upiFormatError: 'अवैध UPI ID स्वरूप. अपेक्षित स्वरूप: name@bankhandle.',
      upiAmountError: 'रक्कम दिल्यास ती धनात्मक संख्या असावी.',
    },
    result: {
      pageTitle: 'सुरक्षा विश्लेषण निकाल',
      demoSubtitle: 'डेमो नियम इंजिन मूल्यांकन · केवळ मार्गदर्शक संकेत',
      liveSubtitle: 'मार्गदर्शक सुरक्षा मूल्यांकन',
      noReportTitle: 'या सत्रात अद्याप कोणताही सुरक्षा अहवाल नाही',
      noReportSubtitle: 'सक्रिय तपासणी निवडलेली नाही',
      noReportBody: 'धोक्याचे संकेत पाहण्यासाठी SMS, WhatsApp संदेश, स्क्रीनशॉट, QR कोड किंवा UPI ID द्या.',
      analyseBtn: 'संदेश तपासा',
      returnDashboard: 'डॅशबोर्डवर परत जा',
      backToCheck: 'मागे जा',
      demoCategoryLabel: 'डेमो निकाल · ओळखलेला प्रकार',
      categoryLabel: 'ओळखलेला प्रकार',
      riskHigh: 'उच्च धोका',
      riskHighSub: 'गंभीर धोक्याचे संकेत आढळले',
      riskMedium: 'मध्यम धोका · संशयास्पद',
      riskMediumSub: 'पुढे जाण्यापूर्वी स्वतंत्र पडताळणी करा',
      riskLow: 'कमी धोका · मोजके संकेत',
      riskLowSub: 'कमी संकेत आढळले (ही सुरक्षिततेची हमी नाही)',
      riskUnknown: 'मूल्यांकन करणे अशक्य',
      riskUnknownSub: 'पुरेसा किंवा समर्थित डेटा आढळला नाही',
      riskScoreLabel: 'धोका गुण',
      scaleLow: 'कमी संकेत',
      scaleMedium: 'संशयास्पद',
      scaleHigh: 'उच्च धोका',
      sevHigh: 'उच्च तीव्रता',
      sevMedium: 'मध्यम तीव्रता',
      sevLow: 'कमी तीव्रता',
      matchedEvidence: 'जुळलेला पुरावा: ',
      recommendedActionTitle: 'सुचवलेले पुढील पाऊल',
      verifyInSafePay: 'SafePay मध्ये स्वतंत्रपणे पडताळा',
      whySuspicious: 'हा संदेश संशयास्पद का वाटतो?',
      redFlagsHeading: 'आढळलेले धोक्याचे संकेत',
      noFlagsText:
        'कोणतेही विशिष्ट नियम संकेत आढळले नाहीत. तरीही पेमेंट करण्यापूर्वी पाठवणाऱ्याची स्वतंत्रपणे खात्री करा.',
      analyseAnother: 'दुसरा संदेश तपासा',
      copyReport: 'सुरक्षा अहवाल कॉपी करा',
      reportCopied: 'अहवाल कॉपी झाला',
      reportPattern: 'या नमुन्याची तक्रार नोंदवा',
    },
    qr: {
      pageTitle: 'QR पेमेंट दिशा स्कॅनर',
      pageSubtitle: 'QR डेटा स्थानिकरीत्या डिकोड करा आणि रिफंड विरुद्ध पेमेंट विसंगती ओळखा.',
      step1Title: '१. QR कोड स्कॅन किंवा अपलोड करा',
      step1Desc: 'SatarkPay तुमच्या ब्राउझरमध्ये QR प्रतिमा डिकोड करते आणि कधीही पेमेंट करत नाही.',
      useCamera: 'कॅमेरा वापरा',
      stopCamera: 'कॅमेरा बंद करा',
      uploadQrImage: 'QR प्रतिमा अपलोड करा',
      noQrLoaded: 'अद्याप कोणतीही QR प्रतिमा लोड केलेली नाही',
      noQrLoadedSub: 'QR प्रतिमा अपलोड करा किंवा खालील नमुना QR निवडा.',
      step2Label: '२. पाठवणाऱ्याच्या मते हा QR कोड काय करतो?',
      claimLabels: {
        receive_refund: 'संदेशाचा दावा आहे की मला रिफंड / कॅशबॅक मिळेल',
        pay_bill: 'बिल, चलान किंवा दुकानदाराचे पेमेंट करणे',
        send_money: 'ओळखीच्या व्यक्तीला पैसे पाठवणे',
        other_unsure: 'इतर / खात्री नाही',
      },
      scanInspectBtn: 'QR स्कॅन व तपासणी करा',
      inspectingBtn: 'QR तपासत आहे…',
      clearBtn: 'साफ करा',
      syntheticTitle: 'सिंथेटिक डेमो QR प्रतिमेवर चाचणी करा:',
      syntheticLabels: {
        'qr-refund-trap': 'बनावट रिफंड-ट्रॅप QR',
        'qr-electricity-bill': 'बनावट वीज बिल QR',
        'qr-non-payment-url': 'पेमेंट-नसलेला URL QR',
      },
      emptyTitle: 'QR तपासणी अहवाल येथे दिसेल',
      emptyBody:
        'आम्ही डिकोड केलेले पेमेंट तपशील तपासतो, खात्रीशीर असेल तेव्हाच दिशा ठरवतो आणि बनावट रिफंड QR बद्दल सावध करतो.',
      contradictionTitle: 'विसंगती आढळली: रिफंड दावा विरुद्ध पेमेंट विनंती QR',
      contradictionBody:
        'पाठवणाऱ्याने रिफंड मिळण्याचा दावा केला आहे, परंतु या QR मध्ये upi://pay पैसे पाठवण्याची विनंती आहे. UPI अ‍ॅपमध्ये पुढे गेल्यास तुमच्या खात्यातून पैसे कट होतील.',
      decodedInfoTitle: 'डिकोड केलेली QR माहिती',
      decodeStatus: 'डिकोड स्थिती',
      decodedLocally: 'स्थानिकरीत्या डिकोड केले',
      notDecoded: 'डिकोड झाले नाही',
      paymentDirection: 'पेमेंट दिशा',
      dirPaymentRequest: 'डेबिट / पैसे पाठवण्याची विनंती',
      dirCredit: 'क्रेडिट',
      dirUnknown: 'अज्ञात (विश्वासार्हपणे ठरवता आले नाही)',
      recipientUpi: 'प्राप्तकर्ता UPI ID',
      recipientName: 'प्राप्तकर्ता नाव',
      encodedAmount: 'नोंदवलेली रक्कम',
      notPresent: 'उपलब्ध नाही',
      notSpecified: 'नमूद नाही',
      maskedPayload: 'मास्क केलेला QR डेटा',
      verifyOrgBtn: 'संस्था स्वतंत्रपणे पडताळा',
      disclaimer:
        'QR कोड डिकोड होणे म्हणजे प्राप्तकर्ता खरा असल्याचा पुरावा नाही. पैसे मिळवण्यासाठी कधीही QR स्कॅन करू नका किंवा UPI PIN टाकू नका.',
      errFormat: 'कृपया PNG, JPG किंवा JPEG QR प्रतिमा अपलोड करा.',
      errCameraUnavailable: 'या ब्राउझरमध्ये कॅमेरा उपलब्ध नाही. कृपया QR प्रतिमा अपलोड करा.',
      errCameraDenied:
        'कॅमेरा परवानगी नाकारली किंवा कॅमेरा आढळला नाही. तुम्ही QR प्रतिमा अपलोड करू शकता किंवा खालील नमुना वापरू शकता.',
      errAnalyze: 'सध्या QR डेटा तपासता येत नाही.',
      statusDecoded: 'QR डिकोड आणि तपासणी पूर्ण. कोणतेही पेमेंट सुरू केले नाही.',
      statusNotDetected: 'प्रतिमेत वाचण्यायोग्य QR कोड आढळला नाही. स्पष्ट प्रतिमा निवडा.',
      statusReady: 'QR प्रतिमा लोड झाली. तपासण्यासाठी "QR स्कॅन व तपासणी करा" क्लिक करा.',
      statusNoPayload: 'प्रतिमा लोड झाली, पण आपोआप कोणताही QR डेटा आढळला नाही.',
    },
    safepay: {
      pageTitle: 'विश्वास ठेवण्यापूर्वी पडताळणी करा',
      pageSubtitle: 'पेमेंट विनंतीमध्ये नमूद केलेल्या संस्थांचे अधिकृत वेब पत्ते स्वतंत्रपणे शोधा.',
      bannerTitle: 'महत्त्वाची स्वतंत्र पडताळणी सूचना',
      bannerBody:
        'अधिकृत पोर्टलवर खरे बिल किंवा नोंद आढळली तरी तुम्हाला आलेला संदेश खरा आहे असे सिद्ध होत नाही. अधिकृत वेबसाइट स्वतः उघडून खात्री करा. खालील नोंदी नमुना संकलनातील आहेत.',
      searchLabel: 'संस्था किंवा पोर्टल शोधा',
      searchPlaceholder: 'उदा. Parivahan, Mahavitaran, RBI, India Post...',
      categoryLabel: 'संस्था वर्ग',
      categories: {
        all: 'सर्व वर्ग',
        traffic_challan: 'ट्रॅफिक चलान',
        electricity_provider: 'वीज पुरवठादार',
        banking: 'बँकिंग',
        government_services: 'सरकारी सेवा',
        delivery_services: 'डिलिव्हरी सेवा',
      },
      searchBtn: 'शोधा',
      noResultsTitle: 'नमुना यादीत कोणतीही जुळणारी नोंद आढळली नाही',
      noResultsBody:
        'शोध फिल्टर साफ करा किंवा तुमच्या प्रत्यक्ष बिलावर वा बँक कार्डवर लिहिलेल्या अधिकृत वेबसाइटवर जा.',
      resetFilters: 'फिल्टर रीसेट करा',
      curatedEntry: 'तपासलेली नमुना नोंद',
      reviewedPrefix: 'तपासले',
      officialDomain: 'अधिकृत डोमेन',
      openWebsite: 'अधिकृत वेबसाइट उघडा',
      modalTitle: 'अधिकृत गंतव्याची खात्री करा',
      modalBodyBefore: 'तुम्ही स्वतंत्रपणे निवडलेल्या अधिकृत वेबसाइटवर जात आहात:',
      modalBodyAfter: 'तपशील भरण्यापूर्वी अ‍ॅड्रेस बारमधील डोमेन तपासा:',
      modalReminder: 'सूचना: येथे खरे बिल दिसणे म्हणजे SMS मधील लिंक खरी होती असे नाही.',
      cancel: 'रद्द करा',
      continueTo: 'पुढे जा:',
    },
    community: {
      pageTitle: 'समुदाय फसवणूक माहिती',
      pageSubtitle: 'संशयास्पद नमुन्यांची नोंद करा आणि वारंवार होणारे फसवणूक कल सुरक्षितपणे पहा.',
      bannerTitle: 'अप्रमाणित समुदाय संकेत',
      bannerBody:
        'सर्व समुदाय अहवाल वापरकर्त्यांनी नोंदवलेले आरोप असून समीक्षेपर्यंत अप्रमाणित राहतात. OTP, UPI PIN, पासवर्ड किंवा खाजगी बँक तपशील कधीही देऊ नका.',
      totalReports: 'एकूण समुदाय अहवाल',
      totalReportsSub: 'डेमो + सत्र नोंदी',
      unverifiedCount: 'अप्रमाणित / पुनरावलोकनाधीन',
      unverifiedCountSub: 'समीक्षेच्या प्रतीक्षेत',
      reviewedPatterns: 'समीक्षित नमुने',
      reviewedPatternsSub: 'निश्चित वारंवार नमुने',
      formTitle: 'संशयास्पद नमुन्याची तक्रार करा',
      formSub: 'पेमेंटपूर्वी इतरांना सावध करण्यात मदत करा. UPI PIN, OTP किंवा पासवर्ड कधीही लिहू नका.',
      categoryLabel: 'अहवाल प्रकार',
      upiLabel: 'संशयास्पद UPI ID (ऐच्छिक)',
      upiPlaceholder: 'उदा. refunddesk@okicici (सार्वजनिकरीत्या मास्क दिसेल)',
      phoneLabel: 'फोन नंबर (ऐच्छिक)',
      phonePlaceholder: 'उदा. 98xxxxxx10',
      domainLabel: 'संशयास्पद डोमेन (ऐच्छिक)',
      domainPlaceholder: 'उदा. bit.ly/ebill-pay',
      patternLabel: 'संदेश नमुना',
      patternPlaceholder: 'संदेशाने काय दावा केला ते लिहा (खाजगी OTP किंवा खाते क्रमांक टाळणे)...',
      contextLabel: 'अतिरिक्त संदर्भ (ऐच्छिक)',
      contextPlaceholder: 'उदा. रिफंडच्या नावाखाली WhatsApp वर आला',
      consentLabel:
        'मी खात्री देतो/देते की या अहवालात कोणताही OTP, UPI PIN, पासवर्ड किंवा खाजगी बँक माहिती नाही, आणि हा नमुना अप्रमाणित समुदाय संकेत म्हणून शेअर करण्यास माझी संमती आहे.',
      errPattern: 'कृपया किमान ८ अक्षरांत संशयास्पद संदेश नमुन्याचे वर्णन करा.',
      errConsent: 'कृपया संमती द्या आणि गोपनीय माहिती नसल्याची खात्री करा.',
      errSubmit: 'सध्या अहवाल सबमिट करता आला नाही. कृपया पुन्हा प्रयत्न करा.',
      successMsg: 'धन्यवाद. तुमचा अहवाल अप्रमाणित म्हणून नोंदवला गेला आणि समुदाय कलांमध्ये जोडला गेला.',
      submitBtn: 'समुदाय अहवाल सबमिट करा',
      submittingBtn: 'अहवाल पाठवत आहे…',
      commonCategories: 'सर्वाधिक नोंदवलेले प्रकार',
      weeklyVolume: 'साप्ताहिक अहवाल संख्या',
      weeklyVolumeSub: 'नमुना नोंदणी कल',
      recentReportsTitle: 'अलीकडे नोंदवलेले नमुने',
      allegationsNote: 'समीक्षेपर्यंत केवळ आरोप',
      colCategoryPattern: 'प्रकार आणि नमुना',
      colIndicator: 'संकेत (मास्क केलेले)',
      colStatus: 'स्थिती',
      colReports: 'अहवाल',
      statusConfirmed: 'निश्चित नमुना',
      statusUnderReview: 'पुनरावलोकनाधीन (अप्रमाणित)',
      statusRejected: 'नाकारलेले',
      statusUnverified: 'अप्रमाणित नोंद',
      categoryNames: {
        'Fake Refund': 'बनावट रिफंड',
        'Electricity Bill Scam': 'वीज बिल फसवणूक',
        'Traffic Challan Scam': 'ट्रॅफिक चलान फसवणूक',
        'Bank / KYC Impersonation': 'बँक / KYC तोतयागिरी',
        'Fake Delivery / Parcel': 'बनावट डिलिव्हरी / पार्सल',
        'Suspicious QR Payment': 'संशयास्पद QR पेमेंट',
        Other: 'इतर',
      },
    },
  },
  ta: {
    dashboard: {
      title: 'பாதுகாப்பு டாஷ்போர்டு',
      subtitle: 'விழிப்புடன் இருங்கள். பணம் செலுத்தும் முன் சரிபார்க்கவும்.',
      demoBannerTitle: 'மாதிரித் தரவு',
      demoBannerBody:
        'கீழே உள்ள அளவுகோல்களும் சமீபத்திய சோதனைகளும் மாதிரிப் பதிவுகளையும் உங்கள் அமர்வு சோதனைகளையும் இணைத்துக் காட்டுகின்றன.',
      metricsLabel: 'பாதுகாப்பு அளவுகோல்கள்',
      totalAnalyses: 'மொத்த சோதனைகள்',
      totalAnalysesSub: 'மாதிரி + அமர்வு சோதனைகள்',
      highRiskDetections: 'அதிக அபாயக் கண்டறிதல்',
      highRiskDetectionsSub: 'மதிப்பெண் 70–100 அறிகுறிகள்',
      suspiciousPatterns: 'சந்தேக முறைகள்',
      suspiciousPatternsSub: 'கண்காணிக்கப்படும் விதி வகைகள்',
      communityReports: 'சமூக புகார்கள்',
      communityReportsSub: 'சரிபார்க்கப்படாத + ஆய்வு செய்யப்பட்டவை',
      quickActions: 'விரைவுச் செயல்கள்',
      actions: [
        { title: 'SMS சோதிக்கவும்', desc: 'SMS அல்லது WhatsApp உரையை ஒட்டவும்' },
        { title: 'QR ஸ்கேன் செய்யவும்', desc: 'கட்டணத் திசையைச் சோதிக்கவும்' },
        { title: 'UPI ID சோதிக்கவும்', desc: 'VPA, தொகை & குறிப்பைச் சோதிக்கவும்' },
        { title: 'நிறுவனத்தைச் சரிபார்க்கவும்', desc: 'SafePay அதிகாரப்பூர்வ தளங்களைத் திறக்கவும்' },
      ],
      recentAnalyses: 'சமீபத்திய சோதனைகள்',
      recentAnalysesSub: 'மாதிரிப் பதிவுகளும் உங்கள் புதிய சோதனைகளும்',
      newCheck: 'புதிய சோதனை',
      emptyRecent: 'இதுவரை சோதனைகள் எதுவும் இல்லை. சந்தேகத்திற்குரிய செய்தியை ஒட்டித் தொடங்கவும்.',
      viewReport: 'அறிக்கையைப் பார்',
      unknownScore: 'தெரியவில்லை',
      commonPatterns: 'பொதுவான மோசடி முறைகள்',
      communityTrends: 'சமூகப் போக்குகள்',
      testSample: 'மாதிரி சோதி',
      patterns: [
        {
          title: 'போலி ரீஃபண்ட் செய்திகள்',
          note: 'கட்டண கோரிக்கையை ஏற்றால் அல்லது QR ஸ்கேன் செய்தால் கேஷ்பேக் கிடைக்கும் என்ற கூற்று.',
        },
        {
          title: 'ஆள்மாறாட்டம்',
          note: 'மொபைல் எண்கள் மூலம் வங்கி KYC ஊழியர், காவல்துறை அல்லது மின் வாரிய அதிகாரி போல் நடித்தல்.',
        },
        {
          title: 'போலி மின்சார கட்டண அறிவிப்புகள்',
          note: 'சுருக்கப்பட்ட இணைப்பில் செலுத்தாவிட்டால் நள்ளிரவில் மின்சாரம் துண்டிக்கப்படும் என மிரட்டுதல்.',
        },
        {
          title: 'சந்தேகத்திற்குரிய கட்டண இணைப்புகள்',
          note: 'அரசு eChallan அல்லது India Post போல் நடிக்கும் bit.ly அல்லது .xyz தளங்கள்.',
        },
        {
          title: 'போலி டெலிவரி கட்டணங்கள்',
          note: 'நிறுத்தப்பட்ட பார்சலை விடுவிக்க ₹10–₹50 முகவரி புதுப்பிப்புக் கட்டணம் கேட்டல்.',
        },
      ],
      safetyTipTitle: 'பாதுகாப்பு குறிப்பு',
      nextTip: 'அடுத்த குறிப்பு',
      tips: [
        'ரீஃபண்ட் அல்லது கேஷ்பேக் பெற ஒருபோதும் QR குறியீட்டை ஸ்கேன் செய்யவோ UPI PIN உள்ளிடவோ தேவையில்லை.',
        'SMS-ல் உண்மையான மின்சார கட்டணம் அல்லது சலான் குறிப்பிடப்பட்டிருந்தாலும், செய்தி இணைப்பைத் தட்டாமல் நீங்களே அதிகாரப்பூர்வ தளத்தைத் திறக்கவும்.',
        'தோல்வியடைந்த பரிவர்த்தனையைச் சரிசெய்ய AnyDesk அல்லது QuickSupport போன்ற திரைப் பகிர்வு செயலிகளை ஒருபோதும் நிறுவாதீர்கள்.',
        'குறைந்த அபாய மதிப்பெண் என்பது குறைவான அறிகுறிகள் காணப்பட்டன என்பதே—அனுப்புநர் உண்மையானவர் என்பதற்கான உத்தரவாதம் அல்ல.',
      ],
    },
    analyze: {
      pageTitle: 'செலுத்தும் முன் சோதிக்கவும்',
      pageSubtitle: 'சந்தேகத்திற்குரிய செய்தியை ஒட்டவும், ஸ்கிரீன்ஷாட் பதிவேற்றவும் அல்லது UPI ID-ஐச் சோதிக்கவும்.',
      tabText: 'செய்தியை ஒட்டவும்',
      tabImage: 'ஸ்கிரீன்ஷாட் பதிவேற்றம்',
      tabUpi: 'UPI ID சோதனை',
      checkingProgress: 'எச்சரிக்கை அறிகுறிகளைச் சோதிக்கிறது…',
      messageLabel: 'சந்தேகத்திற்குரிய SMS அல்லது WhatsApp செய்தி',
      charsSuffix: 'எழுத்துகள்',
      messagePlaceholder: 'SMS அல்லது WhatsApp செய்தியை இங்கே ஒட்டவும்...',
      loadDemoLabel: 'மாதிரி சோதனைச் சூழலை ஏற்றவும்:',
      sampleLabels: {
        'electricity-disconnect': 'மின் இணைப்புத் துண்டிப்பு SMS',
        'traffic-challan': 'போலி போக்குவரத்து eChallan SMS',
        'refund-bait': 'போலி UPI ரீஃபண்ட் / கேஷ்பேக் தூண்டில்',
        'benign-reminder': 'வழக்கமான பில் நினைவூட்டல் (குறைந்த அறிகுறிகள்)',
      },
      emptyTextError: 'பகுப்பாய்வை இயக்கும் முன் ஒரு செய்தியை ஒட்டவும் அல்லது தட்டச்சு செய்யவும்.',
      textFailedError: 'பகுப்பாய்வை முடிக்க முடியவில்லை. நீங்கள் உள்ளிட்ட உரை பாதுகாக்கப்பட்டுள்ளது.',
      analyseMessageBtn: 'செய்தியைச் சோதிக்கவும்',
      analysingBtn: 'சோதிக்கிறது…',
      clearBtn: 'அழி',
      dragDropTitle: 'கட்டண அல்லது செய்தி ஸ்கிரீன்ஷாட்டை இங்கே இழுத்து விடவும்',
      dragDropSub: 'ஆதரிக்கப்படும் வடிவங்கள்: PNG, JPG, JPEG · அதிகபட்சம் 5 MB',
      browseFiles: 'கோப்பைத் தேர்ந்தெடு',
      removeImage: 'படத்தை நீக்கு',
      unsupportedFileError: 'ஆதரிக்கப்படாத கோப்பு. PNG, JPG அல்லது JPEG பதிவேற்றவும்.',
      fileTooLargeError: 'கோப்பு 5 MB-க்கு மேல் உள்ளது. சிறிய ஸ்கிரீன்ஷாட்டைத் தேர்ந்தெடுக்கவும்.',
      noImageError: 'முதலில் PNG அல்லது JPG ஸ்கிரீன்ஷாட்டைப் பதிவேற்றவும்.',
      noOcrTextError: 'சோதிக்க உரை இல்லை. உங்கள் ஸ்கிரீன்ஷாட்டில் உள்ள உரையைக் கீழே தட்டச்சு செய்யவும்.',
      imageFailedError: 'ஸ்கிரீன்ஷாட் பகுப்பாய்வு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.',
      ocrLabel: 'ஸ்கிரீன்ஷாட்டிலிருந்து எடுக்கப்பட்ட உரை (சோதனைக்கு முன் சரிபார்க்கவும்)',
      fillSampleOcr: 'மாதிரி உரையை நிரப்பு',
      ocrHint: 'மங்கலான படங்களில் OCR எழுத்துகளைத் தவறவிடலாம். மதிப்பிடும் முன் கீழே உள்ள உரையை உறுதிப்படுத்தவும்.',
      ocrPlaceholder: 'OCR உரையைச் சரிபார்க்கவும் அல்லது ஸ்கிரீன்ஷாட்டில் உள்ள செய்தியைத் தட்டச்சு செய்யவும்...',
      analyseScreenshotBtn: 'ஸ்கிரீன்ஷாட் உரையைச் சோதி',
      analysingScreenshotBtn: 'ஸ்கிரீன்ஷாட்டைச் சோதிக்கிறது…',
      privacyNote:
        'OTP, UPI PIN, கடவுச்சொற்கள் அல்லது முக்கிய வங்கி விவரங்களை ஒருபோதும் சமர்ப்பிக்காதீர்கள்.',
      upiIntro: 'UPI ID அமைப்பு, குறிப்புகள் மற்றும் சமூக புகார்களைச் சரிபார்க்கவும்.',
      upiSampleBtn: 'மாதிரி UPI நிரப்பு',
      upiIdLabel: 'UPI ID (VPA)',
      upiIdPlaceholder: 'எ.கா. merchant@okaxis',
      upiAmountLabel: 'தொகை ₹-ல் (விருப்பமானது)',
      upiAmountPlaceholder: 'எ.கா. 1500',
      upiNoteLabel: 'கட்டணக் குறிப்பு / காரணம் (விருப்பமானது)',
      upiNotePlaceholder: 'எ.கா. Refund verification அல்லது pending bill',
      upiOrgLabel: 'கோரப்படும் நிறுவனம் (விருப்பமானது)',
      upiOrgPlaceholder: 'எ.கா. மின் வாரியம், வங்கி, கூரியர்',
      upiDisclaimer: 'குறிப்பு: SatarkPay வங்கிக் கணக்கு உரிமையைச் சரிபார்க்காது மற்றும் பணம் அனுப்பாது.',
      upiSubmitBtn: 'UPI விவரங்களைச் சோதி',
      upiCheckingBtn: 'UPI விவரங்கள் சோதிக்கப்படுகின்றன…',
      upiEmptyError: 'தயவுசெய்து UPI ID-ஐ உள்ளிடவும் (எ.கா. merchant@okicici).',
      upiFormatError: 'தவறான UPI ID வடிவம். எதிர்பார்க்கப்படும் வடிவம்: name@bankhandle.',
      upiAmountError: 'தொகை உள்ளிட்டால் அது நேர்மறை எண்ணாக இருக்க வேண்டும்.',
    },
    result: {
      pageTitle: 'பாதுகாப்பு ஆய்வு முடிவு',
      demoSubtitle: 'மாதிரி விதி மதிப்பீடு · வழிகாட்டி அறிகுறி மட்டுமே',
      liveSubtitle: 'வழிகாட்டி பாதுகாப்பு மதிப்பீடு',
      noReportTitle: 'இந்த அமர்வில் இன்னும் பாதுகாப்பு அறிக்கை இல்லை',
      noReportSubtitle: 'செயலில் உள்ள சோதனை இல்லை',
      noReportBody: 'எச்சரிக்கை அறிகுறிகளைக் காண SMS, WhatsApp செய்தி, ஸ்கிரீன்ஷாட், QR அல்லது UPI ID-ஐச் சமர்ப்பிக்கவும்.',
      analyseBtn: 'செய்தியைச் சோதிக்கவும்',
      returnDashboard: 'டாஷ்போர்டுக்குத் திரும்பு',
      backToCheck: 'சோதனைக்குத் திரும்பு',
      demoCategoryLabel: 'மாதிரி முடிவு · கண்டறியப்பட்ட வகை',
      categoryLabel: 'கண்டறியப்பட்ட வகை',
      riskHigh: 'அதிக அபாயம்',
      riskHighSub: 'வலுவான எச்சரிக்கை அறிகுறிகள் காணப்பட்டன',
      riskMedium: 'நடுத்தர அபாயம் · சந்தேகத்திற்குரியது',
      riskMediumSub: 'தொடரும் முன் சுயாதீனமாகச் சரிபார்க்கவும்',
      riskLow: 'குறைந்த அபாயம் · சில அறிகுறிகள்',
      riskLowSub: 'சில அறிகுறிகள் மட்டுமே (பாதுகாப்புக்கு உத்தரவாதம் இல்லை)',
      riskUnknown: 'மதிப்பிட முடியவில்லை',
      riskUnknownSub: 'போதுமான அல்லது ஆதரிக்கப்படும் தரவு இல்லை',
      riskScoreLabel: 'அபாய மதிப்பெண்',
      scaleLow: 'குறைந்த அறிகுறி',
      scaleMedium: 'சந்தேகம்',
      scaleHigh: 'அதிக அபாயம்',
      sevHigh: 'அதிக தீவிரம்',
      sevMedium: 'நடுத்தர தீவிரம்',
      sevLow: 'குறைந்த தீவிரம்',
      matchedEvidence: 'பொருந்திய சான்று: ',
      recommendedActionTitle: 'பரிந்துரைக்கப்பட்ட அடுத்த நடவடிக்கை',
      verifyInSafePay: 'SafePay-ல் சுயாதீனமாகச் சரிபார்க்கவும்',
      whySuspicious: 'இது ஏன் சந்தேகத்திற்குரியதாகத் தெரிகிறது?',
      redFlagsHeading: 'கண்டறியப்பட்ட எச்சரிக்கைகள்',
      noFlagsText:
        'குறிப்பிட்ட விதி முறைகள் எதுவும் பொருந்தவில்லை. இருப்பினும் பணம் செலுத்தும் முன் அனுப்புநரைச் சுயாதீனமாகச் சரிபார்க்கவும்.',
      analyseAnother: 'மற்றொரு செய்தியைச் சோதி',
      copyReport: 'பாதுகாப்பு அறிக்கையை நகலெடு',
      reportCopied: 'அறிக்கை நகலெடுக்கப்பட்டது',
      reportPattern: 'இந்த முறையைப் புகாரளி',
    },
    qr: {
      pageTitle: 'QR கட்டணத் திசை ஸ்கேனர்',
      pageSubtitle: 'QR தகவலை உள்ளூரில் டிகோட் செய்து பெறுதல்-எதிர்-செலுத்தல் முரண்பாட்டைக் கண்டறியவும்.',
      step1Title: '1. QR குறியீட்டை ஸ்கேன் அல்லது பதிவேற்றவும்',
      step1Desc: 'SatarkPay உங்கள் உலாவியிலேயே QR படங்களை டிகோட் செய்கிறது; பணம் செலுத்தாது.',
      useCamera: 'கேமரா பயன்படுத்து',
      stopCamera: 'கேமராவை நிறுத்து',
      uploadQrImage: 'QR படம் பதிவேற்று',
      noQrLoaded: 'இன்னும் QR படம் ஏற்றப்படவில்லை',
      noQrLoadedSub: 'QR படத்தைப் பதிவேற்றவும் அல்லது கீழே மாதிரி QR-ஐப் பயன்படுத்தவும்.',
      step2Label: '2. அனுப்புநர் இந்த QR என்ன செய்யும் எனக் கூறுகிறார்?',
      claimLabels: {
        receive_refund: 'எனக்கு ரீஃபண்ட் / கேஷ்பேக் கிடைக்கும் எனச் செய்தி கூறுகிறது',
        pay_bill: 'பில், சலான் அல்லது வணிக ஆர்டருக்குப் பணம் செலுத்துதல்',
        send_money: 'தெரிந்த நபருக்குப் பணம் அனுப்புதல்',
        other_unsure: 'மற்றவை / உறுதியாகத் தெரியவில்லை',
      },
      scanInspectBtn: 'QR ஸ்கேன் & சோதனை செய்',
      inspectingBtn: 'QR சோதிக்கப்படுகிறது…',
      clearBtn: 'அழி',
      syntheticTitle: 'மாதிரி QR படத்துடன் சோதிக்கவும்:',
      syntheticLabels: {
        'qr-refund-trap': 'மாதிரி ரீஃபண்ட்-பொறி QR',
        'qr-electricity-bill': 'மாதிரி மின் துண்டிப்பு QR',
        'qr-non-payment-url': 'கட்டணமில்லா URL QR',
      },
      emptyTitle: 'QR சோதனை அறிக்கை இங்கே தோன்றும்',
      emptyBody:
        'டிகோட் செய்யப்பட்ட கட்டணப் புலங்களைச் சோதித்து, நம்பகமானால் திசையைத் தீர்மானித்து, போலி ரீஃபண்ட் QR-களில் எச்சரிப்போம்.',
      contradictionTitle: 'முரண்பாடு கண்டறியப்பட்டது: ரீஃபண்ட் கூற்று vs. கட்டண கோரிக்கை QR',
      contradictionBody:
        'நீங்கள் ரீஃபண்ட் பெறுவீர்கள் என அனுப்புநர் கூறினாலும், இந்த QR upi://pay பணம் அனுப்பும் கோரிக்கையாகும். UPI செயலியில் தொடர்ந்தால் உங்கள் கணக்கிலிருந்து பணம் கழிக்கப்படும்.',
      decodedInfoTitle: 'டிகோட் செய்யப்பட்ட QR தகவல்',
      decodeStatus: 'டிகோட் நிலை',
      decodedLocally: 'உள்ளூரில் டிகோட் செய்யப்பட்டது',
      notDecoded: 'டிகோட் ஆகவில்லை',
      paymentDirection: 'கட்டணத் திசை',
      dirPaymentRequest: 'பற்று / பணம் அனுப்பும் கோரிக்கை',
      dirCredit: 'வரவு',
      dirUnknown: 'தெரியவில்லை (நம்பகமாகத் தீர்மானிக்க முடியவில்லை)',
      recipientUpi: 'பெறுநர் UPI ID',
      recipientName: 'பெறுநர் பெயர்',
      encodedAmount: 'உள்ளிடப்பட்ட தொகை',
      notPresent: 'இல்லை',
      notSpecified: 'குறிப்பிடப்படவில்லை',
      maskedPayload: 'மறைக்கப்பட்ட QR தரவு',
      verifyOrgBtn: 'நிறுவனத்தைச் சுயாதீனமாகச் சரிபார்க்கவும்',
      disclaimer:
        'QR குறியீட்டை வெற்றிகரமாக டிகோட் செய்வது பெறுநர் உண்மையானவர் என்பதற்கு ஆதாரம் அல்ல. பணம் பெற ஒருபோதும் QR ஸ்கேன் செய்யவோ UPI PIN உள்ளிடவோ வேண்டாம்.',
      errFormat: 'PNG, JPG அல்லது JPEG QR படத்தைப் பதிவேற்றவும்.',
      errCameraUnavailable: 'இந்த உலாவியில் கேமரா கிடைக்கவில்லை. QR படத்தைப் பதிவேற்றவும்.',
      errCameraDenied:
        'கேமரா அனுமதி மறுக்கப்பட்டது அல்லது கேமரா இல்லை. QR படத்தைப் பதிவேற்றவும் அல்லது கீழே மாதிரியைப் பயன்படுத்தவும்.',
      errAnalyze: 'இப்போது QR தகவலைச் சோதிக்க முடியவில்லை.',
      statusDecoded: 'QR டிகோட் செய்யப்பட்டு சோதிக்கப்பட்டது. எந்தப் பணமும் அனுப்பப்படவில்லை.',
      statusNotDetected: 'படத்தில் படிக்கக்கூடிய QR குறியீடு இல்லை. தெளிவான படத்தை முயலவும்.',
      statusReady: 'QR படம் ஏற்றப்பட்டது. பார்க்க "QR ஸ்கேன் & சோதனை செய்" கிளிக் செய்யவும்.',
      statusNoPayload: 'படம் ஏற்றப்பட்டது, ஆனால் தானாக QR தகவல் கிடைக்கவில்லை.',
    },
    safepay: {
      pageTitle: 'நம்புவதற்கு முன் சரிபார்க்கவும்',
      pageSubtitle: 'கட்டணக் கோரிக்கைகளில் குறிப்பிடப்பட்ட நிறுவனங்களின் அதிகாரப்பூர்வ முகவரிகளைச் சுயாதீனமாகக் கண்டறியவும்.',
      bannerTitle: 'முக்கிய சுயாதீன சரிபார்ப்பு அறிவிப்பு',
      bannerBody:
        'இங்கே சரியான பில் அல்லது பதிவு காணப்பட்டாலும் உங்களுக்கு வந்த செய்தி உண்மையானது என்று நிரூபிக்காது. அதிகாரப்பூர்வ தளத்தை நீங்களே திறந்து உறுதிப்படுத்தவும்.',
      searchLabel: 'நிறுவனம் அல்லது தளம் தேடுக',
      searchPlaceholder: 'எ.கா. Parivahan, Mahavitaran, RBI, India Post...',
      categoryLabel: 'நிறுவன வகை',
      categories: {
        all: 'அனைத்து வகைகள்',
        traffic_challan: 'போக்குவரத்து சலான்',
        electricity_provider: 'மின்சார நிறுவனம்',
        banking: 'வங்கிச் சேவை',
        government_services: 'அரசு சேவைகள்',
        delivery_services: 'டெலிவரி சேவைகள்',
      },
      searchBtn: 'தேடு',
      noResultsTitle: 'மாதிரிப் பட்டியலில் பொருந்தும் பதிவுகள் இல்லை',
      noResultsBody: 'தேடல் வடிப்பானை அழிக்கவும் அல்லது உங்கள் பில்/வங்கி அட்டையில் உள்ள அதிகாரப்பூர்வ தளத்திற்குச் செல்லவும்.',
      resetFilters: 'வடிப்பான்களை மீட்டமை',
      curatedEntry: 'சரிபார்க்கப்பட்ட மாதிரிப் பதிவு',
      reviewedPrefix: 'ஆய்வு:',
      officialDomain: 'அதிகாரப்பூர்வ டொமைன்',
      openWebsite: 'அதிகாரப்பூர்வ தளத்தைத் திற',
      modalTitle: 'அதிகாரப்பூர்வ தளத்தை உறுதிப்படுத்தவும்',
      modalBodyBefore: 'நீங்கள் சுயாதீனமாகத் தொகுக்கப்பட்ட அதிகாரப்பூர்வ தளத்திற்குச் செல்ல உள்ளீர்கள்:',
      modalBodyAfter: 'விவரங்களை உள்ளிடும் முன் முகவரிப் பட்டியில் டொமைனைச் சரிபார்க்கவும்:',
      modalReminder: 'நினைவூட்டல்: இங்கே உண்மையான பில் இருந்தாலும் SMS இணைப்பு உண்மையென ஆகாது.',
      cancel: 'ரத்து செய்',
      continueTo: 'தொடரவும்:',
    },
    community: {
      pageTitle: 'சமூக மோசடித் தகவல்',
      pageSubtitle: 'சந்தேகத்திற்குரிய முறைகளைப் புகாரளித்து மோசடிப் போக்குகளைப் பாதுகாப்பாகக் கண்காணிக்கவும்.',
      bannerTitle: 'சரிபார்க்கப்படாத சமூக சமிக்ஞைகள்',
      bannerBody:
        'அனைத்து சமூக புகார்களும் பயனர் சமர்ப்பித்த குற்றச்சாட்டுகள்; மதிப்பாய்வு செய்யப்படும் வரை சரிபார்க்கப்படாதவையாகவே இருக்கும். OTP, UPI PIN, கடவுச்சொல் அல்லது வங்கி விவரங்களைப் பகிர வேண்டாம்.',
      totalReports: 'மொத்த சமூக புகார்கள்',
      totalReportsSub: 'மாதிரி + அமர்வு சமர்ப்பிப்புகள்',
      unverifiedCount: 'சரிபார்க்கப்படாத / ஆய்வில்',
      unverifiedCountSub: 'மதிப்பாய்வுக்காகக் காத்திருக்கிறது',
      reviewedPatterns: 'ஆய்வு செய்யப்பட்ட முறைகள்',
      reviewedPatternsSub: 'உறுதிப்படுத்தப்பட்ட முறைகள்',
      formTitle: 'சந்தேக முறையைப் புகாரளிக்கவும்',
      formSub: 'பணம் செலுத்தும் முன் மற்றவர்கள் நிறுத்திச் சிந்திக்க உதவுங்கள். UPI PIN, OTP அல்லது கடவுச்சொல்லை ஒருபோதும் எழுதாதீர்கள்.',
      categoryLabel: 'புகார் வகை',
      upiLabel: 'சந்தேக UPI ID (விருப்பமானது)',
      upiPlaceholder: 'எ.கா. refunddesk@okicici (பொதுவில் மறைக்கப்படும்)',
      phoneLabel: 'தொலைபேசி எண் (விருப்பமானது)',
      phonePlaceholder: 'எ.கா. 98xxxxxx10',
      domainLabel: 'சந்தேக டொமைன் (விருப்பமானது)',
      domainPlaceholder: 'எ.கா. bit.ly/ebill-pay',
      patternLabel: 'செய்தி முறை',
      patternPlaceholder: 'செய்தி என்ன கோரியது என்பதை விவரிக்கவும் (தனிப்பட்ட OTP/கணக்கு எண் வேண்டாம்)...',
      contextLabel: 'கூடுதல் விவரம் (விருப்பமானது)',
      contextPlaceholder: 'எ.கா. WhatsApp-ல் ரீஃபண்ட் என வந்தது',
      consentLabel:
        'இந்தப் புகாரில் OTP, UPI PIN, கடவுச்சொல் அல்லது தனிப்பட்ட வங்கி விவரங்கள் இல்லை என்பதை உறுதிப்படுத்துகிறேன்; இதைச் சரிபார்க்கப்படாத சமூக குறியீடாகப் பகிர ஒப்புக்கொள்கிறேன்.',
      errPattern: 'சந்தேக செய்தி முறையைக் குறைந்தது 8 எழுத்துகளில் விவரிக்கவும்.',
      errConsent: 'ஒப்புதலை உறுதிசெய்து ரகசியத் தகவல்கள் இல்லை என்பதைச் சரிபார்க்கவும்.',
      errSubmit: 'இப்போது புகாரைச் சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
      successMsg: 'நன்றி. உங்கள் புகார் சரிபார்க்கப்படாததாகப் பதிவு செய்யப்பட்டு சமூகப் போக்குகளில் சேர்க்கப்பட்டது.',
      submitBtn: 'சமூக புகாரைச் சமர்ப்பி',
      submittingBtn: 'புகார் அனுப்பப்படுகிறது…',
      commonCategories: 'அதிகம் புகாரளிக்கப்பட்ட வகைகள்',
      weeklyVolume: 'வாராந்திர புகார் எண்ணிக்கை',
      weeklyVolumeSub: 'புகார் சமர்ப்பிப்புப் போக்கு',
      recentReportsTitle: 'சமீபத்தில் புகாரளிக்கப்பட்ட முறைகள்',
      allegationsNote: 'ஆய்வு வரை குற்றச்சாட்டுகள் மட்டுமே',
      colCategoryPattern: 'வகை & முறை',
      colIndicator: 'குறியீடு (மறைக்கப்பட்டது)',
      colStatus: 'நிலை',
      colReports: 'புகார்கள்',
      statusConfirmed: 'உறுதிப்படுத்தப்பட்ட முறை',
      statusUnderReview: 'ஆய்வில் (சரிபார்க்கப்படாதது)',
      statusRejected: 'நிராகரிக்கப்பட்டது',
      statusUnverified: 'சரிபார்க்கப்படாத சமர்ப்பிப்பு',
      categoryNames: {
        'Fake Refund': 'போலி ரீஃபண்ட்',
        'Electricity Bill Scam': 'மின்சார கட்டண மோசடி',
        'Traffic Challan Scam': 'போக்குவரத்து சலான் மோசடி',
        'Bank / KYC Impersonation': 'வங்கி / KYC ஆள்மாறாட்டம்',
        'Fake Delivery / Parcel': 'போலி டெலிவரி / பார்சல்',
        'Suspicious QR Payment': 'சந்தேக QR கட்டணம்',
        Other: 'மற்றவை',
      },
    },
  },
  bn: {
    dashboard: {
      title: 'নিরাপত্তা ড্যাশবোর্ড',
      subtitle: 'সতর্ক থাকুন। পেমেন্ট করার আগে যাচাই করুন।',
      demoBannerTitle: 'ডেমো ডেটা',
      demoBannerBody:
        'নিচের পরিসংখ্যান ও সাম্প্রতিক যাচাইগুলো নমুনা রেকর্ড এবং আপনার সেশনের যাচাই একসাথে দেখায়।',
      metricsLabel: 'নিরাপত্তা পরিসংখ্যান',
      totalAnalyses: 'মোট যাচাই',
      totalAnalysesSub: 'নমুনা + সেশন যাচাই',
      highRiskDetections: 'উচ্চ-ঝুঁকি শনাক্ত',
      highRiskDetectionsSub: 'স্কোর ৭০–১০০ সংকেত',
      suspiciousPatterns: 'সন্দেহজনক ধরন',
      suspiciousPatternsSub: 'ট্র্যাক করা নিয়ম বিভাগ',
      communityReports: 'কমিউনিটি রিপোর্ট',
      communityReportsSub: 'অযাচাইকৃত + পর্যালোচিত',
      quickActions: 'দ্রুত কাজ',
      actions: [
        { title: 'SMS যাচাই', desc: 'SMS বা WhatsApp বার্তা পেস্ট করুন' },
        { title: 'QR স্ক্যান', desc: 'পেমেন্ট দিকনির্দেশনা দেখুন' },
        { title: 'UPI ID যাচাই', desc: 'VPA, পরিমাণ ও নোট দেখুন' },
        { title: 'সংস্থা যাচাই', desc: 'SafePay অফিসিয়াল পোর্টাল খুলুন' },
      ],
      recentAnalyses: 'সাম্প্রতিক যাচাই',
      recentAnalysesSub: 'ডেমো রেকর্ড ও আপনার সাম্প্রতিক যাচাই',
      newCheck: 'নতুন যাচাই',
      emptyRecent: 'এখনো কোনো যাচাই জমা হয়নি। সন্দেহজনক বার্তা পেস্ট করে শুরু করুন।',
      viewReport: 'রিপোর্ট দেখুন',
      unknownScore: 'অজানা',
      commonPatterns: 'সাধারণ প্রতারণার ধরন',
      communityTrends: 'কমিউনিটি প্রবণতা',
      testSample: 'নমুনা দেখুন',
      patterns: [
        {
          title: 'নকল রিফান্ড বার্তা',
          note: 'কালেক্ট অনুরোধ গ্রহণ করলে বা QR স্ক্যান করলে ক্যাশব্যাকের দাবি।',
        },
        {
          title: 'ভুয়া পরিচয়',
          note: 'মোবাইল নম্বর থেকে ব্যাংক KYC কর্মী, পুলিশ বা বিদ্যুৎ কর্মকর্তা সেজে কথা বলা।',
        },
        {
          title: 'ভুয়া বিদ্যুৎ বিল নোটিশ',
          note: 'সংক্ষিপ্ত লিংকে টাকা না দিলে রাতে বিদ্যুৎ কাটার হুমকি।',
        },
        {
          title: 'সন্দেহজনক পেমেন্ট লিংক',
          note: 'সরকারি eChallan বা India Post-এর অনুকরণে bit.ly বা .xyz ডোমেইন।',
        },
        {
          title: 'ভুয়া ডেলিভারি ফি',
          note: 'আটকে থাকা পার্সেলের জন্য ₹১০–₹৫০ ঠিকানা আপডেট ফি চাওয়া।',
        },
      ],
      safetyTipTitle: 'নিরাপত্তা পরামর্শ',
      nextTip: 'পরবর্তী পরামর্শ',
      tips: [
        'রিফান্ড বা ক্যাশব্যাক পাওয়ার জন্য কখনোই QR কোড স্ক্যান বা UPI PIN দেওয়ার প্রয়োজন হয় না।',
        'SMS-এ আসল বিদ্যুৎ বিল বা চালানের উল্লেখ থাকলেও লিংকে ক্লিক না করে নিজে অফিসিয়াল পোর্টাল খুলুন।',
        'ব্যর্থ লেনদেন ঠিক করার নামে AnyDesk বা QuickSupport-এর মতো স্ক্রিন-শেয়ারিং অ্যাপ কখনোই ইনস্টল করবেন না।',
        'কম ঝুঁকি স্কোর মানে কেবল কম পরিচিত সংকেত মিলেছে—এটি প্রেরক আসল হওয়ার নিশ্চয়তা নয়।',
      ],
    },
    analyze: {
      pageTitle: 'পেমেন্টের আগে যাচাই করুন',
      pageSubtitle: 'সন্দেহজনক বার্তা পেস্ট করুন, স্ক্রিনশট আপলোড করুন বা UPI ID যাচাই করুন।',
      tabText: 'বার্তা পেস্ট করুন',
      tabImage: 'স্ক্রিনশট আপলোড',
      tabUpi: 'UPI ID যাচাই',
      checkingProgress: 'সতর্কতার সংকেত যাচাই করা হচ্ছে…',
      messageLabel: 'সন্দেহজনক SMS বা WhatsApp বার্তা',
      charsSuffix: 'অক্ষর',
      messagePlaceholder: 'SMS বা WhatsApp বার্তা এখানে পেস্ট করুন...',
      loadDemoLabel: 'নমুনা পরিস্থিতি লোড করুন:',
      sampleLabels: {
        'electricity-disconnect': 'বিদ্যুৎ বিচ্ছিন্নের SMS',
        'traffic-challan': 'ভুয়া ট্রাফিক eChallan SMS',
        'refund-bait': 'ভুয়া UPI রিফান্ড / ক্যাশব্যাক ফাঁদ',
        'benign-reminder': 'সাধারণ বিল রিমাইন্ডার (কম সংকেত)',
      },
      emptyTextError: 'বিশ্লেষণ করার আগে অনুগ্রহ করে একটি বার্তা পেস্ট বা টাইপ করুন।',
      textFailedError: 'বিশ্লেষণ সম্পন্ন করা যায়নি। আপনার লেখাটি সংরক্ষিত আছে।',
      analyseMessageBtn: 'বার্তা যাচাই করুন',
      analysingBtn: 'যাচাই হচ্ছে…',
      clearBtn: 'মুছুন',
      dragDropTitle: 'পেমেন্ট বা বার্তার স্ক্রিনশট এখানে টেনে এনে ছাড়ুন',
      dragDropSub: 'সমর্থিত ফরম্যাট: PNG, JPG, JPEG · সর্বোচ্চ ৫ MB',
      browseFiles: 'ফাইল বেছে নিন',
      removeImage: 'ছবি সরান',
      unsupportedFileError: 'অসমর্থিত ফাইল ফরম্যাট। অনুগ্রহ করে PNG, JPG বা JPEG আপলোড করুন।',
      fileTooLargeError: 'ফাইল ৫ MB-এর বেশি। অনুগ্রহ করে ছোট স্ক্রিনশট দিন।',
      noImageError: 'প্রথমে একটি PNG বা JPG স্ক্রিনশট আপলোড করুন।',
      noOcrTextError: 'যাচাইয়ের জন্য কোনো লেখা নেই। স্ক্রিনশটের লেখাটি নিচে লিখুন।',
      imageFailedError: 'স্ক্রিনশট বিশ্লেষণ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।',
      ocrLabel: 'স্ক্রিনশট থেকে নেওয়া লেখা (যাচাইয়ের আগে দেখে ও ঠিক করে নিন)',
      fillSampleOcr: 'নমুনা লেখা পূরণ করুন',
      ocrHint: 'ঝাপসা স্ক্রিনশটে OCR অক্ষর মিস করতে পারে। স্কোরিংয়ের আগে নিচের লেখা নিশ্চিত করুন।',
      ocrPlaceholder: 'OCR লেখা যাচাই করুন বা স্ক্রিনশটে থাকা বার্তাটি লিখুন...',
      analyseScreenshotBtn: 'স্ক্রিনশট লেখা যাচাই করুন',
      analysingScreenshotBtn: 'স্ক্রিনশট যাচাই হচ্ছে…',
      privacyNote:
        'কখনোই OTP, UPI PIN, পাসওয়ার্ড বা সংবেদনশীল ব্যাংকিং তথ্য দেবেন না। সম্ভব হলে ব্যক্তিগত অ্যাকাউন্ট নম্বর মুছে দিন।',
      upiIntro: 'UPI ID ফরম্যাট, নোট এবং কমিউনিটি রিপোর্ট যাচাই করুন।',
      upiSampleBtn: 'নমুনা UPI পূরণ করুন',
      upiIdLabel: 'UPI ID (VPA)',
      upiIdPlaceholder: 'যেমন merchant@okaxis',
      upiAmountLabel: 'পরিমাণ ₹-এ (ঐচ্ছিক)',
      upiAmountPlaceholder: 'যেমন 1500',
      upiNoteLabel: 'পেমেন্ট নোট / কারণ (ঐচ্ছিক)',
      upiNotePlaceholder: 'যেমন Refund verification বা pending bill',
      upiOrgLabel: 'দাবি করা সংস্থা (ঐচ্ছিক)',
      upiOrgPlaceholder: 'যেমন বিদ্যুৎ বোর্ড, ব্যাংক, কুরিয়ার',
      upiDisclaimer: 'দ্রষ্টব্য: SatarkPay ব্যাংক অ্যাকাউন্টের মালিকানা যাচাই করে না বা পেমেন্ট শুরু করে না।',
      upiSubmitBtn: 'UPI তথ্য যাচাই করুন',
      upiCheckingBtn: 'UPI তথ্য যাচাই হচ্ছে…',
      upiEmptyError: 'অনুগ্রহ করে একটি UPI ID লিখুন (যেমন merchant@okicici)।',
      upiFormatError: 'অবৈধ UPI ID ফরম্যাট। সঠিক ফরম্যাট: name@bankhandle।',
      upiAmountError: 'পরিমাণ দিলে তা অবশ্যই ধনাত্মক সংখ্যা হতে হবে।',
    },
    result: {
      pageTitle: 'নিরাপত্তা বিশ্লেষণের ফলাফল',
      demoSubtitle: 'ডেমো নিয়ম ইঞ্জিন মূল্যায়ন · কেবল নির্দেশক সংকেত',
      liveSubtitle: 'নির্দেশক নিরাপত্তা মূল্যায়ন',
      noReportTitle: 'এই সেশনে এখনো কোনো নিরাপত্তা রিপোর্ট নেই',
      noReportSubtitle: 'কোনো সক্রিয় যাচাই নির্বাচিত নয়',
      noReportBody: 'সতর্কতার সংকেত দেখতে SMS, WhatsApp বার্তা, স্ক্রিনশট, QR বা UPI ID জমা দিন।',
      analyseBtn: 'বার্তা যাচাই করুন',
      returnDashboard: 'ড্যাশবোর্ডে ফিরুন',
      backToCheck: 'যাচাইয়ে ফিরুন',
      demoCategoryLabel: 'ডেমো ফলাফল · শনাক্তকৃত বিভাগ',
      categoryLabel: 'শনাক্তকৃত বিভাগ',
      riskHigh: 'উচ্চ ঝুঁকি',
      riskHighSub: 'গুরুতর সতর্কতার সংকেত পাওয়া গেছে',
      riskMedium: 'মাঝারি ঝুঁকি · সন্দেহজনক',
      riskMediumSub: 'এগোনোর আগে স্বাধীনভাবে যাচাই করুন',
      riskLow: 'কম ঝুঁকি · অল্প সংকেত',
      riskLowSub: 'অল্প সংকেত মিলেছে (নিরাপত্তার নিশ্চয়তা নয়)',
      riskUnknown: 'মূল্যায়ন করা যায়নি',
      riskUnknownSub: 'পর্যাপ্ত বা সমর্থিত তথ্য পাওয়া যায়নি',
      riskScoreLabel: 'ঝুঁকি স্কোর',
      scaleLow: 'কম সংকেত',
      scaleMedium: 'সন্দেহজনক',
      scaleHigh: 'উচ্চ ঝুঁকি',
      sevHigh: 'উচ্চ তীব্রতা',
      sevMedium: 'মাঝারি তীব্রতা',
      sevLow: 'কম তীব্রতা',
      matchedEvidence: 'প্রাপ্ত প্রমাণ: ',
      recommendedActionTitle: 'প্রস্তাবিত পরবর্তী পদক্ষেপ',
      verifyInSafePay: 'SafePay-তে স্বাধীনভাবে যাচাই করুন',
      whySuspicious: 'এটি কেন সন্দেহজনক মনে হচ্ছে?',
      redFlagsHeading: 'শনাক্তকৃত সতর্কতা',
      noFlagsText:
        'নির্দিষ্ট কোনো নিয়ম সংকেত মেলেনি। তবুও যেকোনো পেমেন্টের আগে প্রেরককে স্বাধীনভাবে যাচাই করুন।',
      analyseAnother: 'আরেকটি বার্তা যাচাই করুন',
      copyReport: 'নিরাপত্তা রিপোর্ট কপি করুন',
      reportCopied: 'রিপোর্ট কপি হয়েছে',
      reportPattern: 'এই ধরনটি রিপোর্ট করুন',
    },
    qr: {
      pageTitle: 'QR পেমেন্ট দিকনির্দেশনা স্ক্যানার',
      pageSubtitle: 'ব্রাউজারেই QR ডেটা ডিকোড করুন এবং রিফান্ড বনাম পেমেন্ট অসঙ্গতি ধরুন।',
      step1Title: '১. QR কোড স্ক্যান বা আপলোড করুন',
      step1Desc: 'SatarkPay আপনার ব্রাউজারেই QR ছবি ডিকোড করে এবং কখনোই পেমেন্ট করে না।',
      useCamera: 'ক্যামেরা ব্যবহার করুন',
      stopCamera: 'ক্যামেরা বন্ধ করুন',
      uploadQrImage: 'QR ছবি আপলোড করুন',
      noQrLoaded: 'এখনো কোনো QR ছবি লোড হয়নি',
      noQrLoadedSub: 'একটি QR ছবি আপলোড করুন বা নিচ থেকে নমুনা QR বেছে নিন।',
      step2Label: '২. প্রেরকের দাবি অনুযায়ী এই QR কী করে?',
      claimLabels: {
        receive_refund: 'বার্তার দাবি অনুযায়ী আমি রিফান্ড / ক্যাশব্যাক পাব',
        pay_bill: 'বিল, চালান বা মার্চেন্ট অর্ডারের পেমেন্ট করা',
        send_money: 'পরিচিত কাউকে টাকা পাঠানো',
        other_unsure: 'অন্যান্য / নিশ্চিত নই',
      },
      scanInspectBtn: 'QR স্ক্যান ও যাচাই করুন',
      inspectingBtn: 'QR যাচাই হচ্ছে…',
      clearBtn: 'মুছুন',
      syntheticTitle: 'নমুনা QR ছবি দিয়ে পরীক্ষা করুন:',
      syntheticLabels: {
        'qr-refund-trap': 'নমুনা রিফান্ড-ফাঁদ QR',
        'qr-electricity-bill': 'নমুনা বিদ্যুৎ বিচ্ছিন্ন QR',
        'qr-non-payment-url': 'পেমেন্ট-বিহীন URL QR',
      },
      emptyTitle: 'QR যাচাইয়ের রিপোর্ট এখানে দেখাবে',
      emptyBody:
        'আমরা ডিকোড করা পেমেন্ট তথ্য যাচাই করি, নিশ্চিত হলেই দিক নির্ধারণ করি এবং ভুয়া রিফান্ড QR হলে সতর্ক করি।',
      contradictionTitle: 'অসঙ্গতি শনাক্ত হয়েছে: রিফান্ড দাবি বনাম পেমেন্ট অনুরোধ QR',
      contradictionBody:
        'প্রেরক রিফান্ড পাওয়ার দাবি করলেও এই QR-এ upi://pay টাকা পাঠানোর অনুরোধ রয়েছে। UPI অ্যাপে এগোলে আপনার অ্যাকাউন্ট থেকে টাকা কেটে যাবে।',
      decodedInfoTitle: 'ডিকোড করা QR তথ্য',
      decodeStatus: 'ডিকোড অবস্থা',
      decodedLocally: 'স্থানীয়ভাবে ডিকোড করা',
      notDecoded: 'ডিকোড হয়নি',
      paymentDirection: 'পেমেন্ট দিকনির্দেশনা',
      dirPaymentRequest: 'ডেবিট / টাকা পাঠানোর অনুরোধ',
      dirCredit: 'ক্রেডিট',
      dirUnknown: 'অজানা (নির্ভরযোগ্যভাবে নির্ধারণ করা যায়নি)',
      recipientUpi: 'প্রাপক UPI ID',
      recipientName: 'প্রাপকের নাম',
      encodedAmount: 'উল্লিখিত পরিমাণ',
      notPresent: 'নেই',
      notSpecified: 'উল্লিখিত নয়',
      maskedPayload: 'মাস্ক করা QR ডেটা',
      verifyOrgBtn: 'সংস্থা স্বাধীনভাবে যাচাই করুন',
      disclaimer:
        'QR কোড ডিকোড হওয়া মানেই প্রাপক আসল তা প্রমাণিত হয় না। টাকা পাওয়ার জন্য কখনোই QR স্ক্যান করবেন না বা UPI PIN দেবেন না।',
      errFormat: 'অনুগ্রহ করে PNG, JPG বা JPEG QR ছবি আপলোড করুন।',
      errCameraUnavailable: 'এই ব্রাউজারে ক্যামেরা উপলব্ধ নয়। অনুগ্রহ করে QR ছবি আপলোড করুন।',
      errCameraDenied:
        'ক্যামেরা অনুমতি দেওয়া হয়নি বা ক্যামেরা পাওয়া যায়নি। QR ছবি আপলোড করুন বা নিচের নমুনা ব্যবহার করুন।',
      errAnalyze: 'এখন QR ডেটা বিশ্লেষণ করা যাচ্ছে না।',
      statusDecoded: 'QR ডিকোড ও যাচাই সম্পন্ন হয়েছে। কোনো পেমেন্ট শুরু হয়নি।',
      statusNotDetected: 'ছবিতে পাঠযোগ্য QR কোড পাওয়া যায়নি। পরিষ্কার ছবি দিন।',
      statusReady: 'QR ছবি লোড হয়েছে। দেখতে "QR স্ক্যান ও যাচাই করুন" ক্লিক করুন।',
      statusNoPayload: 'ছবি লোড হয়েছে, কিন্তু স্বয়ংক্রিয়ভাবে কোনো QR ডেটা পাওয়া যায়নি।',
    },
    safepay: {
      pageTitle: 'বিশ্বাস করার আগে যাচাই করুন',
      pageSubtitle: 'পেমেন্ট অনুরোধে উল্লিখিত সংস্থাগুলোর অফিসিয়াল ওয়েব ঠিকানা স্বাধীনভাবে খুঁজে নিন।',
      bannerTitle: 'গুরুত্বপূর্ণ স্বাধীন যাচাই বিজ্ঞপ্তি',
      bannerBody:
        'এখানে সঠিক বিল বা রেকর্ড মিললেও আপনার পাওয়া বার্তাটি আসল বলে প্রমাণিত হয় না। অফিসিয়াল ওয়েবসাইট নিজে খুলে নিশ্চিত হোন।',
      searchLabel: 'সংস্থা বা পোর্টাল খুঁজুন',
      searchPlaceholder: 'যেমন Parivahan, Mahavitaran, RBI, India Post...',
      categoryLabel: 'সংস্থার বিভাগ',
      categories: {
        all: 'সব বিভাগ',
        traffic_challan: 'ট্রাফিক চালান',
        electricity_provider: 'বিদ্যুৎ সংস্থা',
        banking: 'ব্যাংকিং',
        government_services: 'সরকারি সেবা',
        delivery_services: 'ডেলিভারি সেবা',
      },
      searchBtn: 'খুঁজুন',
      noResultsTitle: 'নমুনা তালিকায় মিল পাওয়া যায়নি',
      noResultsBody: 'অনুসন্ধান ফিল্টার মুছুন অথবা আপনার আসল বিল বা ব্যাংক কার্ডে লেখা অফিসিয়াল সাইটে যান।',
      resetFilters: 'ফিল্টার রিসেট করুন',
      curatedEntry: 'যাচাইকৃত নমুনা তালিকা',
      reviewedPrefix: 'পর্যালোচিত',
      officialDomain: 'অফিসিয়াল ডোমেইন',
      openWebsite: 'অফিসিয়াল ওয়েবসাইট খুলুন',
      modalTitle: 'অফিসিয়াল গন্তব্য নিশ্চিত করুন',
      modalBodyBefore: 'আপনি স্বাধীনভাবে সংগৃহীত অফিসিয়াল ওয়েবসাইটে যাচ্ছেন:',
      modalBodyAfter: 'তথ্য দেওয়ার আগে ব্রাউজারের অ্যাড্রেস বারে ডোমেইন যাচাই করুন:',
      modalReminder: 'মনে রাখবেন: এখানে আসল বিল পাওয়া মানেই SMS-এর লিংকটি আসল ছিল না।',
      cancel: 'বাতিল করুন',
      continueTo: 'এগিয়ে যান:',
    },
    community: {
      pageTitle: 'কমিউনিটি প্রতারণা তথ্য',
      pageSubtitle: 'সন্দেহজনক ধরন রিপোর্ট করুন এবং প্রচলিত প্রতারণার প্রবণতা নিরাপদে দেখুন।',
      bannerTitle: 'অযাচাইকৃত কমিউনিটি সংকেত',
      bannerBody:
        'সব কমিউনিটি রিপোর্ট ব্যবহারকারীদের জমা দেওয়া অভিযোগ এবং পর্যালোচনা না হওয়া পর্যন্ত অযাচাইকৃত থাকে। কখনোই OTP, UPI PIN, পাসওয়ার্ড বা ব্যাংক তথ্য দেবেন না।',
      totalReports: 'মোট কমিউনিটি রিপোর্ট',
      totalReportsSub: 'ডেমো + সেশন জমা',
      unverifiedCount: 'অযাচাইকৃত / পর্যালোচনাধীন',
      unverifiedCountSub: 'পর্যালোচনার অপেক্ষায়',
      reviewedPatterns: 'পর্যালোচিত ধরন',
      reviewedPatternsSub: 'নিশ্চিতকৃত পুনরাবৃত্ত নমুনা',
      formTitle: 'সন্দেহজনক ধরন রিপোর্ট করুন',
      formSub: 'অন্যদের পেমেন্টের আগে থামতে সাহায্য করুন। UPI PIN, OTP বা পাসওয়ার্ড কখনোই লিখবেন না।',
      categoryLabel: 'রিপোর্টের বিভাগ',
      upiLabel: 'সন্দেহজনক UPI ID (ঐচ্ছিক)',
      upiPlaceholder: 'যেমন refunddesk@okicici (প্রকাশ্যে মাস্ক থাকবে)',
      phoneLabel: 'ফোন নম্বর (ঐচ্ছিক)',
      phonePlaceholder: 'যেমন 98xxxxxx10',
      domainLabel: 'সন্দেহজনক ডোমেইন (ঐচ্ছিক)',
      domainPlaceholder: 'যেমন bit.ly/ebill-pay',
      patternLabel: 'বার্তার ধরন',
      patternPlaceholder: 'বার্তায় কী দাবি করা হয়েছে লিখুন (ব্যক্তিগত OTP বা অ্যাকাউন্ট নম্বর নয়)...',
      contextLabel: 'অতিরিক্ত তথ্য (ঐচ্ছিক)',
      contextPlaceholder: 'যেমন WhatsApp-এ রিফান্ডের নামে এসেছে',
      consentLabel:
        'আমি নিশ্চিত করছি এই রিপোর্টে কোনো OTP, UPI PIN, পাসওয়ার্ড বা ব্যক্তিগত ব্যাংক তথ্য নেই, এবং এটি অযাচাইকৃত কমিউনিটি সংকেত হিসেবে শেয়ার করতে সম্মতি দিচ্ছি।',
      errPattern: 'অনুগ্রহ করে কমপক্ষে ৮ অক্ষরে সন্দেহজনক বার্তার ধরন লিখুন।',
      errConsent: 'অনুগ্রহ করে সম্মতি দিন এবং কোনো সংবেদনশীল তথ্য নেই তা নিশ্চিত করুন।',
      errSubmit: 'এখন রিপোর্ট জমা দেওয়া যায়নি। আবার চেষ্টা করুন।',
      successMsg: 'ধন্যবাদ। আপনার রিপোর্ট অযাচাইকৃত হিসেবে নথিভুক্ত হয়েছে এবং কমিউনিটি প্রবণতায় যোগ হয়েছে।',
      submitBtn: 'কমিউনিটি রিপোর্ট জমা দিন',
      submittingBtn: 'রিপোর্ট পাঠানো হচ্ছে…',
      commonCategories: 'সর্বাধিক রিপোর্ট করা বিভাগ',
      weeklyVolume: 'সাপ্তাহিক রিপোর্ট সংখ্যা',
      weeklyVolumeSub: 'রিপোর্ট জমার প্রবণতা',
      recentReportsTitle: 'সম্প্রতি রিপোর্ট করা ধরন',
      allegationsNote: 'পর্যালোচনা পর্যন্ত কেবল অভিযোগ',
      colCategoryPattern: 'বিভাগ ও ধরন',
      colIndicator: 'সংকেত (মাস্ক করা)',
      colStatus: 'অবস্থা',
      colReports: 'রিপোর্ট',
      statusConfirmed: 'নিশ্চিতকৃত ধরন',
      statusUnderReview: 'পর্যালোচনাধীন (অযাচাইকৃত)',
      statusRejected: 'প্রত্যাখ্যাত',
      statusUnverified: 'অযাচাইকৃত জমা',
      categoryNames: {
        'Fake Refund': 'নকল রিফান্ড',
        'Electricity Bill Scam': 'বিদ্যুৎ বিল প্রতারণা',
        'Traffic Challan Scam': 'ট্রাফিক চালান প্রতারণা',
        'Bank / KYC Impersonation': 'ব্যাংক / KYC ছদ্মবেশ',
        'Fake Delivery / Parcel': 'নকল ডেলিভারি / পার্সেল',
        'Suspicious QR Payment': 'সন্দেহজনক QR পেমেন্ট',
        Other: 'অন্যান্য',
      },
    },
  },
};
