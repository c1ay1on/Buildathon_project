import { Language } from '../types';

export interface ShellAndLandingStrings {
  nav: {
    overview: string;
    analyseMessage: string;
    qrScanner: string;
    safePayVerification: string;
    communityReports: string;
    settings: string;
    home: string;
    analyseShort: string;
    qrScanShort: string;
    verifyShort: string;
    profileShort: string;
    collapseSidebar: string;
    expandSidebar: string;
    guestMode: string;
    signInOptional: string;
    signInWithGoogle: string;
    signingIn: string;
    signIn: string;
    signOut: string;
    signingOut: string;
  };
  landing: {
    tagline: string;
    navHowItWorks: string;
    navRiskSignals: string;
    navSafePay: string;
    navDashboard: string;
    navAnalyseCta: string;
    heroTitle: string;
    heroSubtitle: string;
    heroCtaPrimary: string;
    heroCtaSecondary: string;
    heroBullet1: string;
    heroBullet2: string;
    heroBullet3: string;
    previewHeader: string;
    previewSubmittedLabel: string;
    previewRiskTitle: string;
    previewFlag1: string;
    previewFlag2: string;
    previewFlag3: string;
    previewAction: string;
    previewOpenDashboard: string;
    howTitle: string;
    howSubtitle: string;
    howSteps: Array<{ step: string; desc: string }>;
    formatsTitle: string;
    formatsSubtitle: string;
    smsTitle: string;
    smsDesc: string;
    smsCta: string;
    qrTitle: string;
    qrDesc: string;
    qrCta: string;
    signalsTitle: string;
    signalsDesc: string;
    signalsRows: Array<{ signal: string; detail: string }>;
    verifyTitle: string;
    verifyDesc: string;
    verifyCta: string;
    communityTitle: string;
    communityDesc: string;
    communityCta: string;
    privacyTitle: string;
    privacyDesc: string;
    privacyCta: string;
    footerTagline: string;
  };
  settings: {
    pageTitle: string;
    pageSubtitle: string;
    accountHeading: string;
    signedInBadge: string;
    signedInDesc: string;
    guestAccountDesc: string;
    dismiss: string;
    profileHeading: string;
    syncedNote: string;
    localNote: string;
    displayName: string;
    region: string;
    saveProfile: string;
    profileUpdated: string;
    langAppearanceHeading: string;
    preferredLanguageLabel: string;
    preferredLanguageDesc: string;
    themeModeLabel: string;
    themeModeDesc: string;
    light: string;
    dark: string;
    privacyHeading: string;
    privacyDesc: string;
    resetHistory: string;
    historyCleared: string;
    aboutTitle: string;
    aboutDesc: string;
    helpTitle: string;
    helpDescPrefix: string;
    helpDescOr: string;
  };
}

export const SHELL_AND_LANDING_STRINGS: Record<Language, ShellAndLandingStrings> = {
  en: {
    nav: {
      overview: 'Overview',
      analyseMessage: 'Analyse Message',
      qrScanner: 'QR Scanner',
      safePayVerification: 'SafePay Verification',
      communityReports: 'Community Reports',
      settings: 'Settings',
      home: 'Home',
      analyseShort: 'Analyse',
      qrScanShort: 'QR Scan',
      verifyShort: 'Verify',
      profileShort: 'Profile',
      collapseSidebar: 'Collapse sidebar',
      expandSidebar: 'Expand sidebar',
      guestMode: 'Guest Mode',
      signInOptional: 'Sign-in optional',
      signInWithGoogle: 'Sign in with Google',
      signingIn: 'Signing in…',
      signIn: 'Sign in',
      signOut: 'Sign out',
      signingOut: 'Signing out…',
    },
    landing: {
      tagline: 'SatarkPay · Pause. Check. Pay Safely.',
      navHowItWorks: 'How It Works',
      navRiskSignals: 'Risk Signals',
      navSafePay: 'SafePay',
      navDashboard: 'Dashboard',
      navAnalyseCta: 'Analyse a Message',
      heroTitle: "Before You Pay, Know What You're Trusting.",
      heroSubtitle:
        'Detect suspicious payment requests, understand scam signals, and verify claims before you transfer money.',
      heroCtaPrimary: 'Analyse a Message',
      heroCtaSecondary: 'Explore How It Works',
      heroBullet1: 'No sign-in required for checks',
      heroBullet2: '5 Indian languages supported',
      heroBullet3: 'Never asks for UPI PIN or OTP',
      previewHeader: 'Sample Safety Inspection · Electricity Bill SMS',
      previewSubmittedLabel: 'Submitted text',
      previewRiskTitle: 'High Risk · Possible Electricity Scam',
      previewFlag1: 'Urgent disconnection threat detected (“disconnected tonight”)',
      previewFlag2: 'Shortened external payment link detected (“bit.ly/ebill-urgent”)',
      previewFlag3: 'Directs recipient to call a personal 10-digit mobile number',
      previewAction: "Do not click the link. Verify directly on the utility's official portal.",
      previewOpenDashboard: 'Open Dashboard',
      howTitle: 'How SatarkPay Works',
      howSubtitle: 'Three steps to inspect a payment request before opening your UPI app.',
      howSteps: [
        {
          step: '01. Submit what you received',
          desc: 'Paste an SMS or WhatsApp message, upload a payment screenshot, scan a QR code, or check a UPI ID.',
        },
        {
          step: '02. Inspect exact red flags',
          desc: 'Review a 0–100 heuristic score, the exact matched phrases, and plain explanations in your preferred language.',
        },
        {
          step: '03. Verify independently',
          desc: 'Skip links embedded in messages. Use SafePay to look up reviewed official portals and confirm bills yourself.',
        },
      ],
      formatsTitle: 'Analyse Messages, Links, Screenshots, and QR Codes',
      formatsSubtitle: 'Inspect common payment scam formats without signing in or granting bank access.',
      smsTitle: 'SMS, WhatsApp & Payment Screenshots',
      smsDesc:
        'Flags artificial urgency, shortened URLs, personal mobile escalation numbers, and requests for OTPs or UPI PINs. Screenshot uploads include an editable text review step so you can fix OCR mistakes before scoring.',
      smsCta: 'Open Message & Screenshot Check',
      qrTitle: 'QR Payment Direction Truth',
      qrDesc:
        'Decodes UPI payment payloads locally and flags contradictions—such as a message promising a refund while the QR encodes an outgoing payment request.',
      qrCta: 'Open QR Scanner',
      signalsTitle: 'Understand Risk Signals',
      signalsDesc:
        'SatarkPay shows the exact phrase or structural signal behind every warning. Scores are heuristic indicators—never guaranteed detection or proof of safety.',
      signalsRows: [
        {
          signal: 'Urgent threat or deadline',
          detail: 'Threats of midnight power cuts, blocked KYC, or court summons.',
        },
        {
          signal: 'PIN, OTP, or screen-share request',
          detail: 'Asking for UPI PINs or remote access apps like AnyDesk or QuickSupport.',
        },
        {
          signal: 'Refund vs. Payment QR contradiction',
          detail: 'Claiming you will receive money when the encoded QR asks you to pay.',
        },
        {
          signal: 'Shortened or look-alike links',
          detail: 'Links hiding the true destination or imitating official .gov.in portals.',
        },
      ],
      verifyTitle: 'Independently Verify Organisations',
      verifyDesc:
        'SafePay provides a curated directory of reviewed official portals such as echallan.parivahan.gov.in and cybercrime.gov.in. Even if a real bill or challan exists, that never proves an unsolicited SMS is authentic.',
      verifyCta: 'Browse SafePay Directory',
      communityTitle: 'Community Scam Intelligence',
      communityDesc:
        'Report recurring scam templates, suspicious domains, or deceptive payment patterns to warn others. All submissions remain clearly marked as community-submitted and unverified until reviewed.',
      communityCta: 'View Community Patterns',
      privacyTitle: 'Privacy & Safety Commitments',
      privacyDesc:
        'SatarkPay never asks for your UPI PIN, OTP, card CVV, or banking passwords. It never initiates payments or opens suspicious links automatically. Low-risk scores mean few known patterns were matched—always verify independently when unsure.',
      privacyCta: 'Go to Safety Dashboard',
      footerTagline: 'SatarkPay — Pause. Check. Pay Safely.',
    },
    settings: {
      pageTitle: 'Settings & Profile',
      pageSubtitle: 'Manage optional sign-in, language, theme, and privacy preferences.',
      accountHeading: 'Account & Optional Sign-In',
      signedInBadge: 'Signed in with Google',
      signedInDesc: 'Your preferences and newly run safety checks sync automatically to your account.',
      guestAccountDesc:
        'Signing in is completely optional. You can inspect SMS messages, screenshots, QR codes, and UPI IDs as a guest. Sign in with Google only if you want to save your check history and settings across sessions.',
      dismiss: 'Dismiss',
      profileHeading: 'Profile Preferences',
      syncedNote: 'Synced with your Google account',
      localNote: 'Stored locally in this browser',
      displayName: 'Display Name',
      region: 'Region',
      saveProfile: 'Save Profile',
      profileUpdated: 'Profile updated',
      langAppearanceHeading: 'Language & Appearance',
      preferredLanguageLabel: 'Preferred Language',
      preferredLanguageDesc: 'Switch interface, explanations, red flags, and actions across languages.',
      themeModeLabel: 'Theme Mode',
      themeModeDesc: 'Choose light or dark interface surfaces.',
      light: 'Light',
      dark: 'Dark',
      privacyHeading: 'Privacy & Local History',
      privacyDesc:
        "SatarkPay never asks for or stores UPI PINs, OTPs, card CVVs, or banking passwords. Guest session checks stay in your browser's local storage; signed-in accounts store masked safety summaries privately in your account.",
      resetHistory: 'Reset Local History',
      historyCleared: 'Local analysis & report history reset to default state.',
      aboutTitle: 'About SatarkPay',
      aboutDesc:
        'SatarkPay (UPI Scam Shield) helps people pause, inspect suspicious payment messages and QR codes, and verify claimed organisations independently. Heuristic scores are warning indicators—not guaranteed fraud detection.',
      helpTitle: 'Help & Emergency Support',
      helpDescPrefix:
        'If you have already lost money or shared sensitive banking details in India, report immediately via the National Cyber Crime Helpline',
      helpDescOr: 'or at',
    },
  },
  hi: {
    nav: {
      overview: 'ओवरव्यू',
      analyseMessage: 'संदेश जाँचें',
      qrScanner: 'QR स्कैनर',
      safePayVerification: 'SafePay सत्यापन',
      communityReports: 'समुदाय रिपोर्ट',
      settings: 'सेटिंग्स',
      home: 'होम',
      analyseShort: 'जाँचें',
      qrScanShort: 'QR स्कैन',
      verifyShort: 'सत्यापन',
      profileShort: 'प्रोफ़ाइल',
      collapseSidebar: 'साइडबार छोटा करें',
      expandSidebar: 'साइडबार बड़ा करें',
      guestMode: 'गेस्ट मोड',
      signInOptional: 'साइन-इन वैकल्पिक है',
      signInWithGoogle: 'Google से साइन इन करें',
      signingIn: 'साइन इन हो रहा है…',
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      signingOut: 'साइन आउट हो रहा है…',
    },
    landing: {
      tagline: 'SatarkPay · रुकें. जाँचें. सुरक्षित भुगतान करें.',
      navHowItWorks: 'यह कैसे काम करता है',
      navRiskSignals: 'जोखिम संकेत',
      navSafePay: 'SafePay',
      navDashboard: 'डैशबोर्ड',
      navAnalyseCta: 'संदेश जाँचें',
      heroTitle: 'भुगतान करने से पहले जानें कि आप किस पर भरोसा कर रहे हैं।',
      heroSubtitle:
        'पैसे ट्रांसफ़र करने से पहले संदिग्ध भुगतान अनुरोधों को पहचानें, ठगी के संकेत समझें और दावों की स्वतंत्र जाँच करें।',
      heroCtaPrimary: 'संदेश जाँचें',
      heroCtaSecondary: 'जानें यह कैसे काम करता है',
      heroBullet1: 'जाँच के लिए साइन-इन आवश्यक नहीं',
      heroBullet2: '5 भारतीय भाषाओं में उपलब्ध',
      heroBullet3: 'UPI PIN या OTP कभी नहीं माँगता',
      previewHeader: 'नमूना सुरक्षा जाँच · बिजली बिल SMS',
      previewSubmittedLabel: 'दर्ज किया गया संदेश',
      previewRiskTitle: 'उच्च जोखिम · संभावित बिजली बिल घोटाला',
      previewFlag1: 'तुरंत कनेक्शन काटने की धमकी (“disconnected tonight”)',
      previewFlag2: 'संदिग्ध छोटा किया गया भुगतान लिंक (“bit.ly/ebill-urgent”)',
      previewFlag3: 'व्यक्तिगत 10-अंकीय मोबाइल नंबर पर कॉल करने को कहा गया',
      previewAction: 'लिंक पर क्लिक न करें। बिजली कंपनी के आधिकारिक पोर्टल पर स्वयं जाँचें।',
      previewOpenDashboard: 'डैशबोर्ड खोलें',
      howTitle: 'SatarkPay कैसे काम करता है',
      howSubtitle: 'अपना UPI ऐप खोलने से पहले किसी भी भुगतान अनुरोध को जाँचने के तीन चरण।',
      howSteps: [
        {
          step: '01. प्राप्त संदेश दर्ज करें',
          desc: 'SMS या WhatsApp संदेश पेस्ट करें, स्क्रीनशॉट अपलोड करें, QR कोड स्कैन करें या UPI ID जाँचें।',
        },
        {
          step: '02. सटीक चेतावनी संकेत देखें',
          desc: '0–100 जोखिम स्कोर, मिले हुए सटीक वाक्यांश और अपनी भाषा में सरल स्पष्टीकरण देखें।',
        },
        {
          step: '03. स्वतंत्र रूप से सत्यापित करें',
          desc: 'संदेश में दिए लिंक छोड़ें। SafePay से आधिकारिक पोर्टल खोजें और बिल की स्वयं पुष्टि करें।',
        },
      ],
      formatsTitle: 'संदेश, लिंक, स्क्रीनशॉट और QR कोड की जाँच करें',
      formatsSubtitle: 'साइन इन किए बिना या बैंक एक्सेस दिए बिना सामान्य भुगतान ठगी के तरीकों की जाँच करें।',
      smsTitle: 'SMS, WhatsApp और भुगतान स्क्रीनशॉट',
      smsDesc:
        'तत्काल दबाव, छोटे किए गए URL, व्यक्तिगत मोबाइल नंबर और OTP या UPI PIN की माँग को पहचानता है। स्क्रीनशॉट अपलोड में स्कोरिंग से पहले टेक्स्ट सुधारने का विकल्प भी है।',
      smsCta: 'संदेश और स्क्रीनशॉट जाँच खोलें',
      qrTitle: 'QR भुगतान दिशा की सच्चाई',
      qrDesc:
        'UPI QR डेटा को स्थानीय रूप से डिकोड करता है और विरोधाभास बताता है—जैसे रिफ़ंड का वादा जबकि QR पैसे भेजने का अनुरोध हो।',
      qrCta: 'QR स्कैनर खोलें',
      signalsTitle: 'जोखिम संकेतों को समझें',
      signalsDesc:
        'SatarkPay हर चेतावनी के पीछे का सटीक वाक्यांश या संकेत दिखाता है। ये स्कोर अनुमानित संकेत हैं—सुरक्षा की गारंटी नहीं।',
      signalsRows: [
        {
          signal: 'तत्काल धमकी या समय-सीमा',
          detail: 'आज रात बिजली कटने, KYC ब्लॉक होने या कोर्ट समन की धमकी।',
        },
        {
          signal: 'PIN, OTP या स्क्रीन-शेयर की माँग',
          detail: 'UPI PIN या AnyDesk व QuickSupport जैसे रिमोट ऐप माँगना।',
        },
        {
          signal: 'रिफ़ंड बनाम भुगतान QR विरोधाभास',
          detail: 'पैसे मिलने का दावा जबकि QR कोड आपसे पैसे काटने के लिए हो।',
        },
        {
          signal: 'छोटे या नकली दिखने वाले लिंक',
          detail: 'असली वेबसाइट छुपाने वाले या आधिकारिक .gov.in पोर्टल की नकल करने वाले लिंक।',
        },
      ],
      verifyTitle: 'संस्थाओं का स्वतंत्र सत्यापन करें',
      verifyDesc:
        'SafePay में echallan.parivahan.gov.in और cybercrime.gov.in जैसे समीक्षित आधिकारिक पोर्टल शामिल हैं। असली बिल या चालान मौजूद होने से भी अनजान SMS असली साबित नहीं होता।',
      verifyCta: 'SafePay निर्देशिका देखें',
      communityTitle: 'समुदाय ठगी जानकारी',
      communityDesc:
        'दूसरों को सावधान करने के लिए बार-बार आने वाले ठगी पैटर्न या संदिग्ध डोमेन रिपोर्ट करें। समीक्षा तक सभी रिपोर्ट असत्यापित मानी जाती हैं।',
      communityCta: 'समुदाय ट्रेंड देखें',
      privacyTitle: 'गोपनीयता और सुरक्षा प्रतिबद्धता',
      privacyDesc:
        'SatarkPay कभी आपका UPI PIN, OTP, CVV या बैंकिंग पासवर्ड नहीं माँगता। यह न तो भुगतान शुरू करता है और न ही संदिग्ध लिंक अपने-आप खोलता है।',
      privacyCta: 'सुरक्षा डैशबोर्ड पर जाएँ',
      footerTagline: 'SatarkPay — रुकें. जाँचें. सुरक्षित भुगतान करें.',
    },
    settings: {
      pageTitle: 'सेटिंग्स और प्रोफ़ाइल',
      pageSubtitle: 'वैकल्पिक साइन-इन, भाषा, थीम और गोपनीयता प्राथमिकताएँ प्रबंधित करें।',
      accountHeading: 'खाता और वैकल्पिक साइन-इन',
      signedInBadge: 'Google से साइन इन हैं',
      signedInDesc: 'आपकी प्राथमिकताएँ और नई सुरक्षा जाँचें आपके खाते में अपने-आप सिंक होती हैं।',
      guestAccountDesc:
        'साइन इन करना पूरी तरह वैकल्पिक है। आप गेस्ट के रूप में भी संदेश, स्क्रीनशॉट, QR और UPI जाँच सकते हैं। इतिहास और सेटिंग्स सहेजने के लिए Google से साइन इन करें।',
      dismiss: 'बंद करें',
      profileHeading: 'प्रोफ़ाइल प्राथमिकताएँ',
      syncedNote: 'आपके Google खाते से सिंक',
      localNote: 'इस ब्राउज़र में स्थानीय रूप से सहेजा गया',
      displayName: 'प्रदर्शित नाम',
      region: 'क्षेत्र',
      saveProfile: 'प्रोफ़ाइल सहेजें',
      profileUpdated: 'प्रोफ़ाइल अपडेट हो गई',
      langAppearanceHeading: 'भाषा और रूप-रंग',
      preferredLanguageLabel: 'पसंदीदा भाषा',
      preferredLanguageDesc: 'पूरे ऐप का इंटरफ़ेस, स्पष्टीकरण और चेतावनी संकेत भाषा बदलें।',
      themeModeLabel: 'थीम मोड',
      themeModeDesc: 'लाइट या डार्क इंटरफ़ेस चुनें।',
      light: 'लाइट',
      dark: 'डार्क',
      privacyHeading: 'गोपनीयता और स्थानीय इतिहास',
      privacyDesc:
        'SatarkPay कभी भी UPI PIN, OTP, कार्ड CVV या बैंकिंग पासवर्ड नहीं माँगता और न ही सहेजता है। गेस्ट जाँचें आपके ब्राउज़र में रहती हैं; साइन-इन खातों में संक्षिप्त विवरण निजी रूप से सहेजे जाते हैं।',
      resetHistory: 'स्थानीय इतिहास रीसेट करें',
      historyCleared: 'स्थानीय विश्लेषण और रिपोर्ट इतिहास रीसेट हो गया।',
      aboutTitle: 'SatarkPay के बारे में',
      aboutDesc:
        'SatarkPay (UPI Scam Shield) लोगों को रुकने, संदिग्ध भुगतान संदेशों व QR कोड की जाँच करने और संस्थाओं को स्वतंत्र रूप से सत्यापित करने में मदद करता है।',
      helpTitle: 'सहायता और आपातकालीन समर्थन',
      helpDescPrefix:
        'यदि भारत में आपने पहले ही पैसे खो दिए हैं या संवेदनशील बैंकिंग विवरण साझा कर दिया है, तो तुरंत राष्ट्रीय साइबर क्राइम हेल्पलाइन पर रिपोर्ट करें:',
      helpDescOr: 'या वेबसाइट पर जाएँ:',
    },
  },
  mr: {
    nav: {
      overview: 'सारांश',
      analyseMessage: 'संदेश तपासा',
      qrScanner: 'QR स्कॅनर',
      safePayVerification: 'SafePay पडताळणी',
      communityReports: 'समुदाय अहवाल',
      settings: 'सेटिंग्ज',
      home: 'मुख्यपृष्ठ',
      analyseShort: 'तपासा',
      qrScanShort: 'QR स्कॅन',
      verifyShort: 'पडताळणी',
      profileShort: 'प्रोफाइल',
      collapseSidebar: 'साइडबार लहान करा',
      expandSidebar: 'साइडबार मोठा करा',
      guestMode: 'गेस्ट मोड',
      signInOptional: 'साइन-इन ऐच्छिक आहे',
      signInWithGoogle: 'Google ने साइन इन करा',
      signingIn: 'साइन इन होत आहे…',
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      signingOut: 'साइन आउट होत आहे…',
    },
    landing: {
      tagline: 'SatarkPay · थांबा. तपासा. सुरक्षित पेमेंट करा.',
      navHowItWorks: 'हे कसे कार्य करते',
      navRiskSignals: 'धोका संकेत',
      navSafePay: 'SafePay',
      navDashboard: 'डॅशबोर्ड',
      navAnalyseCta: 'संदेश तपासा',
      heroTitle: 'पैसे पाठवण्यापूर्वी तुम्ही कोणावर विश्वास ठेवताय हे जाणून घ्या.',
      heroSubtitle:
        'पैसे ट्रान्सफर करण्यापूर्वी संशयास्पद पेमेंट विनंत्या ओळखा, फसवणुकीचे संकेत समजून घ्या आणि दाव्यांची स्वतंत्रपणे पडताळणी करा.',
      heroCtaPrimary: 'संदेश तपासा',
      heroCtaSecondary: 'हे कसे कार्य करते पहा',
      heroBullet1: 'तपासणीसाठी साइन-इन आवश्यक नाही',
      heroBullet2: '५ भारतीय भाषांमध्ये उपलब्ध',
      heroBullet3: 'UPI PIN किंवा OTP कधीही विचारत नाही',
      previewHeader: 'नमुना सुरक्षा तपासणी · वीज बिल SMS',
      previewSubmittedLabel: 'तपासलेला मजकूर',
      previewRiskTitle: 'उच्च धोका · संभाव्य वीज बिल फसवणूक',
      previewFlag1: 'तातडीने कनेक्शन तोडण्याची धमकी (“disconnected tonight”)',
      previewFlag2: 'संशयास्पद लहान केलेली पेमेंट लिंक (“bit.ly/ebill-urgent”)',
      previewFlag3: 'वैयक्तिक १०-अंकी मोबाईल क्रमांकावर कॉल करण्यास सांगितले आहे',
      previewAction: 'लिंकवर क्लिक करू नका. वीज कंपनीच्या अधिकृत पोर्टलवर स्वतः तपासा.',
      previewOpenDashboard: 'डॅशबोर्ड उघडा',
      howTitle: 'SatarkPay कसे कार्य करते',
      howSubtitle: 'तुमचे UPI अ‍ॅप उघडण्यापूर्वी पेमेंट विनंती तपासण्याचे तीन टप्पे.',
      howSteps: [
        {
          step: '०१. मिळालेला संदेश द्या',
          desc: 'SMS किंवा WhatsApp संदेश पेस्ट करा, स्क्रीनशॉट अपलोड करा, QR कोड स्कॅन करा किंवा UPI ID तपासा.',
        },
        {
          step: '०२. अचूक धोक्याचे संकेत पहा',
          desc: '०–१०० जोखीम गुण, जुळलेले नेमके शब्द आणि तुमच्या भाषेत सोपे स्पष्टीकरण पहा.',
        },
        {
          step: '०३. स्वतंत्रपणे पडताळणी करा',
          desc: 'संदेशातील लिंक टाळा. SafePay वापरून अधिकृत पोर्टल शोधा आणि बिलाची स्वतः खात्री करा.',
        },
      ],
      formatsTitle: 'संदेश, लिंक, स्क्रीनशॉट आणि QR कोड तपासा',
      formatsSubtitle: 'साइन-इन न करता किंवा बँक प्रवेश न देता सामान्य पेमेंट फसवणूक प्रकार तपासा.',
      smsTitle: 'SMS, WhatsApp आणि पेमेंट स्क्रीनशॉट',
      smsDesc:
        'कृत्रिम घाई, लहान केलेले URL, वैयक्तिक मोबाईल क्रमांक आणि OTP किंवा UPI PIN ची मागणी ओळखते. स्क्रीनशॉट अपलोडमध्ये तपासणीपूर्वी मजकूर दुरुस्त करण्याची सोय आहे.',
      smsCta: 'संदेश आणि स्क्रीनशॉट तपासणी उघडा',
      qrTitle: 'QR पेमेंट दिशेचे सत्य',
      qrDesc:
        'UPI QR डेटा तुमच्या डिव्हाइसवर डिकोड करते आणि विसंगती दाखवते—उदा. रिफंडचे आश्वासन असताना QR मधून पैसे कापण्याची विनंती असणे.',
      qrCta: 'QR स्कॅनर उघडा',
      signalsTitle: 'धोका संकेत समजून घ्या',
      signalsDesc:
        'SatarkPay प्रत्येक इशाऱ्यामागील नेमका शब्द किंवा संकेत दाखवते. हे गुण केवळ मार्गदर्शक संकेत आहेत—सुरक्षिततेची हमी नाहीत.',
      signalsRows: [
        {
          signal: 'तातडीची धमकी किंवा अंतिम मुदत',
          detail: 'रात्री वीज तोडणे, KYC बंद करणे किंवा कोर्टाची नोटीस असल्याची धमकी.',
        },
        {
          signal: 'PIN, OTP किंवा स्क्रीन-शेअरची मागणी',
          detail: 'UPI PIN किंवा AnyDesk व QuickSupport सारखे रिमोट अ‍ॅप्स मागणे.',
        },
        {
          signal: 'रिफंड विरुद्ध पेमेंट QR विसंगती',
          detail: 'पैसे मिळणार असल्याचा दावा पण QR कोड पैसे पाठवण्यासाठी असणे.',
        },
        {
          signal: 'लहान केलेल्या किंवा बनावट लिंक',
          detail: 'मूळ पत्ता लपवणाऱ्या किंवा अधिकृत .gov.in पोर्टलची नक्कल करणाऱ्या लिंक.',
        },
      ],
      verifyTitle: 'संस्थांची स्वतंत्र पडताळणी करा',
      verifyDesc:
        'SafePay मध्ये echallan.parivahan.gov.in आणि cybercrime.gov.in सारख्या तपासलेल्या अधिकृत पोर्टलची यादी आहे. खरे बिल किंवा चलन असले तरी अनोळखी SMS खरा ठरत नाही.',
      verifyCta: 'SafePay निर्देशिका पहा',
      communityTitle: 'समुदाय फसवणूक माहिती',
      communityDesc:
        'इतरांना सावध करण्यासाठी वारंवार येणारे फसवणूक नमुने किंवा संशयास्पद डोमेन नोंदवा. समीक्षेपर्यंत सर्व नोंदी अप्रमाणित मानल्या जातात.',
      communityCta: 'समुदाय अहवाल पहा',
      privacyTitle: 'गोपनीयता आणि सुरक्षा वचनबद्धता',
      privacyDesc:
        'SatarkPay कधीही तुमचा UPI PIN, OTP, CVV किंवा बँकिंग पासवर्ड विचारत नाही. ते पेमेंट सुरू करत नाही किंवा संशयास्पद लिंक आपोआप उघडत नाही.',
      privacyCta: 'सुरक्षा डॅशबोर्डवर जा',
      footerTagline: 'SatarkPay — थांबा. तपासा. सुरक्षित पेमेंट करा.',
    },
    settings: {
      pageTitle: 'सेटिंग्ज आणि प्रोफाइल',
      pageSubtitle: 'ऐच्छिक साइन-इन, भाषा, थीम आणि गोपनीयता प्राधान्ये व्यवस्थापित करा.',
      accountHeading: 'खाते आणि ऐच्छिक साइन-इन',
      signedInBadge: 'Google ने साइन इन केले आहे',
      signedInDesc: 'तुमची प्राधान्ये आणि नवीन सुरक्षा तपासण्या तुमच्या खात्यात आपोआप सिंक होतात.',
      guestAccountDesc:
        'साइन-इन पूर्णपणे ऐच्छिक आहे. तुम्ही गेस्ट म्हणूनही SMS, स्क्रीनशॉट, QR आणि UPI तपासू शकता. इतिहास आणि सेटिंग्ज जतन करण्यासाठी Google ने साइन इन करा.',
      dismiss: 'बंद करा',
      profileHeading: 'प्रोफाइल प्राधान्ये',
      syncedNote: 'तुमच्या Google खात्याशी सिंक',
      localNote: 'या ब्राउझरमध्ये स्थानिकरीत्या जतन केलेले',
      displayName: 'प्रदर्शित नाव',
      region: 'प्रदेश',
      saveProfile: 'प्रोफाइल जतन करा',
      profileUpdated: 'प्रोफाइल अद्यतनित झाले',
      langAppearanceHeading: 'भाषा आणि स्वरूप',
      preferredLanguageLabel: 'पसंतीची भाषा',
      preferredLanguageDesc: 'संपूर्ण अ‍ॅपचा इंटरफेस, स्पष्टीकरणे आणि इशाऱ्यांची भाषा बदला.',
      themeModeLabel: 'थीम मोड',
      themeModeDesc: 'लाइट किंवा डार्क इंटरफेस निवडा.',
      light: 'लाइट',
      dark: 'डार्क',
      privacyHeading: 'गोपनीयता आणि स्थानिक इतिहास',
      privacyDesc:
        'SatarkPay कधीही UPI PIN, OTP, कार्ड CVV किंवा बँकिंग पासवर्ड विचारत नाही व साठवत नाही. गेस्ट तपासण्या तुमच्या ब्राउझरमध्ये राहतात; साइन-इन खात्यात सारांश खाजगीरीत्या जतन होतो.',
      resetHistory: 'स्थानिक इतिहास रीसेट करा',
      historyCleared: 'स्थानिक तपासणी आणि अहवाल इतिहास रीसेट केला.',
      aboutTitle: 'SatarkPay बद्दल',
      aboutDesc:
        'SatarkPay (UPI Scam Shield) लोकांना थांबून संशयास्पद पेमेंट संदेश व QR कोड तपासण्यास आणि संस्थांची स्वतंत्र पडताळणी करण्यास मदत करते.',
      helpTitle: 'मदत आणि आपत्कालीन सहाय्य',
      helpDescPrefix:
        'भारतात तुमचे पैसे आधीच गमावले असतील किंवा संवेदनशील बँकिंग माहिती शेअर केली असेल, तर तात्काळ राष्ट्रीय सायबर क्राइम हेल्पलाइनवर तक्रार करा:',
      helpDescOr: 'किंवा येथे भेट द्या:',
    },
  },
  ta: {
    nav: {
      overview: 'மேலோட்டம்',
      analyseMessage: 'செய்தியைச் சோதிக்கவும்',
      qrScanner: 'QR ஸ்கேனர்',
      safePayVerification: 'SafePay சரிபார்ப்பு',
      communityReports: 'சமூக புகார்கள்',
      settings: 'அமைப்புகள்',
      home: 'முகப்பு',
      analyseShort: 'சோதனை',
      qrScanShort: 'QR ஸ்கேன்',
      verifyShort: 'சரிபார்',
      profileShort: 'சுயவிவரம்',
      collapseSidebar: 'பக்கப்பட்டியைச் சுருக்கு',
      expandSidebar: 'பக்கப்பட்டியை விரிவாக்கு',
      guestMode: 'விருந்தினர் முறை',
      signInOptional: 'உள்நுழைவு விருப்பமானது',
      signInWithGoogle: 'Google மூலம் உள்நுழையவும்',
      signingIn: 'உள்நுழைகிறது…',
      signIn: 'உள்நுழைக',
      signOut: 'வெளியேறு',
      signingOut: 'வெளியேறுகிறது…',
    },
    landing: {
      tagline: 'SatarkPay · நிறுத்துங்கள். சோதியுங்கள். பாதுகாப்பாகச் செலுத்துங்கள்.',
      navHowItWorks: 'எப்படி வேலை செய்கிறது',
      navRiskSignals: 'அபாய அறிகுறிகள்',
      navSafePay: 'SafePay',
      navDashboard: 'டாஷ்போர்டு',
      navAnalyseCta: 'செய்தியைச் சோதிக்கவும்',
      heroTitle: 'பணம் செலுத்தும் முன் யாரை நம்புகிறீர்கள் என்பதைத் தெரிந்துகொள்ளுங்கள்.',
      heroSubtitle:
        'பணம் அனுப்பும் முன் சந்தேகத்திற்குரிய கட்டண கோரிக்கைகளைக் கண்டறியவும், மோசடி அறிகுறிகளைப் புரிந்துகொள்ளவும், சுயாதீனமாகச் சரிபார்க்கவும்.',
      heroCtaPrimary: 'செய்தியைச் சோதிக்கவும்',
      heroCtaSecondary: 'எப்படி வேலை செய்கிறது பார்க்கவும்',
      heroBullet1: 'சோதனைக்கு உள்நுழைவு தேவையில்லை',
      heroBullet2: '5 இந்திய மொழிகளில் கிடைக்கிறது',
      heroBullet3: 'UPI PIN அல்லது OTP ஒருபோதும் கேட்பதில்லை',
      previewHeader: 'மாதிரி பாதுகாப்பு சோதனை · மின்சார கட்டண SMS',
      previewSubmittedLabel: 'சமர்ப்பிக்கப்பட்ட உரை',
      previewRiskTitle: 'அதிக அபாயம் · மின்சார கட்டண மோசடி வாய்ப்பு',
      previewFlag1: 'உடனடி மின் இணைப்புத் துண்டிப்பு மிரட்டல் (“disconnected tonight”)',
      previewFlag2: 'சுருக்கப்பட்ட வெளிப்புற கட்டண இணைப்பு (“bit.ly/ebill-urgent”)',
      previewFlag3: 'தனிப்பட்ட 10 இலக்க மொபைல் எண்ணை அழைக்குமாறு கூறுகிறது',
      previewAction: 'இணைப்பைக் கிளிக் செய்யாதீர்கள். மின்சார நிறுவனத்தின் அதிகாரப்பூர்வ தளத்தில் சரிபார்க்கவும்.',
      previewOpenDashboard: 'டாஷ்போர்டைத் திறக்கவும்',
      howTitle: 'SatarkPay எப்படி வேலை செய்கிறது',
      howSubtitle: 'உங்கள் UPI செயலியைத் திறக்கும் முன் கட்டண கோரிக்கையைச் சோதிக்கும் மூன்று படிகள்.',
      howSteps: [
        {
          step: '01. பெற்ற செய்தியைச் சமர்ப்பிக்கவும்',
          desc: 'SMS அல்லது WhatsApp செய்தியை ஒட்டவும், ஸ்கிரீன்ஷாட் பதிவேற்றவும், QR குறியீட்டை ஸ்கேன் செய்யவும் அல்லது UPI ID-ஐச் சோதிக்கவும்.',
        },
        {
          step: '02. துல்லியமான எச்சரிக்கைகளைப் பார்க்கவும்',
          desc: '0–100 அபாய மதிப்பெண், பொருந்திய சொற்கள் மற்றும் உங்கள் மொழியில் எளிய விளக்கங்களைப் பார்க்கவும்.',
        },
        {
          step: '03. சுயாதீனமாகச் சரிபார்க்கவும்',
          desc: 'செய்தியில் உள்ள இணைப்புகளைத் தவிர்க்கவும். SafePay மூலம் அதிகாரப்பூர்வ தளங்களைத் திறந்து நீங்களே உறுதிப்படுத்தவும்.',
        },
      ],
      formatsTitle: 'செய்திகள், இணைப்புகள், ஸ்கிரீன்ஷாட்கள் மற்றும் QR குறியீடுகளைச் சோதிக்கவும்',
      formatsSubtitle: 'உள்நுழையாமலோ வங்கி அணுகல் வழங்காமலோ பொதுவான கட்டண மோசடிகளைச் சோதிக்கவும்.',
      smsTitle: 'SMS, WhatsApp & கட்டண ஸ்கிரீன்ஷாட்கள்',
      smsDesc:
        'செயற்கையான அவசரம், சுருக்கப்பட்ட URLகள், தனிப்பட்ட மொபைல் எண்கள் மற்றும் OTP/UPI PIN கோரிக்கைகளைக் கண்டறிகிறது. ஸ்கிரீன்ஷாட்டில் உள்ள உரையைத் திருத்தும் வசதியும் உள்ளது.',
      smsCta: 'செய்தி & ஸ்கிரீன்ஷாட் சோதனையைத் திறக்கவும்',
      qrTitle: 'QR கட்டணத் திசை உண்மை',
      qrDesc:
        'UPI QR தகவலை உங்கள் உலாவியிலேயே டிகோட் செய்து முரண்பாடுகளைக் காட்டுகிறது—எ.கா. பணம் திரும்பப் பெறுவதாகக் கூறி பணம் அனுப்பும் QR.',
      qrCta: 'QR ஸ்கேனரைத் திறக்கவும்',
      signalsTitle: 'அபாய அறிகுறிகளைப் புரிந்துகொள்ளுங்கள்',
      signalsDesc:
        'ஒவ்வொரு எச்சரிக்கைக்குப் பின்னும் உள்ள துல்லியமான சொல் அல்லது அறிகுறியை SatarkPay காட்டுகிறது. இந்த மதிப்பெண்கள் வழிகாட்டி மட்டுமே—உத்தரவாதம் அல்ல.',
      signalsRows: [
        {
          signal: 'அவசர மிரட்டல் அல்லது காலக்கெடு',
          detail: 'இன்றிரவு மின்சாரம் துண்டிக்கப்படும், KYC முடக்கப்படும் அல்லது நீதிமன்ற சம்மன் மிரட்டல்.',
        },
        {
          signal: 'PIN, OTP அல்லது திரைப் பகிர்வு கோரிக்கை',
          detail: 'UPI PIN அல்லது AnyDesk, QuickSupport போன்ற செயலிகளைக் கேட்பது.',
        },
        {
          signal: 'ரீஃபண்ட் vs. கட்டண QR முரண்பாடு',
          detail: 'பணம் வரும் எனக் கூறி உங்கள் கணக்கிலிருந்து பணம் அனுப்பும் QR குறியீடு.',
        },
        {
          signal: 'சுருக்கப்பட்ட அல்லது போலி இணைப்புகள்',
          detail: 'உண்மையான முகவரியை மறைக்கும் அல்லது .gov.in தளங்களைப் போல் தோற்றமளிக்கும் இணைப்புகள்.',
        },
      ],
      verifyTitle: 'நிறுவனங்களைச் சுயாதீனமாகச் சரிபார்க்கவும்',
      verifyDesc:
        'echallan.parivahan.gov.in மற்றும் cybercrime.gov.in போன்ற சரிபார்க்கப்பட்ட அதிகாரப்பூர்வ தளங்களை SafePay தொகுத்து வழங்குகிறது. உண்மையான பில் இருந்தாலும், அது ஒரு SMS-ஐ உண்மையாக்காது.',
      verifyCta: 'SafePay பட்டியலைப் பார்க்கவும்',
      communityTitle: 'சமூக மோசடித் தகவல்',
      communityDesc:
        'மற்றவர்களை எச்சரிக்க மீண்டும் வரும் மோசடி முறைகள் அல்லது சந்தேகத்திற்கிடமான தளங்களைப் புகாரளிக்கவும். ஆய்வு செய்யப்படும் வரை புகார்கள் சரிபார்க்கப்படாதவையாகவே இருக்கும்.',
      communityCta: 'சமூகப் போக்குகளைப் பார்க்கவும்',
      privacyTitle: 'தனியுரிமை மற்றும் பாதுகாப்பு உறுதிமொழி',
      privacyDesc:
        'SatarkPay ஒருபோதும் உங்கள் UPI PIN, OTP, CVV அல்லது வங்கி கடவுச்சொற்களைக் கேட்பதில்லை. பணப் பரிவர்த்தனையைத் தொடங்காது; சந்தேக இணைப்புகளைத் தானாகத் திறக்காது.',
      privacyCta: 'பாதுகாப்பு டாஷ்போர்டுக்குச் செல்லவும்',
      footerTagline: 'SatarkPay — நிறுத்துங்கள். சோதியுங்கள். பாதுகாப்பாகச் செலுத்துங்கள்.',
    },
    settings: {
      pageTitle: 'அமைப்புகள் & சுயவிவரம்',
      pageSubtitle: 'விருப்ப உள்நுழைவு, மொழி, தீம் மற்றும் தனியுரிமை விருப்பங்களை நிர்வகிக்கவும்.',
      accountHeading: 'கணக்கு & விருப்ப உள்நுழைவு',
      signedInBadge: 'Google மூலம் உள்நுழைந்துள்ளீர்கள்',
      signedInDesc: 'உங்கள் விருப்பங்களும் புதிய பாதுகாப்பு சோதனைகளும் உங்கள் கணக்கில் தானாகச் சேமிக்கப்படும்.',
      guestAccountDesc:
        'உள்நுழைவது முற்றிலும் விருப்பமானது. விருந்தினராகவே SMS, ஸ்கிரீன்ஷாட், QR மற்றும் UPI சோதனைகளைச் செய்யலாம். வரலாற்றைச் சேமிக்க விரும்பினால் Google மூலம் உள்நுழையவும்.',
      dismiss: 'மூடு',
      profileHeading: 'சுயவிவர விருப்பங்கள்',
      syncedNote: 'உங்கள் Google கணக்குடன் இணைக்கப்பட்டது',
      localNote: 'இந்த உலாவியில் உள்ளூரில் சேமிக்கப்பட்டது',
      displayName: 'காட்சிப் பெயர்',
      region: 'பகுதி',
      saveProfile: 'சுயவிவரத்தைச் சேமி',
      profileUpdated: 'சுயவிவரம் புதுப்பிக்கப்பட்டது',
      langAppearanceHeading: 'மொழி & தோற்றம்',
      preferredLanguageLabel: 'விருப்ப மொழி',
      preferredLanguageDesc: 'முகப்பு, விளக்கங்கள், எச்சரிக்கைகள் மற்றும் செயல்களின் மொழியை மாற்றவும்.',
      themeModeLabel: 'தீம் முறை',
      themeModeDesc: 'வெளிச்சம் அல்லது இருள் தோற்றத்தைத் தேர்ந்தெடுக்கவும்.',
      light: 'வெளிச்சம்',
      dark: 'இருள்',
      privacyHeading: 'தனியுரிமை & உள்ளூர் வரலாறு',
      privacyDesc:
        'SatarkPay ஒருபோதும் UPI PIN, OTP, CVV அல்லது வங்கி கடவுச்சொற்களைக் கேட்பதில்லை அல்லது சேமிப்பதில்லை. விருந்தினர் சோதனைகள் உலாவியில் இருக்கும்; உள்நுழைந்த கணக்குகளில் சுருக்கங்கள் தனிப்பட்ட முறையில் சேமிக்கப்படும்.',
      resetHistory: 'உள்ளூர் வரலாற்றை மீட்டமை',
      historyCleared: 'உள்ளூர் சோதனை மற்றும் புகார் வரலாறு மீட்டமைக்கப்பட்டது.',
      aboutTitle: 'SatarkPay பற்றி',
      aboutDesc:
        'SatarkPay (UPI Scam Shield) சந்தேகத்திற்குரிய கட்டணச் செய்திகள் மற்றும் QR குறியீடுகளைச் சோதித்து நிறுவனங்களைச் சுயாதீனமாகச் சரிபார்க்க உதவுகிறது.',
      helpTitle: 'உதவி & அவசரத் தொடர்பு',
      helpDescPrefix:
        'இந்தியாவில் ஏற்கனவே பணத்தை இழந்திருந்தாலோ முக்கிய வங்கி விவரங்களைப் பகிர்ந்திருந்தாலோ உடனடியாக தேசிய சைபர் குற்ற உதவி எண்ணில் புகாரளிக்கவும்:',
      helpDescOr: 'அல்லது இந்தத் தளத்தில்:',
    },
  },
  bn: {
    nav: {
      overview: 'সংক্ষিপ্ত বিবরণ',
      analyseMessage: 'বার্তা যাচাই',
      qrScanner: 'QR স্ক্যানার',
      safePayVerification: 'SafePay যাচাই',
      communityReports: 'কমিউনিটি রিপোর্ট',
      settings: 'সেটিংস',
      home: 'হোম',
      analyseShort: 'যাচাই',
      qrScanShort: 'QR স্ক্যান',
      verifyShort: 'সততা যাচাই',
      profileShort: 'প্রোফাইল',
      collapseSidebar: 'সাইডবার ছোট করুন',
      expandSidebar: 'সাইডবার বড় করুন',
      guestMode: 'গেস্ট মোড',
      signInOptional: 'সাইন-ইন ঐচ্ছিক',
      signInWithGoogle: 'Google দিয়ে সাইন ইন',
      signingIn: 'সাইন ইন হচ্ছে…',
      signIn: 'সাইন ইন',
      signOut: 'সাইন আউট',
      signingOut: 'সাইন আউট হচ্ছে…',
    },
    landing: {
      tagline: 'SatarkPay · থামুন. যাচাই করুন. নিরাপদে পেমেন্ট করুন.',
      navHowItWorks: 'কিভাবে কাজ করে',
      navRiskSignals: 'ঝুঁকির সংকেত',
      navSafePay: 'SafePay',
      navDashboard: 'ড্যাশবোর্ড',
      navAnalyseCta: 'বার্তা যাচাই করুন',
      heroTitle: 'পেমেন্ট করার আগে জেনে নিন কাকে বিশ্বাস করছেন।',
      heroSubtitle:
        'টাকা পাঠানোর আগে সন্দেহজনক পেমেন্ট অনুরোধ চিনুন, প্রতারণার সংকেত বুঝুন এবং দাবিগুলো স্বাধীনভাবে যাচাই করুন।',
      heroCtaPrimary: 'বার্তা যাচাই করুন',
      heroCtaSecondary: 'কিভাবে কাজ করে দেখুন',
      heroBullet1: 'যাচাইয়ের জন্য সাইন-ইন প্রয়োজন নেই',
      heroBullet2: '৫টি ভারতীয় ভাষায় উপলব্ধ',
      heroBullet3: 'কখনোই UPI PIN বা OTP চায় না',
      previewHeader: 'নমুনা নিরাপত্তা পরীক্ষা · বিদ্যুৎ বিল SMS',
      previewSubmittedLabel: 'জমা দেওয়া বার্তা',
      previewRiskTitle: 'উচ্চ ঝুঁকি · সম্ভাব্য বিদ্যুৎ বিল প্রতারণা',
      previewFlag1: 'দ্রুত সংযোগ বিচ্ছিন্ন করার হুমকি (“disconnected tonight”)',
      previewFlag2: 'সংক্ষিপ্ত করা বাহ্যিক পেমেন্ট লিংক (“bit.ly/ebill-urgent”)',
      previewFlag3: 'ব্যক্তিগত ১০-অঙ্কের মোবাইল নম্বরে কল করতে বলা হয়েছে',
      previewAction: 'লিংকে ক্লিক করবেন না। বিদ্যুৎ সংস্থার অফিসিয়াল পোর্টালে নিজে যাচাই করুন।',
      previewOpenDashboard: 'ড্যাশবোর্ড খুলুন',
      howTitle: 'SatarkPay কিভাবে কাজ করে',
      howSubtitle: 'আপনার UPI অ্যাপ খোলার আগে পেমেন্ট অনুরোধ যাচাই করার তিনটি ধাপ।',
      howSteps: [
        {
          step: '০১. প্রাপ্ত বার্তা জমা দিন',
          desc: 'SMS বা WhatsApp বার্তা পেস্ট করুন, পেমেন্ট স্ক্রিনশট আপলোড করুন, QR কোড স্ক্যান করুন বা UPI ID যাচাই করুন।',
        },
        {
          step: '০২. সুনির্দিষ্ট সতর্কতা দেখুন',
          desc: '০–১০০ ঝুঁকি স্কোর, মিলে যাওয়া শব্দগুচ্ছ এবং আপনার ভাষায় সহজ ব্যাখ্যা দেখুন।',
        },
        {
          step: '০৩. স্বাধীনভাবে যাচাই করুন',
          desc: 'বার্তার ভেতরের লিংক এড়িয়ে চলুন। SafePay থেকে অফিসিয়াল পোর্টাল খুঁজে নিজেই বিল যাচাই করুন।',
        },
      ],
      formatsTitle: 'বার্তা, লিংক, স্ক্রিনশট এবং QR কোড যাচাই করুন',
      formatsSubtitle: 'সাইন-ইন না করে বা ব্যাংক অ্যাক্সেস না দিয়েই প্রচলিত পেমেন্ট প্রতারণা যাচাই করুন।',
      smsTitle: 'SMS, WhatsApp ও পেমেন্ট স্ক্রিনশট',
      smsDesc:
        'কৃত্রিম তাড়াহুড়ো, সংক্ষিপ্ত URL, ব্যক্তিগত মোবাইল নম্বর এবং OTP বা UPI PIN চাওয়ার সংকেত শনাক্ত করে। স্ক্রিনশট আপলোডে যাচাইয়ের আগে লেখা সম্পাদনার সুবিধা রয়েছে।',
      smsCta: 'বার্তা ও স্ক্রিনশট যাচাই খুলুন',
      qrTitle: 'QR পেমেন্ট দিকনির্দেশনা যাচাই',
      qrDesc:
        'ব্রাউজারেই UPI QR ডেটা ডিকোড করে এবং অসঙ্গতি ধরে—যেমন রিফান্ডের দাবি অথচ QR কোডটি টাকা পাঠানোর অনুরোধ।',
      qrCta: 'QR স্ক্যানার খুলুন',
      signalsTitle: 'ঝুঁকির সংকেত বুঝুন',
      signalsDesc:
        'SatarkPay প্রতিটি সতর্কতার পেছনের সুনির্দিষ্ট শব্দ বা সংকেত দেখায়। এই স্কোর কেবল নির্দেশক—নিরাপত্তার নিশ্চয়তা নয়।',
      signalsRows: [
        {
          signal: 'জরুরি হুমকি বা সময়সীমা',
          detail: 'আজ রাতে বিদ্যুৎ কাটা, KYC বন্ধ বা আদালতের সমনের হুমকি।',
        },
        {
          signal: 'PIN, OTP বা স্ক্রিন-শেয়ারের অনুরোধ',
          detail: 'UPI PIN অথবা AnyDesk ও QuickSupport-এর মতো রিমোট অ্যাপ চাওয়া।',
        },
        {
          signal: 'রিফান্ড বনাম পেমেন্ট QR অসঙ্গতি',
          detail: 'টাকা পাওয়ার দাবি অথচ QR কোড আপনার অ্যাকাউন্ট থেকে টাকা কাটার জন্য।',
        },
        {
          signal: 'সংক্ষিপ্ত বা নকল লিংক',
          detail: 'আসল ঠিকানা লুকানো বা .gov.in পোর্টালের অনুকরণকারী লিংক।',
        },
      ],
      verifyTitle: 'স্বাধীনভাবে সংস্থা যাচাই করুন',
      verifyDesc:
        'SafePay-তে echallan.parivahan.gov.in এবং cybercrime.gov.in-এর মতো যাচাইকৃত অফিসিয়াল পোর্টালের তালিকা রয়েছে। আসল বিল থাকলেও অজানা SMS সত্য প্রমাণিত হয় না।',
      verifyCta: 'SafePay তালিকা দেখুন',
      communityTitle: 'কমিউনিটি প্রতারণা তথ্য',
      communityDesc:
        'অন্যদের সতর্ক করতে বারবার দেখা প্রতারণার ধরন বা সন্দেহজনক ডোমেইন রিপোর্ট করুন। পর্যালোচনা না হওয়া পর্যন্ত সব রিপোর্ট অযাচাইকৃত হিসেবে চিহ্নিত থাকে।',
      communityCta: 'কমিউনিটি প্রবণতা দেখুন',
      privacyTitle: 'গোপনীয়তা ও নিরাপত্তা প্রতিশ্রুতি',
      privacyDesc:
        'SatarkPay কখনোই আপনার UPI PIN, OTP, CVV বা ব্যাংকিং পাসওয়ার্ড চায় না। এটি পেমেন্ট শুরু করে না বা সন্দেহজনক লিংক স্বয়ংক্রিয়ভাবে খোলে না।',
      privacyCta: 'নিরাপত্তা ড্যাশবোর্ডে যান',
      footerTagline: 'SatarkPay — থামুন. যাচাই করুন. নিরাপদে পেমেন্ট করুন.',
    },
    settings: {
      pageTitle: 'সেটিংস ও প্রোফাইল',
      pageSubtitle: 'ঐচ্ছিক সাইন-ইন, ভাষা, থিম এবং গোপনীয়তার পছন্দ পরিচালনা করুন।',
      accountHeading: 'অ্যাকাউন্ট ও ঐচ্ছিক সাইন-ইন',
      signedInBadge: 'Google দিয়ে সাইন ইন করা হয়েছে',
      signedInDesc: 'আপনার পছন্দ এবং নতুন নিরাপত্তা যাচাইগুলো স্বয়ংক্রিয়ভাবে আপনার অ্যাকাউন্টে সিঙ্ক হয়।',
      guestAccountDesc:
        'সাইন ইন করা সম্পূর্ণ ঐচ্ছিক। গেস্ট হিসেবেই SMS, স্ক্রিনশট, QR এবং UPI যাচাই করতে পারেন। ইতিহাস ও সেটিংস সংরক্ষণ করতে Google দিয়ে সাইন ইন করুন।',
      dismiss: 'বন্ধ করুন',
      profileHeading: 'প্রোফাইল পছন্দ',
      syncedNote: 'আপনার Google অ্যাকাউন্টের সাথে সিঙ্ক করা',
      localNote: 'এই ব্রাউজারে স্থানীয়ভাবে সংরক্ষিত',
      displayName: 'প্রদর্শিত নাম',
      region: 'অঞ্চল',
      saveProfile: 'প্রোফাইল সংরক্ষণ করুন',
      profileUpdated: 'প্রোফাইল আপডেট হয়েছে',
      langAppearanceHeading: 'ভাষা ও চেহারা',
      preferredLanguageLabel: 'পছন্দের ভাষা',
      preferredLanguageDesc: 'পুরো অ্যাপের ইন্টারফেস, ব্যাখ্যা ও সতর্কবার্তার ভাষা পরিবর্তন করুন।',
      themeModeLabel: 'থিম মোড',
      themeModeDesc: 'লাইট বা ডার্ক ইন্টারফেস বেছে নিন।',
      light: 'লাইট',
      dark: 'ডার্ক',
      privacyHeading: 'গোপনীয়তা ও স্থানীয় ইতিহাস',
      privacyDesc:
        'SatarkPay কখনোই UPI PIN, OTP, কার্ড CVV বা ব্যাংকিং পাসওয়ার্ড চায় না বা সংরক্ষণ করে না। গেস্ট যাচাইগুলো ব্রাউজারেই থাকে; সাইন-ইন করা অ্যাকাউন্টে সারসংক্ষেপ ব্যক্তিগতভাবে সংরক্ষিত হয়।',
      resetHistory: 'স্থানীয় ইতিহাস রিসেট করুন',
      historyCleared: 'স্থানীয় বিশ্লেষণ ও রিপোর্ট ইতিহাস রিসেট হয়েছে।',
      aboutTitle: 'SatarkPay সম্পর্কে',
      aboutDesc:
        'SatarkPay (UPI Scam Shield) মানুষকে থামতে, সন্দেহজনক পেমেন্ট বার্তা ও QR কোড যাচাই করতে এবং সংস্থাগুলোকে স্বাধীনভাবে পরীক্ষা করতে সাহায্য করে।',
      helpTitle: 'সহায়তা ও জরুরি সাপোর্ট',
      helpDescPrefix:
        'ভারতে আপনি যদি ইতিমধ্যেই টাকা হারিয়ে থাকেন বা সংবেদনশীল ব্যাংকিং তথ্য শেয়ার করে থাকেন, অবিলম্বে জাতীয় সাইবার ক্রাইম হেল্পলাইনে রিপোর্ট করুন:',
      helpDescOr: 'অথবা ওয়েবসাইটে যান:',
    },
  },
};
