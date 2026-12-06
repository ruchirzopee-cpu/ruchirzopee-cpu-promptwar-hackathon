export interface UiStrings {
  nav: {
    home: string;
    explore: string;
    eligibility: string;
    assistant: string;
    simplifier: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchButton: string;
    primaryCta: string;
    secondaryCta: string;
  };
  sections: {
    categoriesTitle: string;
    categoriesSubtitle: string;
    featuredTitle: string;
    featuredSubtitle: string;
    howItWorksTitle: string;
    aiPreviewTitle: string;
  };
}

const ENGLISH_STRINGS: UiStrings = {
  nav: {
    home: 'Home',
    explore: 'Explore Schemes',
    eligibility: 'Eligibility Finder',
    assistant: 'AI Assistant',
    simplifier: 'Simplifier',
  },
  hero: {
    kicker: 'Citizen Welfare Guide · 22 Scheduled Indian Languages & English',
    title: 'Government Schemes, Made Simple.',
    subtitle:
      'Discover government benefits, understand eligibility and access opportunities made for you.',
    searchPlaceholder: "Ask AI Search: e.g. 'scholarships for students' or 'farmer support'",
    searchButton: 'AI Search',
    primaryCta: 'Find My Benefits',
    secondaryCta: 'Explore Schemes',
  },
  sections: {
    categoriesTitle: 'Popular Scheme Categories',
    categoriesSubtitle:
      'Browse verified Central and State welfare initiatives organized by citizen need.',
    featuredTitle: 'Featured Verified Schemes',
    featuredSubtitle:
      'Every record below includes an official government source link and verification date.',
    howItWorksTitle: 'How SchemeSaathi Works',
    aiPreviewTitle: 'Ask a Question in Simple Words',
  },
};

const HINDI_STRINGS: UiStrings = {
  nav: {
    home: 'होम',
    explore: 'योजनाएं देखें',
    eligibility: 'पात्रता जांचें',
    assistant: 'AI सहायक',
    simplifier: 'दस्तावेज़ सरल बनाएं',
  },
  hero: {
    kicker: 'नागरिक कल्याण मार्गदर्शिका · 22 अनुसूचित भारतीय भाषाएँ और अंग्रेज़ी',
    title: 'सरकारी योजनाएं, अब आसान भाषा में।',
    subtitle:
      'सरकारी लाभों की जानकारी प्राप्त करें, पात्रता समझें और अपने लिए उपलब्ध अवसरों तक पहुँचें।',
    searchPlaceholder: "AI खोजें: जैसे 'छात्रवृत्ति योजनाएं' या 'किसान सहायता'",
    searchButton: 'AI खोज',
    primaryCta: 'मेरा लाभ खोजें',
    secondaryCta: 'योजनाएं देखें',
  },
  sections: {
    categoriesTitle: 'लोकप्रिय योजना श्रेणियाँ',
    categoriesSubtitle:
      'नागरिक आवश्यकताओं के अनुसार सत्यापित केंद्र और राज्य कल्याण योजनाएं देखें।',
    featuredTitle: 'प्रमुख सत्यापित योजनाएं',
    featuredSubtitle:
      'नीचे प्रत्येक योजना के साथ आधिकारिक सरकारी स्रोत लिंक और सत्यापन तिथि दी गई है।',
    howItWorksTitle: 'SchemeSaathi कैसे काम करता है',
    aiPreviewTitle: 'सरल शब्दों में अपना प्रश्न पूछें',
  },
};

const MARATHI_STRINGS: UiStrings = {
  nav: {
    home: 'मुख्यपृष्ठ',
    explore: 'योजना पहा',
    eligibility: 'पात्रता तपासा',
    assistant: 'AI सहाय्यक',
    simplifier: 'दस्तऐवज सोपे करा',
  },
  hero: {
    kicker: 'नागरिक कल्याण मार्गदर्शक · २२ अनुसूचित भारतीय भाषा आणि इंग्रजी',
    title: 'सरकारी योजना, आता सोप्या शब्दांत.',
    subtitle:
      'सरकारी लाभांची माहिती मिळवा, पात्रतेचे नियम समजून घ्या आणि तुमच्यासाठी उपलब्ध संधींपर्यंत पोहोचा.',
    searchPlaceholder: "AI शोध: उदा. 'विद्यार्थी शिष्यवृत्ती' किंवा 'शेतकरी मदत'",
    searchButton: 'AI शोध',
    primaryCta: 'माझे लाभ शोधा',
    secondaryCta: 'योजना पहा',
  },
  sections: {
    categoriesTitle: 'लोकप्रिय योजना श्रेणी',
    categoriesSubtitle:
      'नागरिकांच्या गरजेनुसार पडताळलेल्या केंद्र आणि राज्य कल्याणकारी योजना पहा.',
    featuredTitle: 'प्रमुख पडताळलेल्या योजना',
    featuredSubtitle:
      'खालील प्रत्येक योजनेसह अधिकृत सरकारी स्रोत लिंक आणि पडताळणी तारीख दिली आहे.',
    howItWorksTitle: 'SchemeSaathi कसे कार्य करते',
    aiPreviewTitle: 'सोप्या शब्दांत प्रश्न विचारा',
  },
};

/**
 * Extensible registry keyed by language name.
 * English, Hindi, and Marathi have full static UI translations for MVP;
 * additional scheduled languages inherit English labels while AI endpoints
 * dynamically generate explanations in the selected language.
 */
const UI_TRANSLATIONS: Record<string, UiStrings> = {
  English: ENGLISH_STRINGS,
  Hindi: HINDI_STRINGS,
  Marathi: MARATHI_STRINGS,
};

export function getUiStrings(languageName: string): UiStrings {
  return UI_TRANSLATIONS[languageName] || ENGLISH_STRINGS;
}
