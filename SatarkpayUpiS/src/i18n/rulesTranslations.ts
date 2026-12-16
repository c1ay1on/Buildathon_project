import { AnalysisResult, Language, RedFlag } from '../types';

interface RuleLocaleEntry {
  title: Record<Language, string>;
  explanation: Record<Language, string>;
}

export const RULE_TRANSLATIONS: Record<string, RuleLocaleEntry> = {
  CREDENTIAL_REQUEST: {
    title: {
      en: 'Requests OTP, UPI PIN, or banking credentials',
      hi: 'OTP, UPI PIN या बैंकिंग विवरण माँगा जा रहा है',
      mr: 'OTP, UPI PIN किंवा बँकिंग तपशील मागितला जात आहे',
      ta: 'OTP, UPI PIN அல்லது வங்கி விவரங்கள் கேட்கப்படுகின்றன',
      bn: 'OTP, UPI PIN বা ব্যাংকিং তথ্য চাওয়া হচ্ছে',
    },
    explanation: {
      en: 'Legitimate banks, merchants, and government bodies never ask for your UPI PIN, OTP, CVV, or password to receive money or update KYC.',
      hi: 'कोई भी असली बैंक, मर्चेंट या सरकारी संस्था पैसे भेजने या KYC अपडेट करने के लिए कभी आपका UPI PIN, OTP, CVV या पासवर्ड नहीं माँगती।',
      mr: 'कोणतीही खरी बँक, दुकानदार किंवा सरकारी संस्था पैसे पाठवण्यासाठी किंवा KYC साठी तुमचा UPI PIN, OTP, CVV किंवा पासवर्ड विचारत नाही.',
      ta: 'உண்மையான வங்கிகள், வணிகர்கள் அல்லது அரசு அமைப்புகள் பணம் பெறவோ KYC புதுப்பிக்கவோ உங்கள் UPI PIN, OTP, CVV அல்லது கடவுச்சொல்லைக் கேட்பதில்லை.',
      bn: 'আসল ব্যাংক, ব্যবসায়ী বা সরকারি সংস্থা কখনোই টাকা পাঠাতে বা KYC আপডেট করতে আপনার UPI PIN, OTP, CVV বা পাসওয়ার্ড চায় না।',
    },
  },
  REMOTE_ACCESS_APP: {
    title: {
      en: 'Asks to install screen-sharing or remote access app',
      hi: 'स्क्रीन-शेयरिंग या रिमोट एक्सेस ऐप इंस्टॉल करने को कहा गया',
      mr: 'स्क्रीन-शेअरिंग किंवा रिमोट अ‍ॅक्सेस अ‍ॅप इन्स्टॉल करण्यास सांगितले',
      ta: 'திரைப் பகிர்வு அல்லது தொலைநிலை அணுகல் செயலி நிறுவக் கேட்கிறது',
      bn: 'স্ক্রিন-শেয়ারিং বা রিমোট অ্যাক্সেস অ্যাপ ইনস্টল করতে বলা হয়েছে',
    },
    explanation: {
      en: 'Scammers ask victims to install AnyDesk, TeamViewer, or QuickSupport to view OTPs and control banking apps remotely.',
      hi: 'ठग पीड़ितों से AnyDesk, TeamViewer या QuickSupport जैसे ऐप इंस्टॉल करवाते हैं ताकि वे आपके OTP देख सकें और फ़ोन नियंत्रित कर सकें।',
      mr: 'फसवणूक करणारे AnyDesk, TeamViewer किंवा QuickSupport इन्स्टॉल करायला लावून तुमचे OTP पाहतात आणि फोनवर नियंत्रण मिळवतात.',
      ta: 'மோசடியாளர்கள் AnyDesk, TeamViewer அல்லது QuickSupport நிறுவச் சொல்லி உங்கள் OTP-களைப் பார்த்து வங்கி செயலிகளைக் கட்டுப்படுத்துவார்கள்.',
      bn: 'প্রতারকরা AnyDesk, TeamViewer বা QuickSupport ইনস্টল করিয়ে আপনার OTP দেখে নেয় এবং দূর থেকে ফোন নিয়ন্ত্রণ করে।',
    },
  },
  REFUND_PAYMENT_BAIT: {
    title: {
      en: 'Claims a refund or prize requires scanning a QR or approving a request',
      hi: 'रिफ़ंड या इनाम पाने के लिए QR स्कैन या पेमेंट अप्रूव करने का दावा',
      mr: 'रिफंड किंवा बक्षीस मिळवण्यासाठी QR स्कॅन किंवा विनंती मान्य करण्याचा दावा',
      ta: 'ரீஃபண்ட் அல்லது பரிசு பெற QR ஸ்கேன் செய்ய அல்லது கோரிக்கையை ஏற்கச் சொல்கிறது',
      bn: 'রিফান্ড বা পুরস্কার পেতে QR স্ক্যান বা অনুরোধ অনুমোদনের দাবি',
    },
    explanation: {
      en: 'You never need to scan a QR code, approve a collect request, or enter a UPI PIN to receive a refund or cashback.',
      hi: 'रिफ़ंड या कैशबैक प्राप्त करने के लिए कभी भी QR कोड स्कैन करने, पेमेंट रिक्वेस्ट अप्रूव करने या UPI PIN डालने की ज़रूरत नहीं होती।',
      mr: 'रिफंड किंवा कॅशबॅक मिळवण्यासाठी कधीही QR कोड स्कॅन करणे, पेमेंट विनंती मान्य करणे किंवा UPI PIN टाकणे आवश्यक नसते.',
      ta: 'ரீஃபண்ட் அல்லது கேஷ்பேக் பெற ஒருபோதும் QR ஸ்கேன் செய்யவோ பணக் கோரிக்கையை ஏற்கவோ UPI PIN உள்ளிடவோ தேவையில்லை.',
      bn: 'রিফান্ড বা ক্যাশব্যাক পাওয়ার জন্য কখনোই QR কোড স্ক্যান, কালেক্ট অনুরোধ অনুমোদন বা UPI PIN দেওয়ার দরকার হয় না।',
    },
  },
  URGENT_THREAT: {
    title: {
      en: 'Urgent deadline or threat of service disconnection / account block',
      hi: 'बिजली काटने या खाता बंद करने की तत्काल धमकी',
      mr: 'तातडीची मुदत किंवा सेवा तोडण्याची / खाते बंद करण्याची धमकी',
      ta: 'அவசர காலக்கெடு அல்லது சேவைத் துண்டிப்பு / கணக்கு முடக்க மிரட்டல்',
      bn: 'জরুরি সময়সীমা বা সংযোগ বিচ্ছিন্ন / অ্যাকাউন্ট বন্ধের হুমকি',
    },
    explanation: {
      en: 'Artificial urgency ("tonight", "within 2 hours", "immediately") is used to make you pay without checking official records.',
      hi: 'तुरंत कार्रवाई करने का दबाव ("आज रात", "2 घंटे में", "तत्काल") इसलिए बनाया जाता है ताकि आप आधिकारिक जाँच किए बिना पैसे भेज दें।',
      mr: 'कृत्रिम घाई ("आज रात्री", "२ तासांत", "तातडीने") निर्माण करून तुम्ही अधिकृत तपासणी न करता पैसे भरावेत असा प्रयत्न केला जातो.',
      ta: 'செயற்கையான அவசரம் ("இன்றிரவு", "2 மணி நேரத்தில்", "உடனடியாக") உருவாக்கி அதிகாரப்பூர்வமாகச் சரிபார்க்காமல் பணம் செலுத்தத் தூண்டுகிறார்கள்.',
      bn: 'কৃত্রিম তাড়াহুড়ো ("আজ রাতে", "২ ঘণ্টার মধ্যে", "অবিলম্বে") তৈরি করে অফিসিয়াল যাচাই ছাড়াই টাকা পাঠাতে বাধ্য করা হয়।',
    },
  },
  SUSPICIOUS_URL: {
    title: {
      en: 'Contains shortened, IP-based, or non-official payment link',
      hi: 'संदिग्ध, छोटा किया गया (shortened) या अनौपचारिक लिंक मिला',
      mr: 'लहान केलेली, IP-आधारित किंवा अनधिकृत पेमेंट लिंक आढळली',
      ta: 'சுருக்கப்பட்ட, IP-அடிப்படையிலான அல்லது அதிகாரப்பூர்வமற்ற கட்டண இணைப்பு உள்ளது',
      bn: 'সংক্ষিপ্ত করা, IP-ভিত্তিক বা অননুমোদিত পেমেন্ট লিংক রয়েছে',
    },
    explanation: {
      en: 'Shortened URLs and look-alike web domains hide the real destination and are commonly used in phishing messages.',
      hi: 'छोटे किए गए URL और नकली वेबसाइट डोमेन असली पते को छुपाते हैं और अक्सर फ़िशिंग संदेशों में इस्तेमाल होते हैं।',
      mr: 'लहान केलेल्या लिंक आणि बनावट डोमेन मूळ पत्ता लपवतात आणि फिशिंग संदेशांमध्ये वापरल्या जातात.',
      ta: 'சுருக்கப்பட்ட URLகளும் போலி டொமைன்களும் உண்மையான முகவரியை மறைத்து ஃபிஷிங் மோசடிகளில் பயன்படுத்தப்படுகின்றன.',
      bn: 'সংক্ষিপ্ত URL এবং নকল ওয়েব ডোমেইন আসল ঠিকানা লুকায় এবং ফিশিং বার্তায় ব্যবহৃত হয়।',
    },
  },
  IMPERSONATION_ELECTRICITY: {
    title: {
      en: 'Claims to be an electricity provider or bill officer',
      hi: 'बिजली विभाग या बिल अधिकारी होने का दावा',
      mr: 'वीज कंपनी किंवा बिल अधिकारी असल्याचा दावा',
      ta: 'மின்சார நிறுவனம் அல்லது கட்டண அதிகாரி எனக் கூறுகிறது',
      bn: 'বিদ্যুৎ সংস্থা বা বিল কর্মকর্তা হওয়ার দাবি',
    },
    explanation: {
      en: 'Scammers impersonate electricity officers and ask victims to call a personal mobile number or pay via an external link.',
      hi: 'ठग बिजली अधिकारी बनकर व्यक्तिगत मोबाइल नंबर पर कॉल करने या बाहरी लिंक से बिल भरने को कहते हैं।',
      mr: 'फसवणूक करणारे वीज अधिकारी असल्याचे भासवून वैयक्तिक मोबाईल क्रमांकावर कॉल करण्यास किंवा बाहेरील लिंकवरून बिल भरण्यास सांगतात.',
      ta: 'மோசடியாளர்கள் மின் வாரிய அதிகாரிகள் போல் நடித்து தனிப்பட்ட மொபைல் எண்ணை அழைக்கவோ வெளி இணைப்பில் செலுத்தவோ சொல்வார்கள்.',
      bn: 'প্রতারকরা বিদ্যুৎ কর্মকর্তা সেজে ব্যক্তিগত মোবাইল নম্বরে কল করতে বা বাহ্যিক লিংকে বিল দিতে বলে।',
    },
  },
  IMPERSONATION_CHALLAN: {
    title: {
      en: 'Claims an unpaid traffic challan or court notice',
      hi: 'ट्रैफ़िक चालान या कोर्ट नोटिस का दावा',
      mr: 'प्रलंबित ट्रॅफिक चलान किंवा कोर्ट नोटिसीचा दावा',
      ta: 'நிலுவையில் உள்ள போக்குவரத்து சலான் அல்லது நீதிமன்ற நோட்டீஸ் எனக் கூறுகிறது',
      bn: 'বকেয়া ট্রাফিক চালান বা আদালতের নোটিশের দাবি',
    },
    explanation: {
      en: 'Fake eChallan messages copy real government wording and attach look-alike links. Even if a real challan exists, verify only on echallan.parivahan.gov.in.',
      hi: 'नकली eChallan संदेश सरकारी भाषा की नकल करते हैं। यदि असली चालान हो भी, तो केवल echallan.parivahan.gov.in पर ही जाँचें।',
      mr: 'बनावट eChallan संदेश सरकारी भाषेची नक्कल करतात. खरे चलान असले तरी फक्त echallan.parivahan.gov.in वरच तपासा.',
      ta: 'போலி eChallan செய்திகள் அரசு வாசகங்களைப் போலவே இருக்கும். உண்மையான சலான் இருந்தாலும் echallan.parivahan.gov.in-ல் மட்டுமே சரிபார்க்கவும்.',
      bn: 'ভুয়া eChallan বার্তা সরকারি ভাষা অনুকরণ করে। আসল চালান থাকলেও কেবল echallan.parivahan.gov.in-এ যাচাই করুন।',
    },
  },
  IMPERSONATION_DELIVERY: {
    title: {
      en: 'Claims a failed delivery or customs fee for a parcel',
      hi: 'पार्सल डिलीवरी या कस्टम शुल्क का दावा',
      mr: 'पार्सल डिलिव्हरी अयशस्वी झाल्याचा किंवा कस्टम शुल्काचा दावा',
      ta: 'பார்சல் டெலிவரி தோல்வி அல்லது சுங்கக் கட்டணம் எனக் கூறுகிறது',
      bn: 'পার্সেল ডেলিভারি ব্যর্থ বা কাস্টমস ফি-এর দাবি',
    },
    explanation: {
      en: 'Messages asking for a small ₹10–₹50 address-update or redelivery fee via an unknown link often harvest payment details.',
      hi: 'अज्ञात लिंक के ज़रिए पता अपडेट या रीडिलीवरी के लिए ₹10–₹50 माँगने वाले संदेश अक्सर भुगतान जानकारी चुराते हैं।',
      mr: 'अनोळखी लिंकद्वारे पत्ता अद्यतनासाठी ₹१०–₹५० मागणारे संदेश अनेकदा पेमेंट तपशील चोरतात.',
      ta: 'அறியாத இணைப்பு மூலம் முகவரி புதுப்பிக்க ₹10–₹50 கேட்கும் செய்திகள் கட்டண விவரங்களைத் திருடக்கூடும்.',
      bn: 'অজানা লিংকের মাধ্যমে ঠিকানা আপডেটের জন্য ₹১০–₹৫০ চাওয়া বার্তা প্রায়ই পেমেন্ট তথ্য চুরি করে।',
    },
  },
  IMPERSONATION_BANK_KYC: {
    title: {
      en: 'Claims urgent bank KYC, PAN, or account verification',
      hi: 'तत्काल बैंक KYC, PAN या खाता सत्यापन का दावा',
      mr: 'तातडीच्या बँक KYC, PAN किंवा खाते पडताळणीचा दावा',
      ta: 'அவசர வங்கி KYC, PAN அல்லது கணக்குச் சரிபார்ப்பு எனக் கூறுகிறது',
      bn: 'জরুরি ব্যাংক KYC, PAN বা অ্যাকাউন্ট যাচাইয়ের দাবি',
    },
    explanation: {
      en: 'Banks do not suspend accounts via random SMS links or personal mobile numbers asking you to complete KYC immediately.',
      hi: 'बैंक अनजान SMS लिंक या व्यक्तिगत फ़ोन नंबर से तत्काल KYC पूरा करने के लिए खाता बंद करने की धमकी नहीं देते।',
      mr: 'बँका अनोळखी SMS लिंक किंवा वैयक्तिक फोन नंबरवरून तातडीने KYC पूर्ण न केल्यास खाते बंद करण्याची धमकी देत नाहीत.',
      ta: 'வங்கிகள் தெரியாத SMS இணைப்புகள் அல்லது தனிப்பட்ட எண்கள் மூலம் உடனடி KYC முடிக்கக் கூறி கணக்கை முடக்காது.',
      bn: 'ব্যাংক কখনোই অচেনা SMS লিংক বা ব্যক্তিগত ফোন নম্বর দিয়ে জরুরি KYC না করলে অ্যাকাউন্ট বন্ধের হুমকি দেয় না।',
    },
  },
  PERSONAL_CONTACT_ESCALATION: {
    title: {
      en: 'Directs you to call a personal 10-digit mobile number for resolution',
      hi: 'समस्या सुलझाने के लिए व्यक्तिगत 10-अंकीय मोबाइल नंबर पर कॉल करने को कहा गया',
      mr: 'निराकरणासाठी वैयक्तिक १०-अंकी मोबाईल क्रमांकावर कॉल करण्यास सांगितले',
      ta: 'தீர்வுக்காக தனிப்பட்ட 10 இலக்க மொபைல் எண்ணை அழைக்குமாறு கூறுகிறது',
      bn: 'সমাধানের জন্য ব্যক্তিগত ১০-অঙ্কের মোবাইল নম্বরে কল করতে বলেছে',
    },
    explanation: {
      en: 'Official utility and banking support centres use verified shortcodes or official portals, not personal mobile numbers in urgent SMS alerts.',
      hi: 'असली बिजली और बैंक सहायता केंद्र ऐसे तत्काल SMS में व्यक्तिगत मोबाइल नंबर पर कॉल करने को नहीं कहते।',
      mr: 'अधिकृत वीज आणि बँक मदत केंद्रे तातडीच्या SMS मध्ये वैयक्तिक मोबाईल नंबरवर कॉल करण्यास सांगत नाहीत.',
      ta: 'அதிகாரப்பூர்வ மின் மற்றும் வங்கி சேவை மையங்கள் அவசர SMS-களில் தனிப்பட்ட மொபைல் எண்களைத் தருவதில்லை.',
      bn: 'অফিসিয়াল বিদ্যুৎ ও ব্যাংক সহায়তা কেন্দ্র জরুরি SMS-এ ব্যক্তিগত মোবাইল নম্বরে কল করতে বলে না।',
    },
  },
  SUSPICIOUS_VPA_KEYWORD: {
    title: {
      en: 'UPI ID contains impersonation or refund-bait keywords',
      hi: 'UPI ID में रिफ़ंड या हेल्पलाइन जैसे संदिग्ध शब्द हैं',
      mr: 'UPI ID मध्ये रिफंड किंवा हेल्पलाइनसारखे संशयास्पद शब्द आहेत',
      ta: 'UPI ID-ல் ஆள்மாறாட்டம் அல்லது ரீஃபண்ட்-தூண்டில் சொற்கள் உள்ளன',
      bn: 'UPI ID-তে রিফান্ড বা হেল্পলাইনের মতো সন্দেহজনক শব্দ রয়েছে',
    },
    explanation: {
      en: 'Official banks and government utilities rarely use personal-looking UPI handles containing words like "refunddesk", "officer", or "helpline".',
      hi: 'आधिकारिक बैंक या सरकारी सेवाएँ आमतौर पर "refund", "officer" या "helpline" जैसे शब्दों वाले UPI ID का उपयोग नहीं करतीं।',
      mr: 'अधिकृत बँका किंवा सरकारी सेवा सामान्यतः "refund", "officer" किंवा "helpline" असे शब्द असलेले UPI ID वापरत नाहीत.',
      ta: 'அதிகாரப்பூர்வ வங்கிகள் மற்றும் அரசு அமைப்புகள் "refund", "officer" அல்லது "helpline" போன்ற சொற்கள் கொண்ட UPI ID-களைப் பயன்படுத்துவதில்லை.',
      bn: 'সরকারি সংস্থা বা ব্যাংক সাধারণত "refund", "officer" বা "helpline" শব্দযুক্ত ব্যক্তিগত UPI ID ব্যবহার করে না।',
    },
  },
  ORG_PERSONAL_VPA_MISMATCH: {
    title: {
      en: 'Claimed organisation paired with phone-number-style UPI ID',
      hi: 'दावा की गई संस्था के साथ व्यक्तिगत मोबाइल-नंबर जैसा UPI ID',
      mr: 'दावा केलेल्या संस्थेसोबत वैयक्तिक मोबाईल-क्रमांकासारखा UPI ID',
      ta: 'கோரப்பட்ட நிறுவனத்துடன் தனிப்பட்ட மொபைல் எண் போன்ற UPI ID இணைக்கப்பட்டுள்ளது',
      bn: 'দাবি করা সংস্থার সাথে ব্যক্তিগত মোবাইল-নম্বরের মতো UPI ID',
    },
    explanation: {
      en: 'The claimed organisation is paired with a UPI ID that looks like an individual mobile number rather than an institutional merchant handle.',
      hi: 'दावा की गई संस्था के साथ दिया गया UPI ID किसी संस्थागत मर्चेंट खाते के बजाय व्यक्तिगत फ़ोन नंबर जैसा दिखता है।',
      mr: 'दावा केलेल्या संस्थेसोबत दिलेला UPI ID संस्थेच्या मर्चंट खात्याऐवजी वैयक्तिक फोन नंबरसारखा दिसतो.',
      ta: 'கோரப்பட்ட நிறுவனத்திற்கு வழங்கப்பட்டுள்ள UPI ID அதிகாரப்பூர்வ வணிகக் கணக்கைப் போல் இல்லாமல் தனிப்பட்ட மொபைல் எண் போல் உள்ளது.',
      bn: 'দাবি করা সংস্থার সাথে থাকা UPI ID-টি প্রাতিষ্ঠানিক মার্চেন্ট অ্যাকাউন্টের বদলে ব্যক্তিগত মোবাইল নম্বরের মতো দেখতে।',
    },
  },
  QR_REFUND_CONTRADICTION: {
    title: {
      en: 'Contradiction: QR encodes a payment request, not a refund',
      hi: 'विरोधाभास: यह QR पैसे भेजने (Debit) का अनुरोध है, रिफ़ंड का नहीं',
      mr: 'विसंगती: हा QR पैसे पाठवण्याची (Debit) विनंती आहे, रिफंड नाही',
      ta: 'முரண்பாடு: இந்த QR பணம் செலுத்தும் கோரிக்கை, ரீஃபண்ட் அல்ல',
      bn: 'অসঙ্গতি: এই QR-টি টাকা পাঠানোর (Debit) অনুরোধ, রিফান্ড নয়',
    },
    explanation: {
      en: 'You indicated the sender claims you will receive a refund, but this QR code uses the "upi://pay" payment-request format which debits money from your account.',
      hi: 'आपने बताया कि संदेश रिफ़ंड मिलने का दावा करता है, लेकिन यह QR कोड "upi://pay" प्रारूप का है जो आपके खाते से पैसे काटने के लिए है।',
      mr: 'संदेश रिफंड मिळण्याचा दावा करतो, पण हा QR कोड "upi://pay" स्वरूपात असून तुमच्या खात्यातून पैसे कापण्यासाठी आहे.',
      ta: 'ரீஃபண்ட் கிடைக்கும் எனக் கூறப்பட்டாலும், இந்த QR குறியீடு உங்கள் கணக்கிலிருந்து பணம் அனுப்பும் "upi://pay" வடிவத்தில் உள்ளது.',
      bn: 'বার্তায় রিফান্ডের দাবি থাকলেও এই QR কোডটি "upi://pay" ফরম্যাটের যা আপনার অ্যাকাউন্ট থেকে টাকা কেটে নেবে।',
    },
  },
  QR_OUTGOING_PAYMENT: {
    title: {
      en: 'QR initiates an outgoing UPI payment (Debit)',
      hi: 'यह QR आपके खाते से पैसे भेजने (Debit) की शुरुआत करता है',
      mr: 'हा QR तुमच्या खात्यातून पैसे पाठवण्याची (Debit) सुरुवात करतो',
      ta: 'இந்த QR உங்கள் கணக்கிலிருந்து பணம் அனுப்புவதைத் தொடங்குகிறது',
      bn: 'এই QR-টি আপনার অ্যাকাউন্ট থেকে টাকা পাঠানোর (Debit) অনুরোধ শুরু করে',
    },
    explanation: {
      en: 'Scanning a upi://pay QR always initiates a debit from your account to the recipient shown. Verify the recipient name and amount carefully.',
      hi: 'upi://pay QR कोड स्कैन करने से हमेशा आपके खाते से पैसे कटते हैं। प्राप्तकर्ता का नाम और राशि ध्यान से जाँचें।',
      mr: 'upi://pay QR कोड स्कॅन केल्याने नेहमी तुमच्या खात्यातून पैसे वजा होतात. प्राप्तकर्त्याचे नाव आणि रक्कम काळजीपूर्वक तपासा.',
      ta: 'upi://pay QR-ஐ ஸ்கேன் செய்தால் எப்போதும் உங்கள் கணக்கிலிருந்து பணம் அனுப்பப்படும். பெறுநர் பெயர் மற்றும் தொகையைச் சரிபார்க்கவும்.',
      bn: 'upi://pay QR স্ক্যান করলে সবসময় আপনার অ্যাকাউন্ট থেকে টাকা কাটা হয়। প্রাপকের নাম ও পরিমাণ সাবধানে যাচাই করুন।',
    },
  },
  SUSPICIOUS_QR_VPA: {
    title: {
      en: 'QR recipient VPA uses deceptive refund/support wording',
      hi: 'QR प्राप्तकर्ता का UPI ID भ्रामक रिफ़ंड या सहायता शब्दों का उपयोग करता है',
      mr: 'QR प्राप्तकर्त्याचा UPI ID दिशाभूल करणारे रिफंड किंवा मदत शब्द वापरतो',
      ta: 'QR பெறுநர் UPI ID தவறாக வழிநடத்தும் ரீஃபண்ட்/உதவிச் சொற்களைப் பயன்படுத்துகிறது',
      bn: 'QR প্রাপকের UPI ID বিভ্রান্তিকর রিফান্ড বা সাপোর্ট শব্দ ব্যবহার করছে',
    },
    explanation: {
      en: 'The encoded UPI ID contains keywords often used by scammers to impersonate refund desks or support officers.',
      hi: 'इस QR में मौजूद UPI ID में ऐसे शब्द हैं जिनका उपयोग ठग नकली रिफ़ंड डेस्क या अधिकारी बनने के लिए करते हैं।',
      mr: 'या QR मधील UPI ID मध्ये असे शब्द आहेत जे फसवणूक करणारे बनावट रिफंड डेस्क किंवा अधिकारी भासवण्यासाठी वापरतात.',
      ta: 'இந்த QR-ல் உள்ள UPI ID-ல் மோசடியாளர்கள் போலி ரீஃபண்ட் அல்லது உதவி அதிகாரிகள் போல் நடிக்கப் பயன்படுத்தும் சொற்கள் உள்ளன.',
      bn: 'এই QR-এ থাকা UPI ID-তে এমন শব্দ রয়েছে যা প্রতারকরা ভুয়া রিফান্ড ডেস্ক বা কর্মকর্তা সাজতে ব্যবহার করে।',
    },
  },
  QR_NON_PAYMENT_URL: {
    title: {
      en: 'QR points to an external web link rather than a UPI payment',
      hi: 'यह QR कोड किसी UPI भुगतान के बजाय बाहरी वेबसाइट लिंक पर ले जाता है',
      mr: 'हा QR कोड UPI पेमेंटऐवजी बाहेरील वेबसाइट लिंककडे नेतो',
      ta: 'இந்த QR குறியீடு UPI கட்டணத்திற்குப் பதிலாக வெளி இணைய இணைப்பைக் காட்டுகிறது',
      bn: 'এই QR কোডটি UPI পেমেন্টের বদলে বাহ্যিক ওয়েব লিংকে নিয়ে যায়',
    },
    explanation: {
      en: 'We could not determine payment direction because this QR contains a website URL. Do not open unfamiliar links from QR codes.',
      hi: 'हम इस QR से भुगतान की दिशा तय नहीं कर सके क्योंकि इसमें एक वेबसाइट लिंक है। अनजान QR लिंक न खोलें।',
      mr: 'या QR मध्ये वेबसाइट लिंक असल्याने पेमेंटची दिशा ठरवता आली नाही. अनोळखी QR लिंक उघडू नका.',
      ta: 'இதில் இணையதள இணைப்பு உள்ளதால் கட்டணத் திசையைத் தீர்மானிக்க முடியவில்லை. அறியாத QR இணைப்புகளைத் திறக்காதீர்கள்.',
      bn: 'এই QR-এ ওয়েবসাইট লিংক থাকায় পেমেন্টের দিক নির্ধারণ করা যায়নি। অজানা QR লিংক খুলবেন না।',
    },
  },
  COMMUNITY_REPORT_MATCH: {
    title: {
      en: 'Identifier matches a community-submitted report',
      hi: 'यह विवरण समुदाय द्वारा रिपोर्ट किए गए पैटर्न से मेल खाता है',
      mr: 'हा तपशील समुदायाने नोंदवलेल्या अहवालाशी जुळतो',
      ta: 'இந்த விவரம் சமூகம் அளித்த புகார் முறையுடன் பொருந்துகிறது',
      bn: 'এই তথ্যটি কমিউনিটির জমা দেওয়া রিপোর্টের সাথে মিলেছে',
    },
    explanation: {
      en: 'Community members have submitted reports mentioning this indicator. Community reports are allegations until reviewed.',
      hi: 'समुदाय के सदस्यों ने इस संकेत के बारे में रिपोर्ट दर्ज की हैं। समीक्षा होने तक ये रिपोर्ट केवल आरोप हैं।',
      mr: 'समुदायातील सदस्यांनी या संकेताबद्दल अहवाल नोंदवले आहेत. समीक्षेपर्यंत हे केवळ आरोप मानले जातात.',
      ta: 'சமூக உறுப்பினர்கள் இந்தக் குறியீடு குறித்துப் புகார்கள் அளித்துள்ளனர். ஆய்வு செய்யப்படும் வரை இவை குற்றச்சாட்டுகளே.',
      bn: 'কমিউনিটির সদস্যরা এই সংকেত সম্পর্কে রিপোর্ট জমা দিয়েছেন। পর্যালোচনা না হওয়া পর্যন্ত এগুলো কেবল অভিযোগ।',
    },
  },
  COMMUNITY_UPI_REPORT: {
    title: {
      en: 'UPI ID appears in community reports (unverified)',
      hi: 'यह UPI ID समुदाय की रिपोर्ट में दर्ज है (असत्यापित)',
      mr: 'हा UPI ID समुदाय अहवालांमध्ये नोंदलेला आहे (अप्रमाणित)',
      ta: 'இந்த UPI ID சமூக புகார்களில் உள்ளது (சரிபார்க்கப்படாதது)',
      bn: 'এই UPI ID-টি কমিউনিটি রিপোর্টে রয়েছে (অযাচাইকৃত)',
    },
    explanation: {
      en: 'Community reports mention this UPI ID. Note that SatarkPay cannot verify account ownership.',
      hi: 'समुदाय की रिपोर्ट में इस UPI ID का उल्लेख है। SatarkPay खाते के स्वामित्व की पुष्टि नहीं कर सकता।',
      mr: 'समुदाय अहवालांत या UPI ID चा उल्लेख आहे. SatarkPay खात्याच्या मालकीची खात्री करू शकत नाही.',
      ta: 'சமூக புகார்களில் இந்த UPI ID குறிப்பிடப்பட்டுள்ளது. SatarkPay கணக்கு உரிமையைச் சரிபார்க்க முடியாது.',
      bn: 'কমিউনিটি রিপোর্টে এই UPI ID-র উল্লেখ রয়েছে। SatarkPay অ্যাকাউন্টের মালিকানা যাচাই করতে পারে না।',
    },
  },
};

export const SCAM_CATEGORY_TRANSLATIONS: Record<string, Record<Language, string>> = {
  'Possible Refund Scam': {
    en: 'Possible Refund Scam',
    hi: 'संभावित रिफ़ंड घोटाला',
    mr: 'संभाव्य रिफंड फसवणूक',
    ta: 'சாத்தியமான ரீஃபண்ட் மோசடி',
    bn: 'সম্ভাব্য রিফান্ড প্রতারণা',
  },
  'Credential / Remote Access Fraud Risk': {
    en: 'Credential / Remote Access Fraud Risk',
    hi: 'क्रेडेंशियल / रिमोट एक्सेस धोखाधड़ी जोखिम',
    mr: 'क्रेडेन्शियल / रिमोट अ‍ॅक्सेस फसवणूक धोका',
    ta: 'கடவுச்சொல் / தொலைநிலை அணுகல் மோசடி அபாயம்',
    bn: 'তথ্য / রিমোট অ্যাক্সেস প্রতারণার ঝুঁকি',
  },
  'Possible Electricity Bill Scam': {
    en: 'Possible Electricity Bill Scam',
    hi: 'संभावित बिजली बिल घोटाला',
    mr: 'संभाव्य वीज बिल फसवणूक',
    ta: 'சாத்தியமான மின்சார கட்டண மோசடி',
    bn: 'সম্ভাব্য বিদ্যুৎ বিল প্রতারণা',
  },
  'Possible Traffic Challan Scam': {
    en: 'Possible Traffic Challan Scam',
    hi: 'संभावित ट्रैफ़िक चालान घोटाला',
    mr: 'संभाव्य ट्रॅफिक चलान फसवणूक',
    ta: 'சாத்தியமான போக்குவரத்து சலான் மோசடி',
    bn: 'সম্ভাব্য ট্রাফিক চালান প্রতারণা',
  },
  'Possible Delivery / Parcel Scam': {
    en: 'Possible Delivery / Parcel Scam',
    hi: 'संभावित डिलीवरी / पार्सल घोटाला',
    mr: 'संभाव्य डिलिव्हरी / पार्सल फसवणूक',
    ta: 'சாத்தியமான டெலிவரி / பார்சல் மோசடி',
    bn: 'সম্ভাব্য ডেলিভারি / পার্সেল প্রতারণা',
  },
  'Possible Bank / KYC Impersonation': {
    en: 'Possible Bank / KYC Impersonation',
    hi: 'संभावित बैंक / KYC नकल घोटाला',
    mr: 'संभाव्य बँक / KYC तोतयागिरी',
    ta: 'சாத்தியமான வங்கி / KYC ஆள்மாறாட்டம்',
    bn: 'সম্ভাব্য ব্যাংক / KYC ছদ্মবেশ প্রতারণা',
  },
  'Suspicious Payment Pressure': {
    en: 'Suspicious Payment Pressure',
    hi: 'संदिग्ध भुगतान दबाव',
    mr: 'संशयास्पद पेमेंट दबाव',
    ta: 'சந்தேகத்திற்குரிய கட்டண அழுத்தம்',
    bn: 'সন্দেহজনক পেমেন্ট চাপ',
  },
  'Warning Indicators Found': {
    en: 'Warning Indicators Found',
    hi: 'चेतावनी संकेत मिले',
    mr: 'धोक्याचे संकेत आढळले',
    ta: 'எச்சரிக்கை அறிகுறிகள் காணப்பட்டன',
    bn: 'সতর্কতার সংকেত পাওয়া গেছে',
  },
  'Few Risk Indicators Detected': {
    en: 'Few Risk Indicators Detected',
    hi: 'कम जोखिम संकेत मिले',
    mr: 'कमी धोका संकेत आढळले',
    ta: 'குறைந்த அபாய அறிகுறிகள் காணப்பட்டன',
    bn: 'অল্প ঝুঁকির সংকেত পাওয়া গেছে',
  },
  'Unable to Assess': {
    en: 'Unable to Assess',
    hi: 'आकलन करने में असमर्थ',
    mr: 'मूल्यांकन करणे अशक्य',
    ta: 'மதிப்பிட முடியவில்லை',
    bn: 'মূল্যায়ন করা যায়নি',
  },
  'Invalid UPI ID Format': {
    en: 'Invalid UPI ID Format',
    hi: 'अमान्य UPI ID प्रारूप',
    mr: 'अवैध UPI ID स्वरूप',
    ta: 'தவறான UPI ID வடிவம்',
    bn: 'অবৈধ UPI ID ফরম্যাট',
  },
  'No QR Code Detected': {
    en: 'No QR Code Detected',
    hi: 'कोई QR कोड नहीं मिला',
    mr: 'कोणताही QR कोड आढळला नाही',
    ta: 'QR குறியீடு கண்டறியப்படவில்லை',
    bn: 'কোনো QR কোড পাওয়া যায়নি',
  },
  'Refund Claim vs Payment QR Contradiction': {
    en: 'Refund Claim vs Payment QR Contradiction',
    hi: 'रिफ़ंड दावा बनाम भुगतान QR विरोधाभास',
    mr: 'रिफंड दावा विरुद्ध पेमेंट QR विसंगती',
    ta: 'ரீஃபண்ட் கூற்று vs கட்டண QR முரண்பாடு',
    bn: 'রিফান্ড দাবি বনাম পেমেন্ট QR অসঙ্গতি',
  },
  'External URL in QR (Direction Unknown)': {
    en: 'External URL in QR (Direction Unknown)',
    hi: 'QR में बाहरी वेब लिंक (दिशा अज्ञात)',
    mr: 'QR मध्ये बाहेरील वेब लिंक (दिशा अज्ञात)',
    ta: 'QR-ல் வெளி இணைய இணைப்பு (திசை தெரியவில்லை)',
    bn: 'QR-এ বাহ্যিক ওয়েব লিংক (দিক অজানা)',
  },
  'Unsupported QR Payload (Direction Unknown)': {
    en: 'Unsupported QR Payload (Direction Unknown)',
    hi: 'असमर्थित QR डेटा (दिशा अज्ञात)',
    mr: 'असमर्थित QR डेटा (दिशा अज्ञात)',
    ta: 'ஆதரிக்கப்படாத QR தரவு (திசை தெரியவில்லை)',
    bn: 'অসমর্থিত QR ডেটা (দিক অজানা)',
  },
};

export function getLocalizedScamType(result: AnalysisResult, lang: Language): string {
  if (lang === 'hi') return result.scam_type_hi || result.scam_type;
  if (lang === 'en') return result.scam_type;
  return SCAM_CATEGORY_TRANSLATIONS[result.scam_type]?.[lang] ?? result.scam_type;
}

export function getLocalizedFlag(flag: RedFlag, lang: Language): {
  title: string;
  explanation: string;
} {
  if (lang === 'en') {
    return { title: flag.title, explanation: flag.explanation.en };
  }
  if (lang === 'hi') {
    return { title: flag.title_hi || flag.title, explanation: flag.explanation.hi || flag.explanation.en };
  }
  const entry = RULE_TRANSLATIONS[flag.rule_id];
  return {
    title: entry?.title[lang] ?? flag.title,
    explanation: flag.explanation[lang] ?? entry?.explanation[lang] ?? flag.explanation.en,
  };
}
