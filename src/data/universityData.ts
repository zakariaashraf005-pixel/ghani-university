export type LanguageCode = "en" | "ur" | "ar";

export interface ProgramItem {
  id: string;
  pathway: "islamic" | "modern";
  title: string;
  subtitle: string;
  durationOrCredits: string;
  eligibility: string;
  scheduleBlock: string;
  overview: string;
  highlights: string[];
}

export interface SearchEntry {
  id: string;
  title: string;
  meta: string;
  pathwayType: "islamic" | "modern" | "facility";
  href: string;
  programId?: string;
}

export interface LibraryCatalogItem {
  id: string;
  title: string;
  author: string;
  collection: "Classical Tafsir & Hadith" | "Dars-e-Nizami Core" | "Computing & AI Journals";
  format: string;
  referenceCode: string;
}

export interface LabFacilityItem {
  id: string;
  name: string;
  wing: string;
  workstations: string;
  capabilities: string[];
}

export const UNIVERSITY_IMAGES = {
  hero: "https://lh3.googleusercontent.com/aida/ALJJyrDedtV6F5jUgsm1SZW04EavkCJcD2tTcfWiYfSxENiQ03NlWawAQYklWW-bULyix0FxMhkgpjJ5TYJB42y1T5DhBqDFDK-2s2z_Pkh88VYIW7t40lv6KE2Ma_P_E5VJ-9DdaiADZd2jnQz-50RYcGc5KiM4BhXGTcw-phjQ0Mp-66W9_zp2WVlL_p6pA2aUAfxemRpVJwaTENYjeQPA98_GmL3UbCD_fB6A0LjNgZuRkHYLFBmgjcAfU8s",
  campus:
    "https://lh3.googleusercontent.com/aida/ALJJyrD__lXMTMOmoLuSJTxrlocI-KhmZnV5Oz8zDNNU26suQbI_u4H0AtiWzzAF18wjl42OUXzVbgoxGibgedV47OJxDJBJGPW5DaUGJiansEhAlYMFS5fUmthKlgkRxZ3HOI4bzZsDgA2pnDJBmr548mjehX-siB3-hyVQvfVnOAp3Akl8w43rBFB8py-7BEYHiQD-M8ShZCNtqOad-CdmZaeRG7sFlItX-ZaP9ANIFIvocz3isg3uB5lsClE",
  hifz: "https://lh3.googleusercontent.com/aida/ALJJyrB7HNSQcG9sA_dlMjVejZQDiZZYKwZ4Bqh-A5TU36Hse-oIaAlPlJa2u6b98LP_tdXC1Q3jaNAw-uW5kdhGIykE01O_oXRwOh-bF5_jrI7-yyNJSbvseLu8OW_LYl2MyVbHngTNosbllcnP2eMd9kv_xRB88zcVe-BLiuOptNpKPR5ZsCpq8HQbNyyaUjMcqeYHvdcK5Uk7fqttk_zNF6ytMsZzG2DM_3XXeUdCOFHAd6HyRbwyAoH3G6POoOM",
  mosque:
    "https://lh3.googleusercontent.com/aida/ALJJyrBg_gOOSkyVDF22Wa2svj1qcE4af0Cfwl4lEzVFwf8AxG2oexzDoCUHv451pu1SaJJ0eTE5-_CbLCRklj89aM3c4PUW786gnb9TUSuLkfe0zzF5YTACdrDVHaj68yzvXSpyFiFqRJABnGFY_7kMCH2nNwT5tBXmhwogMtAGJC9kQ6WzwfAwH20Pd1HljTpzo_Z6gLPDP9oM8yw8ZJn6ZeUW5HAwW6EKWa8oDyKMlW37dC-DQZcc",
  library:
    "https://lh3.googleusercontent.com/aida/ALJJyrC_XvCzFrYYcFkKnMStkc9PHxsCnEUpWIalgIIzXRTCN6XZMhWCg4tvIPMhhWfj2Q4WXhMFmBin0KH_4yzKVqQygU0tx8DEedMCyYK4jceB2xHsU5crfLklMWPUEUT3NwkFJ87FhEwiGvnaxr6jzLKI-vmGGEjm3LrqLEHyoRbz0_4pFtduFI1PjgEiojiLe-rKzeyzFDyJEsDQfui1pNQCjpbI2F4-Cp0V30UM2C7e4ioBFUXbexEwyzNuYQ",
  aiLab:
    "https://lh3.googleusercontent.com/aida/ALJJyrD0ZHfHUd2axtrH7p5TF71dzy_o80HKlMlsvQ_XB0zJlf_1iLXTRJgCj32MTzxP-f9H1sWLMz5HBmg4exn6zr7Hc8y1qcHICOctsP4qfx3QNxazcRHDACaCtxwel28spIWCDGZCQEQYAXxKzeEccMOpMHWxJPv2Ua1JqOhiY05o9BB7QJmGZ8Iyqw2i99nUCMT-LZMWoAYktJ3nkBdxkcgsNm1qHJqraoTVUSEPZPZkAL_7kUaw",
};

export const ANNOUNCEMENTS: Record<LanguageCode, string[]> = {
  en: [
    "Fall 2026 Admissions Open for Dars-e-Nizami, Hifz-ul-Quran & BS Computer Science / AI Programs — Merit Scholarships Available.",
    "Hifz-ul-Quran Entrance Assessments begin Monday at 09:00 AM in Academic Block B.",
    "Annual Islamic & Scientific Research Symposium — Call for Student Papers Now Open.",
  ],
  ur: [
    "خزاں 2026 کے داخلے درسِ نظامی، حفظِ قرآن اور بی ایس کمپیوٹر سائنس / اے آئی پروگرامز کے لیے کھلے ہیں — میرٹ اسکالرشپس دستیاب ہیں۔",
    "حفظِ قرآن کے داخلہ ٹیسٹ پیر کی صبح 09:00 بجے اکیڈمک بلاک بی میں شروع ہوں گے۔",
    "سالانہ اسلامی و سائنسی تحقیقی سمپوزیم — طلبہ کے تحقیقی مقالات کی وصولی جاری ہے۔",
  ],
  ar: [
    "فتح باب القبول لخريف 2026 لبرامج الدرس النظامي وتحفيظ القرآن وبكالوريوس علوم الحاسوب والذكاء الاصطناعي مع توفر منح التفوق.",
    "تبدأ اختبارات القبول لقسم تحفيظ القرآن يوم الاثنين الساعة 09:00 صباحاً في المبنى الأكاديمي ب.",
    "الندوة السنوية للبحوث الإسلامية والعلمية — باب تقديم أوراق الطلاب مفتوح الآن.",
  ],
};

export const I18N_CONTENT: Record<
  LanguageCode,
  {
    dir: "ltr" | "rtl";
    noticeTag: string;
    studentPortal: string;
    facultyPortal: string;
    brandName: string;
    brandSub: string;
    navAbout: string;
    navAcademics: string;
    navDepartments: string;
    navAdmissions: string;
    navLibrary: string;
    navNews: string;
    navContact: string;
    applyCta: string;
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
    heroBtnIslamic: string;
    heroBtnModern: string;
    heroBtnApply: string;
    heroBtnCampus: string;
    aboutEyebrow: string;
    aboutTitle: string;
    aboutBody: string;
    campusTitle: string;
    campusWing: string;
    visionTitle: string;
    visionBody: string;
    missionTitle: string;
    missionBody: string;
    pathwayEyebrow: string;
    pathwayTitle: string;
    tabAll: string;
    tabIslamic: string;
    tabModern: string;
    islamicTitle: string;
    islamicDesc: string;
    islamicCta: string;
    modernTitle: string;
    modernDesc: string;
    modernCta: string;
    deptEyebrow: string;
    deptTitle: string;
    facilitiesEyebrow: string;
    facilitiesTitle: string;
    admissionsEyebrow: string;
    admissionsTitle: string;
    faqEyebrow: string;
    faqTitle: string;
  }
> = {
  en: {
    dir: "ltr",
    noticeTag: "Notice",
    studentPortal: "Student Portal",
    facultyPortal: "Faculty Portal",
    brandName: "Ghani University",
    brandSub: "Islamic & Modern Sciences",
    navAbout: "About Us",
    navAcademics: "Academics",
    navDepartments: "Departments",
    navAdmissions: "Admissions",
    navLibrary: "Digital Library",
    navNews: "News & Events",
    navContact: "Contact",
    applyCta: "Apply for Admission",
    heroBadge: "Dual-Heritage Academic Excellence",
    heroTitle: "Where Islamic Wisdom Meets Modern Innovation",
    heroSubtitle:
      "Empowering the next generation through Islamic knowledge, modern education, research, technology, and moral excellence.",
    heroBtnIslamic: "Explore Islamic Education",
    heroBtnModern: "Explore University Programs",
    heroBtnApply: "Apply for Admission",
    heroBtnCampus: "Discover Our Campus",
    aboutEyebrow: "About Ghani University",
    aboutTitle: "Bridging Classical Scholarship & Contemporary Science",
    aboutBody:
      "Ghani University unites authentic Islamic sciences with accredited modern university degrees under one disciplined campus—cultivating scholars, engineers, and ethical leaders.",
    campusTitle: "Ghani University Main Academic Campus",
    campusWing: "Academic & Research Wing",
    visionTitle: "Our Vision",
    visionBody:
      "To stand as an internationally respected seat of learning where Quranic wisdom, moral discipline, and technological innovation advance human society.",
    missionTitle: "Our Mission",
    missionBody:
      "Deliver rigorous Dars-e-Nizami and Hifz-ul-Quran training alongside BS Computer Science, AI, and Engineering programs with zero compromise on character.",
    pathwayEyebrow: "Two Primary Educational Systems",
    pathwayTitle: "Dual Educational Pathways",
    tabAll: "Both Pathways",
    tabIslamic: "Islamic Education",
    tabModern: "Modern University",
    islamicTitle: "Islamic Education System",
    islamicDesc:
      "Rooted in authentic chains of transmission (Sanad), structured Arabic mastery, and spiritual refinement. Includes full academic calendar, oral & written examinations, and scholarly mentorship.",
    islamicCta: "Apply to Islamic Track",
    modernTitle: "Modern University Education",
    modernDesc:
      "Semester-based undergraduate degrees engineered for research, industry readiness, and ethical technology leadership with dedicated computing and embedded hardware laboratories.",
    modernCta: "Apply to BS Program",
    deptEyebrow: "Dedicated Institutional Pillars",
    deptTitle: "Hifz-ul-Quran & Character Formation",
    facilitiesEyebrow: "Campus Facilities & Knowledge",
    facilitiesTitle: "Research Laboratories & Digital Library",
    admissionsEyebrow: "Online Admission Portal",
    admissionsTitle: "How to Apply",
    faqEyebrow: "Guidance & Policies",
    faqTitle: "Frequently Asked Questions",
  },
  ur: {
    dir: "rtl",
    noticeTag: "اعلان",
    studentPortal: "طلبہ پورٹل",
    facultyPortal: "اساتذہ پورٹل",
    brandName: "غنی یونیورسٹی",
    brandSub: "اسلامی اور جدید علوم",
    navAbout: "ہمارے بارے میں",
    navAcademics: "تعلیمی شعبے",
    navDepartments: "شعبہ جات",
    navAdmissions: "داخلے",
    navLibrary: "ڈیجیٹل لائبریری",
    navNews: "خبریں و تقریبات",
    navContact: "رابطہ",
    applyCta: "داخلہ کے لیے درخواست دیں",
    heroBadge: "دوہری علمی و تعلیمی روایت",
    heroTitle: "جہاں اسلامی حکمت جدید اختراع سے ملتی ہے",
    heroSubtitle:
      "اسلامی علوم، جدید تعلیم، تحقیق، ٹیکنالوجی اور اخلاقی بلندی کے ذریعے نئی نسل کو بااختیار بنانا۔",
    heroBtnIslamic: "اسلامی تعلیم دریافت کریں",
    heroBtnModern: "یونیورسٹی پروگرامز دیکھیں",
    heroBtnApply: "داخلہ کے لیے درخواست دیں",
    heroBtnCampus: "کیمپس کا جائزہ لیں",
    aboutEyebrow: "غنی یونیورسٹی کا تعارف",
    aboutTitle: "قدیم علمی روایت اور عصری سائنس کا حسین امتزاج",
    aboutBody:
      "غنی یونیورسٹی مستند اسلامی علوم اور جدید تسلیم شدہ یونیورسٹی ڈگریوں کو ایک منظم کیمپس میں یکجا کرتی ہے تاکہ باکردار علماء اور ماہرین تیار کیے جا سکیں۔",
    campusTitle: "غنی یونیورسٹی مین اکیڈمک کیمپس",
    campusWing: "تعلیمی و تحقیقی ونگ",
    visionTitle: "ہمارا وژن",
    visionBody:
      "ایک ایسی عالمی تعلیمی درسگاہ بننا جہاں قرآنی حکمت، اخلاقی نظم و ضبط اور سائنسی جدت انسانی معاشرے کی ترقی کا ذریعہ بنیں۔",
    missionTitle: "ہمارا مشن",
    missionBody:
      "کردار سازی پر کسی سمجھوتے کے بغیر درسِ نظامی و حفظِ قرآن کے ساتھ بی ایس کمپیوٹر سائنس، اے آئی اور انجینئرنگ کی معیاری تعلیم فراہم کرنا۔",
    pathwayEyebrow: "دو بنیادی تعلیمی نظام",
    pathwayTitle: "دوہرا تعلیمی نظام",
    tabAll: "دونوں نظام",
    tabIslamic: "اسلامی تعلیم",
    tabModern: "جدید یونیورسٹی",
    islamicTitle: "اسلامی تعلیمی نظام",
    islamicDesc:
      "مستند اسناد، منظم عربی مہارت اور روحانی تربیت پر مبنی نصاب، جس میں مکمل تعلیمی کیلنڈر، زبانی و تحریری امتحانات اور اساتذہ کی سرپرستی شامل ہے۔",
    islamicCta: "اسلامی شعبے میں داخلہ لیں",
    modernTitle: "جدید یونیورسٹی تعلیم",
    modernDesc:
      "تحقیق، صنعتی مہارت اور اخلاقی ٹیکنالوجی کی قیادت کے لیے سمسٹر سسٹم پر مبنی بی ایس ڈگریاں اور جدید کمپیوٹنگ و ایمبیڈڈ لیبارٹریز۔",
    modernCta: "بی ایس پروگرام میں داخلہ لیں",
    deptEyebrow: "خصوصی تعلیمی ستون",
    deptTitle: "حفظِ قرآن اور کردار سازی",
    facilitiesEyebrow: "کیمپس کی سہولیات اور علم",
    facilitiesTitle: "تحقیقی لیبارٹریز اور ڈیجیٹل لائبریری",
    admissionsEyebrow: "آن لائن داخلہ پورٹل",
    admissionsTitle: "درخواست دینے کا طریقہ",
    faqEyebrow: "رہنمائی اور پالیسیاں",
    faqTitle: "اکثر پوچھے گئے سوالات",
  },
  ar: {
    dir: "rtl",
    noticeTag: "إعلان",
    studentPortal: "بوابة الطالب",
    facultyPortal: "بوابة الأساتذة",
    brandName: "جامعة غني",
    brandSub: "العلوم الإسلامية والحديثة",
    navAbout: "عن الجامعة",
    navAcademics: "الأكاديمية",
    navDepartments: "الأقسام",
    navAdmissions: "القبول",
    navLibrary: "المكتبة الرقمية",
    navNews: "الأخبار والفعاليات",
    navContact: "تواصل معنا",
    applyCta: "التقديم للقبول",
    heroBadge: "التميز الأكاديمي ثنائي المسار",
    heroTitle: "حيث تلتقي الحكمة الإسلامية بالابتكار الحديث",
    heroSubtitle:
      "تمكين الجيل القادم بالمعرفة الإسلامية والتعليم الحديث والبحث العلمي والتقنية والتميز الأخلاقي.",
    heroBtnIslamic: "استكشف التعليم الإسلامي",
    heroBtnModern: "استكشف البرامج الجامعية",
    heroBtnApply: "التقديم للقبول",
    heroBtnCampus: "اكتشف الحرم الجامعي",
    aboutEyebrow: "عن جامعة غني",
    aboutTitle: "جسر بين الأصالة العلمية والعلوم المعاصرة",
    aboutBody:
      "تجمع جامعة غني بين العلوم الشرعية الأصيلة والدرجات الجامعية المعتمدة في حرم جامعي منضبط، لتخريج علماء ومهندسين وقادة ذوي أخلاق راسخة.",
    campusTitle: "الحرم الأكاديمي الرئيسي لجامعة غني",
    campusWing: "الجناح الأكاديمي والبحثي",
    visionTitle: "رؤيتنا",
    visionBody:
      "أن نكون صرحاً علمياً مرموقاً عالمياً تتكامل فيه الحكمة القرآنية والانضباط الأخلاقي والابتكار التقني لخدمة المجتمع الإنساني.",
    missionTitle: "رسالتنا",
    missionBody:
      "تقديم تعليم رصين في الدرس النظامي وتحفيظ القرآن جنباً إلى جنب مع برامج علوم الحاسوب والذكاء الاصطناعي والهندسة مع التمسك ببناء الشخصية.",
    pathwayEyebrow: "نظامان تعليميان رئيسيان",
    pathwayTitle: "المسارات التعليمية المزدوجة",
    tabAll: "كلا المسارين",
    tabIslamic: "التعليم الإسلامي",
    tabModern: "الجامعة الحديثة",
    islamicTitle: "نظام التعليم الإسلامي",
    islamicDesc:
      "منهج متجذر في السند المتصل وإتقان العربية والتزكية الروحية، ويشمل تقويماً أكاديمياً كاملاً واختبارات شفوية وتحريرية وإشرافاً علمياً.",
    islamicCta: "التقديم للمسار الإسلامي",
    modernTitle: "التعليم الجامعي الحديث",
    modernDesc:
      "درجات بكالوريوس بنظام الفصول الدراسية مصممة للبحث العلمي والجاهزية المهنية والقيادة التقنية الأخلاقية مع مختبرات الحوسبة والأنظمة المدمجة.",
    modernCta: "التقديم لبرامج البكالوريوس",
    deptEyebrow: "ركائز مؤسسية متخصصة",
    deptTitle: "تحفيظ القرآن وبناء الشخصية",
    facilitiesEyebrow: "مرافق الحرم والمعرفة",
    facilitiesTitle: "مختبرات البحث والمكتبة الرقمية",
    admissionsEyebrow: "بوابة القبول الإلكترونية",
    admissionsTitle: "خطوات التقديم",
    faqEyebrow: "الإرشادات والسياسات",
    faqTitle: "الأسئلة الشائعة",
  },
};

export const PROGRAMS: ProgramItem[] = [
  {
    id: "dars-e-nizami",
    pathway: "islamic",
    title: "Dars-e-Nizami",
    subtitle: "8-Year Alimiyyah Curriculum",
    durationOrCredits: "8 Years · 16 Terms",
    eligibility: "Matriculation / Equivalent + Arabic Readiness",
    scheduleBlock: "Morning Block (08:00 AM – 01:00 PM)",
    overview:
      "Comprehensive classical Islamic scholarship spanning Arabic syntax and morphology, Tafsir, Hadith, Fiqh, Usul, and classical logic with authenticated Sanad.",
    highlights: [
      "Full 8-year classical Alimiyyah sequence (Ula to Dawrah-e-Hadith)",
      "Structured oral & written semester assessments",
      "Optional parallel modern university evening track",
    ],
  },
  {
    id: "hifz-ul-quran",
    pathway: "islamic",
    title: "Hifz-ul-Quran",
    subtitle: "Sabaq, Sabqi & Manzil Tracking",
    durationOrCredits: "2–3 Years · Daily Mastery",
    eligibility: "Nazra Fluency + Entrance Recitation Assessment",
    scheduleBlock: "Morning & Dawn Halaqah Blocks",
    overview:
      "Individualized Quran memorization supervised by certified Qaris with digital daily tracking of Sabaq (new lesson), Sabqi (recent revision), and Manzil (cumulative review).",
    highlights: [
      "Daily digital Sabaq, Sabqi & Manzil verification logs",
      "Monthly parent progress reports via Student & Parent Portal",
      "Paired foundational English, Mathematics, and Computing literacy",
    ],
  },
  {
    id: "tajweed-qiraat",
    pathway: "islamic",
    title: "Tajweed & Qira'at",
    subtitle: "Phonetic Precision & Recitation",
    durationOrCredits: "2 Years · Certified Track",
    eligibility: "Nazra or Hifz Certification",
    scheduleBlock: "Morning & Afternoon Studio Sessions",
    overview:
      "Deep mastery of Makharij al-Huruf, Sifaat, classical Tajweed treatises (Jazariyyah), and authenticated chains of Ten Qira'at.",
    highlights: [
      "One-on-one acoustic articulation review with senior Qaris",
      "Classical matn memorization & applied recitation exams",
      "Ijazah pathway upon final oral board evaluation",
    ],
  },
  {
    id: "quran-hadith",
    pathway: "islamic",
    title: "Quran & Hadith Studies",
    subtitle: "Tafsir, Usul & Sahih Sittah",
    durationOrCredits: "4 Years · Honors Track",
    eligibility: "Intermediate / Thanawwiyah Khassah",
    scheduleBlock: "Morning Block · Academic Block B",
    overview:
      "Analytical engagement with classical and contemporary Tafsir, Ulum al-Hadith, narrator criticism (Jarh wa Ta'dil), and the Six Canonical Hadith Collections.",
    highlights: [
      "Primary Arabic text commentary & manuscript research",
      "Comparative thematic Tafsir seminars",
      "Indexed digital access to classical Hadith encyclopedias",
    ],
  },
  {
    id: "islamic-jurisprudence",
    pathway: "islamic",
    title: "Islamic Jurisprudence",
    subtitle: "Fiqh, Usul al-Fiqh & Fatwa Research",
    durationOrCredits: "2–4 Years · Takhassus Option",
    eligibility: "Dars-e-Nizami Graduate or Equivalent",
    scheduleBlock: "Research Seminars · Block B",
    overview:
      "Rigorous training in legal reasoning, principles of jurisprudence, comparative Fiqh, and contemporary bioethical, digital, and financial rulings.",
    highlights: [
      "Supervised Fatwa drafting & legal case workshops",
      "Islamic finance & ethical technology jurisprudence modules",
      "Annual scholarly dissertation defense",
    ],
  },
  {
    id: "arabic-research",
    pathway: "islamic",
    title: "Arabic & Islamic Research",
    subtitle: "Literature, Tabligh & Character",
    durationOrCredits: "4 Years · Scholarly Track",
    eligibility: "Matriculation / Entrance Placement",
    scheduleBlock: "Morning & Evening Tarbiyah Blocks",
    overview:
      "Fluency in classical and modern standard Arabic literature paired with ethical leadership, public oratory, and community welfare outreach.",
    highlights: [
      "Bilingual Arabic-English academic writing & translation labs",
      "Weekly Tarbiyah & community service practicums",
      "Editorial contributions to university research bulletins",
    ],
  },
  {
    id: "bs-cs",
    pathway: "modern",
    title: "BS Computer Science",
    subtitle: "Algorithms, Systems & Cloud",
    durationOrCredits: "4 Years · 134 Cr.",
    eligibility: "Intermediate / A-Levels (Min 50%)",
    scheduleBlock: "Semester System · Academic Block A",
    overview:
      "Accredited undergraduate degree covering data structures, operating systems, distributed cloud computing, cybersecurity, and ethical software design.",
    highlights: [
      "Dedicated systems programming & cloud infrastructure labs",
      "Senior capstone thesis with faculty & industry mentorship",
      "Optional Islamic Ethics & Civilization minor",
    ],
  },
  {
    id: "bs-se",
    pathway: "modern",
    title: "BS Software Engineering",
    subtitle: "Architecture, QA & DevOps",
    durationOrCredits: "4 Years · 134 Cr.",
    eligibility: "Intermediate / A-Levels (Min 50%)",
    scheduleBlock: "Semester System · Academic Block A",
    overview:
      "Engineering-focused curriculum emphasizing scalable software architecture, automated verification, CI/CD pipelines, and human-centered product design.",
    highlights: [
      "Full-lifecycle agile studio projects every semester",
      "Automated QA, testing, and reliability engineering labs",
      "Mandatory 8-week summer industry practicum",
    ],
  },
  {
    id: "bs-ai",
    pathway: "modern",
    title: "BS Artificial Intelligence",
    subtitle: "Machine Learning, NLP & Vision",
    durationOrCredits: "4 Years · 136 Cr.",
    eligibility: "Intermediate / A-Levels (Min 50%, Math)",
    scheduleBlock: "Semester System · AI Research Wing",
    overview:
      "Specialized AI curriculum covering statistical learning, deep neural architectures, Arabic/Urdu natural language processing, computer vision, and AI safety.",
    highlights: [
      "Hands-on access to campus GPU training workstations",
      "Research track in Arabic & Urdu computational linguistics",
      "Ethical AI governance & fairness coursework",
    ],
  },
  {
    id: "embedded-it",
    pathway: "modern",
    title: "Embedded Systems & IT",
    subtitle: "IoT, Firmware & Networks",
    durationOrCredits: "4 Years · 132 Cr.",
    eligibility: "Intermediate / A-Levels (Min 50%)",
    scheduleBlock: "Semester System · Hardware Bench Wing",
    overview:
      "Bridges hardware engineering and enterprise IT: microcontroller programming, RTOS firmware, industrial IoT sensors, and secure campus/cloud networking.",
    highlights: [
      "Dedicated microcontroller, FPGA & PCB prototyping benches",
      "Enterprise network administration & security labs",
      "Applied smart-campus & clean-energy hardware projects",
    ],
  },
  {
    id: "scientific-research",
    pathway: "modern",
    title: "Scientific Research",
    subtitle: "Applied Labs & Publications",
    durationOrCredits: "2–4 Semesters · Honors Track",
    eligibility: "Enrolled BS Scholars (GPA 3.2+)",
    scheduleBlock: "Research Wing · Year-Round",
    overview:
      "Cross-disciplinary undergraduate fellowship supporting peer-reviewed publications, experimental prototyping, and presentations at the Annual Research Symposium.",
    highlights: [
      "Faculty-guided lab grants & conference travel stipends",
      "Joint classical manuscript digitization & OCR initiatives",
      "Co-authored submissions to indexed journals",
    ],
  },
  {
    id: "entrepreneurship",
    pathway: "modern",
    title: "Entrepreneurship & Skills",
    subtitle: "Venture Incubation & Tech",
    durationOrCredits: "Certificate / Minor · 18 Cr.",
    eligibility: "Open to Both Islamic & Modern Pathways",
    scheduleBlock: "Afternoon Incubation Suites",
    overview:
      "Equips scholars and engineers to launch ethical technology ventures, halal fintech tools, and community-impact enterprises from campus incubation suites.",
    highlights: [
      "Seed-stage product validation & ethical finance coaching",
      "Dedicated co-working & prototype pitch studio",
      "Direct alumni & industry mentor network",
    ],
  },
];

export const SEARCH_ENTRIES: SearchEntry[] = [
  {
    id: "s-dars",
    title: "Dars-e-Nizami (Islamic Education)",
    meta: "8 Years",
    pathwayType: "islamic",
    href: "#islamic-pathway",
    programId: "dars-e-nizami",
  },
  {
    id: "s-hifz",
    title: "Hifz-ul-Quran & Tajweed Academy",
    meta: "Islamic",
    pathwayType: "islamic",
    href: "#hifz-department",
    programId: "hifz-ul-quran",
  },
  {
    id: "s-bsai",
    title: "BS Artificial Intelligence",
    meta: "136 Cr.",
    pathwayType: "modern",
    href: "#modern-pathway",
    programId: "bs-ai",
  },
  {
    id: "s-bscs",
    title: "BS Computer Science & Software Engineering",
    meta: "134 Cr.",
    pathwayType: "modern",
    href: "#modern-pathway",
    programId: "bs-cs",
  },
  {
    id: "s-embedded",
    title: "Embedded Systems & IT",
    meta: "132 Cr.",
    pathwayType: "modern",
    href: "#modern-pathway",
    programId: "embedded-it",
  },
  {
    id: "s-fiqh",
    title: "Islamic Jurisprudence (Fiqh & Usul)",
    meta: "Islamic",
    pathwayType: "islamic",
    href: "#islamic-pathway",
    programId: "islamic-jurisprudence",
  },
  {
    id: "s-library",
    title: "Digital Islamic & Academic Library",
    meta: "Facility",
    pathwayType: "facility",
    href: "#library",
  },
  {
    id: "s-labs",
    title: "AI & Embedded Systems Laboratories",
    meta: "Facility",
    pathwayType: "facility",
    href: "#research",
  },
];

export const LIBRARY_CATALOG: LibraryCatalogItem[] = [
  {
    id: "lib-1",
    title: "Tafsir al-Qur'an al-'Azim (Annotated Digital Edition)",
    author: "Imam Ibn Kathir",
    collection: "Classical Tafsir & Hadith",
    format: "Indexed Arabic + Urdu / English Searchable Text",
    referenceCode: "GU-TAF-0104",
  },
  {
    id: "lib-2",
    title: "Sahih al-Bukhari — Sanad & Commentary Concordance",
    author: "Imam Muhammad al-Bukhari",
    collection: "Classical Tafsir & Hadith",
    format: "Cross-Referenced Hadith Tree & Narrator Bios",
    referenceCode: "GU-HAD-0218",
  },
  {
    id: "lib-3",
    title: "Al-Hidayah fi Sharh Bidayat al-Mubtadi",
    author: "Burhan al-Din al-Marghinani",
    collection: "Dars-e-Nizami Core",
    format: "Syllabi Annotated PDF & Lecture Recordings",
    referenceCode: "GU-FIQ-0402",
  },
  {
    id: "lib-4",
    title: "Low-Resource Arabic & Urdu Morphological Transformers",
    author: "Ghani AI & Linguistics Research Group",
    collection: "Computing & AI Journals",
    format: "Open-Access Peer-Reviewed Monograph",
    referenceCode: "GU-CSI-0891",
  },
];

export const LAB_FACILITIES: LabFacilityItem[] = [
  {
    id: "lab-ai",
    name: "Deep Learning & Multilingual NLP Cluster",
    wing: "Academic Block A · Level 3",
    workstations: "36 Dual-GPU Workstations",
    capabilities: [
      "Quranic & Urdu OCR / speech Tajweed phonetic verification models",
      "Computer vision & generative modeling research sandboxes",
      "Dedicated student capstone compute quotas",
    ],
  },
  {
    id: "lab-embedded",
    name: "Embedded Firmware & IoT Hardware Bench",
    wing: "Academic Block A · Level 2",
    workstations: "24 Oscilloscope & FPGA Stations",
    capabilities: [
      "ARM Cortex-M & RISC-V real-time firmware prototyping",
      "Automated PCB milling, soldering & solar telemetry rigs",
      "Smart campus energy & environmental sensor testbed",
    ],
  },
];

export const FAQS: Record<
  LanguageCode,
  Array<{ q: string; a: string }>
> = {
  en: [
    {
      q: "Can students pursue Hifz-ul-Quran alongside modern studies?",
      a: "Yes. Ghani University structures morning and afternoon academic blocks so students can complete Hifz-ul-Quran or Dars-e-Nizami foundations alongside contemporary education.",
    },
    {
      q: "Are scholarships available for deserving students?",
      a: "Merit-based and need-based scholarships are awarded each semester through the Admissions & Financial Aid office. Eligibility is verified during document review.",
    },
    {
      q: "How are certificates and degrees verified?",
      a: "Every issued certificate and transcript carries a unique QR verification code linked to the university's official registrar records.",
    },
  ],
  ur: [
    {
      q: "کیا طلبہ جدید تعلیم کے ساتھ حفظِ قرآن جاری رکھ سکتے ہیں؟",
      a: "جی ہاں۔ غنی یونیورسٹی صبح اور دوپہر کے تعلیمی بلاکس کو اس طرح ترتیب دیتی ہے کہ طلبہ جدید تعلیم کے ساتھ حفظِ قرآن یا درسِ نظامی کی بنیادیں مکمل کر سکیں۔",
    },
    {
      q: "کیا مستحق اور ہونہار طلبہ کے لیے اسکالرشپس دستیاب ہیں؟",
      a: "جی ہاں، ایڈمیشن اینڈ فنانشل ایڈ آفس کے ذریعے ہر سمسٹر میں میرٹ اور ضرورت کی بنیاد پر اسکالرشپس دی جاتی ہیں جن کی تصدیق دستاویزات کے جائزے کے دوران کی جاتی ہے۔",
    },
    {
      q: "اسناد اور ڈگریوں کی تصدیق کیسے کی جاتی ہے؟",
      a: "جاری کردہ ہر سند اور ٹرانسکرپٹ پر ایک منفرد کیو آر (QR) تصدیقی کوڈ درج ہوتا ہے جو یونیورسٹی کے سرکاری رجسٹرار ریکارڈ سے منسلک ہوتا ہے۔",
    },
  ],
  ar: [
    {
      q: "هل يمكن للطلاب الجمع بين تحفيظ القرآن والدراسات الحديثة؟",
      a: "نعم، تنظم جامعة غني الفترات الصباحية والمسائية بحيث يتمكن الطلاب من إتمام تحفيظ القرآن أو أسس الدرس النظامي جنباً إلى جنب مع التعليم المعاصر.",
    },
    {
      q: "هل تتوفر منح دراسية للطلاب المستحقين؟",
      a: "تُمنح منح التفوق الأكاديمي والمنح القائمة على الحاجة في كل فصل دراسي عبر مكتب القبول والمساعدات المالية بعد التحقق من الوثائق.",
    },
    {
      q: "كيف يتم التحقق من صحة الشهادات والدرجات العلمية؟",
      a: "تحمل كل شهادة وسجل أكاديمي رمز تحقق فريد (QR) مرتبطاً مباشرة بسجلات مسجل الجامعة الرسمي.",
    },
  ],
};
