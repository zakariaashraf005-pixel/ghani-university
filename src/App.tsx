import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  Cpu,
  Eye,
  Flag,
  Sparkles,
} from "lucide-react";
import { HeaderNav } from "./components/HeaderNav";
import {
  AdmissionModal,
  AiAssistantWidget,
  FacilityModal,
  ProgramDetailModal,
  SearchModal,
} from "./components/ModalsAndAssistant";
import {
  ContactAndAppointmentsSection,
  FounderLeadershipSection,
} from "./components/FounderAndContactSections";
import { PortalWorkspace } from "./components/PortalWorkspace";
import { UniversityImage } from "./components/UniversityImage";
import {
  FAQS,
  I18N_CONTENT,
  LanguageCode,
  PROGRAMS,
  ProgramItem,
  UNIVERSITY_IMAGES,
} from "./data/universityData";
import {
  AnnouncementDoc,
  DEFAULT_SITE_SETTINGS,
  DynamicProgramDoc,
  getSiteSettings,
  LibraryResourceDoc,
  listAnnouncements,
  listDynamicPrograms,
  listLibraryResources,
  listTablighiActivities,
  SiteSettingsDoc,
  TablighiActivityDoc,
} from "./services/universityDb";

export default function App() {
  const [lang, setLang] = useState<LanguageCode>("en");
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem("gu_theme") === "dark";
    } catch {
      return false;
    }
  });
  const [pathwayFilter, setPathwayFilter] = useState<"all" | "islamic" | "modern">("all");

  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [admissionInitialProgramId, setAdmissionInitialProgramId] = useState<string | undefined>(
    undefined
  );
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalInitialTab, setPortalInitialTab] = useState<string>("overview");
  const [activeFacility, setActiveFacility] = useState<"library" | "labs" | null>(null);

  // Live Firestore public website data
  const [siteSettings, setSiteSettings] = useState<SiteSettingsDoc>(DEFAULT_SITE_SETTINGS);
  const [dynamicPrograms, setDynamicPrograms] = useState<DynamicProgramDoc[]>([]);
  const [liveAnnouncements, setLiveAnnouncements] = useState<AnnouncementDoc[]>([]);
  const [liveLibrary, setLiveLibrary] = useState<LibraryResourceDoc[]>([]);
  const [liveTablighi, setLiveTablighi] = useState<TablighiActivityDoc[]>([]);

  const refreshPublicSiteData = useCallback(async () => {
    try {
      const [settings, progs, anns, libs, tabs] = await Promise.all([
        getSiteSettings(),
        listDynamicPrograms(),
        listAnnouncements(),
        listLibraryResources(),
        listTablighiActivities(),
      ]);
      setSiteSettings(settings);
      setDynamicPrograms(progs);
      setLiveAnnouncements(anns);
      setLiveLibrary(libs);
      setLiveTablighi(tabs);
    } catch {
      // Keep baseline defaults cleanly if network is momentarily unavailable
    }
  }, []);

  useEffect(() => {
    refreshPublicSiteData();
  }, [refreshPublicSiteData]);

  const t = I18N_CONTENT[lang];
  const faqs = FAQS[lang];

  const allPrograms: ProgramItem[] = useMemo(() => {
    const merged: ProgramItem[] = [...PROGRAMS];
    for (const dp of dynamicPrograms) {
      if (!merged.some((m) => m.title.toLowerCase() === dp.title.toLowerCase())) {
        merged.push({
          id: dp.id,
          pathway: dp.pathway,
          title: dp.title,
          subtitle: dp.subtitle,
          durationOrCredits: dp.durationOrCredits,
          eligibility: dp.eligibility,
          scheduleBlock: dp.scheduleBlock,
          overview: dp.overview,
          highlights:
            dp.highlights && dp.highlights.length > 0
              ? dp.highlights
              : ["Accredited Ghani University curriculum"],
        });
      }
    }
    return merged;
  }, [dynamicPrograms]);

  const islamicPrograms = useMemo(
    () => allPrograms.filter((p) => p.pathway === "islamic"),
    [allPrograms]
  );
  const modernPrograms = useMemo(
    () => allPrograms.filter((p) => p.pathway === "modern"),
    [allPrograms]
  );

  const selectedProgram = useMemo(
    () => allPrograms.find((p) => p.id === selectedProgramId) || null,
    [allPrograms, selectedProgramId]
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem("gu_theme", isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", t.dir);
  }, [lang, t.dir]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setSelectedProgramId(null);
        setAdmissionOpen(false);
        setPortalOpen(false);
        setActiveFacility(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openAdmissionFor = (programId?: string) => {
    setAdmissionInitialProgramId(programId);
    setAdmissionOpen(true);
  };

  const openPortalAt = (tab = "overview") => {
    setPortalInitialTab(tab);
    setPortalOpen(true);
  };

  const heroBadgeText = lang === "en" ? siteSettings.heroBadge : t.heroBadge;
  const heroTitleText = lang === "en" ? siteSettings.heroTitle : t.heroTitle;
  const heroSubtitleText = lang === "en" ? siteSettings.heroSubtitle : t.heroSubtitle;
  const visionText = lang === "en" ? siteSettings.visionText : t.visionBody;
  const missionText = lang === "en" ? siteSettings.missionText : t.missionBody;

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body">
      <HeaderNav
        lang={lang}
        onChangeLang={setLang}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAdmission={openAdmissionFor}
        onOpenPortal={openPortalAt}
        onSelectPathway={setPathwayFilter}
        liveAnnouncements={liveAnnouncements}
      />

      <main id="top">
        {/* 3. Advanced Cinematic Hero Section */}
        <section className="relative overflow-hidden bg-midnight-navy text-ivory-white min-h-[620px] lg:min-h-[680px] flex items-center">
          <UniversityImage
            src={UNIVERSITY_IMAGES.hero}
            alt="Ghani University architectural courtyard with Islamic arches and modern research wing"
            isHero
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-midnight-navy/95 via-midnight-navy/80 to-deep-emerald-green/60" />

          <div className="relative z-10 max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-section-lg w-full">
            <div className="max-w-3xl flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-deep-emerald-green/90 border border-royal-gold text-dark-secondary font-label text-label-sm">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{heroBadgeText}</span>
                </span>
                <span className="font-arabic text-title-lg text-royal-gold" lang="ar" dir="rtl">
                  وَقُل رَّبِّ زِدْنِي عِلْمًا
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-ivory-white text-balance">
                {heroTitleText}
              </h1>

              <p className="font-body text-body-lg text-soft-gray max-w-prose text-pretty">
                {heroSubtitleText}
              </p>

              {/* Four Primary Action Buttons */}
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                <a
                  href="#islamic-pathway"
                  onClick={() => setPathwayFilter("islamic")}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-deep-emerald-green text-ivory-white border border-royal-gold font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 text-royal-gold" aria-hidden="true" />
                  <span>{t.heroBtnIslamic}</span>
                </a>

                <a
                  href="#modern-pathway"
                  onClick={() => setPathwayFilter("modern")}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-royal-gold text-midnight-navy font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <Cpu className="w-4 h-4" aria-hidden="true" />
                  <span>{t.heroBtnModern}</span>
                </a>

                <button
                  type="button"
                  onClick={() => openAdmissionFor()}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-ivory-white text-midnight-navy font-label text-label-lg hover:bg-soft-gray transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{t.heroBtnApply}</span>
                </button>

                <a
                  href="#gallery"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded border border-ivory-white/40 bg-midnight-navy/50 text-ivory-white font-label text-label-lg hover:border-royal-gold transition-colors whitespace-nowrap"
                >
                  <Building2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.heroBtnCampus}</span>
                </a>
              </div>
            </div>
          </div>

        </section>

        {/* 4. Introduction, Vision & Mission */}
        <section id="about" className="py-section-lg bg-light-surface dark:bg-dark-surface islamic-lattice">
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <div className="lg:col-span-5 flex flex-col gap-gutter-md">
                <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                  {t.aboutEyebrow}
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                  {t.aboutTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {t.aboutBody}
                </p>
              </div>

              <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
                <figure
                  id="gallery"
                  className="rounded-xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm"
                >
                  <UniversityImage
                    src={UNIVERSITY_IMAGES.campus}
                    alt="Ghani University modern academic building and campus lawn at sunset"
                    fallbackTitle={t.campusTitle}
                    className="w-full h-64 sm:h-72 object-cover"
                  />
                  <figcaption className="px-gutter-lg py-3 flex items-center justify-between gap-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {t.campusTitle}
                    </span>
                    <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                      {t.campusWing}
                    </span>
                  </figcaption>
                </figure>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  <article className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
                    <Eye className="w-7 h-7 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                    <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                      {t.visionTitle}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {visionText}
                    </p>
                  </article>

                  <article className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
                    <Flag className="w-7 h-7 text-royal-gold" aria-hidden="true" />
                    <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                      {t.missionTitle}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {missionText}
                    </p>
                  </article>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4b. Founder & Institutional Leadership (Owner Portrait) */}
        <FounderLeadershipSection
          settings={siteSettings}
          onOpenPortal={() => openPortalAt("overview")}
        />

        {/* 5. Dual Educational Pathway System */}
        <section
          id="pathways"
          className="py-section-lg bg-light-surface dark:bg-dark-surface"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs max-w-2xl">
                <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                  {t.pathwayEyebrow}
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  {t.pathwayTitle}
                </h2>
              </div>

              {/* Interactive Pathway Filter */}
              <div
                className="inline-flex rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-1 border border-light-outline-variant dark:border-dark-outline-variant self-start"
                role="tablist"
                aria-label="Educational Pathways"
              >
                {(
                  [
                    { key: "all", label: t.tabAll },
                    { key: "islamic", label: t.tabIslamic },
                    { key: "modern", label: t.tabModern },
                  ] as const
                ).map((tab) => {
                  const active = pathwayFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPathwayFilter(tab.key)}
                      className={`px-4 py-2 rounded font-label text-label-lg cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? "bg-light-primary text-light-on-primary"
                          : "text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`grid grid-cols-1 ${
                pathwayFilter === "all" ? "lg:grid-cols-2" : "lg:grid-cols-1"
              } gap-gutter-xl items-stretch`}
            >
              {/* Pathway A: Islamic Education */}
              {pathwayFilter !== "modern" && (
                <section
                  id="islamic-pathway"
                  className="flex flex-col justify-between gap-gutter-lg p-gutter-xl rounded-xl bg-deep-emerald-green text-ivory-white border-2 border-royal-gold"
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="px-3 py-1 rounded-full bg-royal-gold text-midnight-navy font-label text-label-sm">
                        Pathway A · Classical &amp; Sacred
                      </span>
                      <span className="font-arabic text-title-lg text-dark-secondary" lang="ar" dir="rtl">
                        العلوم الإسلامية
                      </span>
                    </div>
                    <h3 className="font-display text-headline-lg-mobile lg:text-headline-md text-ivory-white">
                      {t.islamicTitle}
                    </h3>
                    <p className="font-body text-body-md text-soft-gray">{t.islamicDesc}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-sm">
                      {islamicPrograms.map((prog) => (
                        <button
                          key={prog.id}
                          type="button"
                          onClick={() => setSelectedProgramId(prog.id)}
                          className="text-start p-3 rounded bg-midnight-navy/40 border border-royal-gold/40 hover:border-royal-gold hover:bg-midnight-navy/60 transition-colors cursor-pointer"
                        >
                          <div className="font-title text-title-md text-dark-secondary">
                            {prog.title}
                          </div>
                          <div className="font-body text-body-sm text-soft-gray">
                            {prog.subtitle}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-gutter-md border-t border-royal-gold/30 flex flex-wrap items-center justify-between gap-gutter-md">
                    <span className="font-mono text-mono-md text-dark-secondary">
                      Eligibility: Matriculation / Hifz Assessment
                    </span>
                    <button
                      type="button"
                      onClick={() => openAdmissionFor("dars-e-nizami")}
                      className="inline-flex items-center gap-1.5 px-gutter-lg py-2.5 rounded bg-royal-gold text-midnight-navy font-label text-label-lg hover:opacity-90 cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.islamicCta}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </section>
              )}

              {/* Pathway B: Modern University Education */}
              {pathwayFilter !== "islamic" && (
                <section
                  id="modern-pathway"
                  className="flex flex-col justify-between gap-gutter-lg p-gutter-xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-sm"
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="px-3 py-1 rounded-full bg-midnight-navy text-ivory-white dark:bg-dark-tertiary dark:text-dark-on-tertiary font-label text-label-sm">
                        Pathway B · Accredited STEM &amp; Tech
                      </span>
                      <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                        BS · 130–136 Cr.
                      </span>
                    </div>
                    <h3 className="font-display text-headline-lg-mobile lg:text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      {t.modernTitle}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {t.modernDesc}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-sm">
                      {modernPrograms.map((prog) => (
                        <button
                          key={prog.id}
                          type="button"
                          onClick={() => setSelectedProgramId(prog.id)}
                          className="text-start p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
                        >
                          <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {prog.title}
                          </div>
                          <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {prog.subtitle}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
                    <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Eligibility: Intermediate / A-Levels (Min 50%)
                    </span>
                    <button
                      type="button"
                      onClick={() => openAdmissionFor("bs-cs")}
                      className="inline-flex items-center gap-1.5 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.modernCta}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </section>
              )}
            </div>
          </div>
        </section>

        {/* 6. Specialized Departments: Hifz-ul-Quran & Tablighi / Character Development */}
        <section
          id="departments"
          className="py-section-lg bg-light-surface-container-low dark:bg-dark-surface-container-lowest"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                {t.deptEyebrow}
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                {t.deptTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl">
              {/* Hifz-ul-Quran Department */}
              <article
                id="hifz-department"
                className="rounded-xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col"
              >
                <UniversityImage
                  src={UNIVERSITY_IMAGES.hifz}
                  alt="Quran memorization study hall with carved wooden stands"
                  fallbackTitle="Hifz-ul-Quran Department"
                  className="w-full h-64 object-cover"
                />
                <div className="p-gutter-lg flex flex-col gap-gutter-md flex-1 justify-between">
                  <div className="flex flex-col gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                      Hifz-ul-Quran Management
                    </span>
                    <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      Structured Memorization &amp; Tajweed
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Digital daily tracking of Sabaq (new lesson), Sabqi (recent revision), and
                      Manzil (cumulative review) with certified Qaris and monthly parent progress
                      reports.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <div className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span>Daily Sabaq / Sabqi / Manzil</span>
                      <span aria-hidden="true">·</span>
                      <span>Parent Portal Reports</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openPortalAt("hifz")}
                      className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      Open Hifz Tracker
                    </button>
                  </div>
                </div>
              </article>

              {/* Tablighi & Character Development Department */}
              <article
                id="tablighi-department"
                className="rounded-xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col"
              >
                <UniversityImage
                  src={UNIVERSITY_IMAGES.mosque}
                  alt="Ghani University campus mosque and landscaped gardens"
                  fallbackTitle="Tablighi & Character Development"
                  className="w-full h-64 object-cover"
                />
                <div className="p-gutter-lg flex flex-col gap-gutter-md flex-1 justify-between">
                  <div className="flex flex-col gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                      Tarbiyah &amp; Community Welfare
                    </span>
                    <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      Tablighi &amp; Character Development
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Nurturing ethical conduct, civic service, weekly spiritual gatherings, and
                      volunteer community outreach across every department.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <div className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span>Weekly Tarbiyah Sessions</span>
                      <span aria-hidden="true">·</span>
                      <span>Community Welfare</span>
                    </div>
                    <a
                      href="#contact"
                      className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                    >
                      View Schedule
                    </a>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 7. Research, Innovation, Labs & Digital Library Bento */}
        <section
          id="research"
          className="py-section-lg bg-light-surface dark:bg-dark-surface"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                {t.facilitiesEyebrow}
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                {t.facilitiesTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              <article
                id="library"
                className="lg:col-span-7 rounded-xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col"
              >
                <UniversityImage
                  src={UNIVERSITY_IMAGES.library}
                  alt="Two-story Ghani University digital and classical library"
                  fallbackTitle="Digital Islamic & Academic Library"
                  className="w-full h-72 object-cover"
                />
                <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
                  <div className="flex flex-col gap-gutter-sm">
                    <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      Digital Islamic &amp; Academic Library
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Access classical Tafsir and Hadith collections, Dars-e-Nizami texts,
                      peer-reviewed computer science journals, and authorized lecture repositories
                      with bookmarking and citation tools.
                    </p>
                  </div>
                  <div className="pt-gutter-sm">
                    <button
                      type="button"
                      onClick={() => setActiveFacility("library")}
                      className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      <span>Browse Digital Library Catalog</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>

              <article className="lg:col-span-5 rounded-xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col">
                <UniversityImage
                  src={UNIVERSITY_IMAGES.aiLab}
                  alt="Computer science and embedded systems laboratory"
                  fallbackTitle="AI & Embedded Systems Labs"
                  className="w-full h-72 object-cover"
                />
                <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
                  <div className="flex flex-col gap-gutter-sm">
                    <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      AI &amp; Embedded Systems Labs
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Dedicated GPU workstations, microcontroller benches, and student
                      entrepreneurship incubation suites for applied engineering research.
                    </p>
                  </div>
                  <div className="pt-gutter-sm">
                    <button
                      type="button"
                      onClick={() => setActiveFacility("labs")}
                      className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      <span>Inspect Lab Specifications</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 8. Latest News, Events & Admission Process */}
        <section
          id="admissions"
          className="py-section-lg bg-light-surface-container-low dark:bg-dark-surface-container-lowest"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
            {/* Admission Process Roadmap */}
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                  {t.admissionsEyebrow}
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  {t.admissionsTitle}
                </h2>
              </div>

              <ol className="flex flex-col gap-gutter-md">
                <li className="flex items-start gap-gutter-md p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-md flex items-center justify-center shrink-0 tabular-nums">
                    1
                  </span>
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Verified Account Sign-In
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Sign in securely with Google to start your application, save drafts, and
                      receive your unique tracking ID.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-gutter-md p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-md flex items-center justify-center shrink-0 tabular-nums">
                    2
                  </span>
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Pathway &amp; Document Checklist
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Select Dars-e-Nizami, Hifz-ul-Quran, or BS University programs and submit your
                      academic credentials for review.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-gutter-md p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="w-8 h-8 rounded-full bg-royal-gold text-midnight-navy font-mono text-mono-md flex items-center justify-center shrink-0 tabular-nums">
                    3
                  </span>
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Interview, Merit Status &amp; Fee Challan
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Track live admission decisions, interview dates, and fee challan references
                      inside your personal university portal.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openAdmissionFor()}
                  className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span>Start Online Application</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => openPortalAt("admissions")}
                  className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-lg hover:border-light-primary cursor-pointer"
                >
                  <span>Track My Application</span>
                </button>
              </div>
            </div>

            {/* Live News Bulletins & Frequently Asked Questions */}
            <div id="news" className="lg:col-span-6 flex flex-col gap-gutter-lg">
              {liveAnnouncements.length > 0 && (
                <div className="flex flex-col gap-3">
                  <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                    Live Campus Bulletins
                  </span>
                  <div className="flex flex-col gap-2">
                    {liveAnnouncements.slice(0, 3).map((ann) => (
                      <div
                        key={ann.id}
                        className="p-3.5 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                            {ann.category}
                          </span>
                          {ann.eventDate && (
                            <span className="inline-flex items-center gap-1 font-mono text-mono-md text-light-outline dark:text-dark-outline">
                              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                              {ann.eventDate}
                            </span>
                          )}
                        </div>
                        <div className="font-title text-title-md mt-1">{ann.title}</div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                          {ann.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                  {t.faqEyebrow}
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                  {t.faqTitle}
                </h2>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {faqs.map((faq, idx) => (
                  <details
                    key={faq.q}
                    open={idx === 0}
                    name="faq-group"
                    className="group rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-gutter-md"
                  >
                    <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      <span>{faq.q}</span>
                      <ChevronDown
                        className="w-5 h-5 text-light-primary dark:text-dark-primary transition-transform group-open:rotate-180 shrink-0"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="pt-gutter-md mt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {faq.a}
                      </p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8b. Contact, Counseling Appointments & Live Tablighi Schedule */}
        <ContactAndAppointmentsSection
          settings={siteSettings}
          tablighiActivities={liveTablighi}
        />
      </main>

      {/* 9. Professional Footer */}
      <footer className="bg-midnight-navy text-ivory-white border-t border-royal-gold/40 pb-24">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-section-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-headline text-title-lg text-royal-gold">{t.brandName}</span>
            <p className="font-body text-body-sm text-soft-gray">
              Uniting Islamic scholarship, modern scientific research, and moral discipline.
            </p>
          </div>
          <div className="flex flex-col gap-gutter-xs font-body text-body-sm">
            <span className="font-label text-label-sm text-royal-gold uppercase mb-1">
              Academic Pathways
            </span>
            <a
              href="#islamic-pathway"
              onClick={() => setPathwayFilter("islamic")}
              className="hover:text-royal-gold"
            >
              Dars-e-Nizami &amp; Hifz
            </a>
            <a
              href="#modern-pathway"
              onClick={() => setPathwayFilter("modern")}
              className="hover:text-royal-gold"
            >
              BS Computer Science &amp; AI
            </a>
            <a href="#leadership" className="hover:text-royal-gold">
              Founder &amp; Leadership
            </a>
            <a href="#tablighi-department" className="hover:text-royal-gold">
              Character Development
            </a>
          </div>
          <div className="flex flex-col gap-gutter-xs font-body text-body-sm">
            <span className="font-label text-label-sm text-royal-gold uppercase mb-1">
              University Portals
            </span>
            <button
              type="button"
              onClick={() => openAdmissionFor()}
              className="text-start hover:text-royal-gold cursor-pointer"
            >
              Online Admission Portal
            </button>
            <button
              type="button"
              onClick={() => openPortalAt("overview")}
              className="text-start hover:text-royal-gold cursor-pointer"
            >
              Student &amp; Parent Portal
            </button>
            <button
              type="button"
              onClick={() => openPortalAt("hifz")}
              className="text-start hover:text-royal-gold cursor-pointer"
            >
              Faculty &amp; Hifz Dashboard
            </button>
            <button
              type="button"
              onClick={() => openPortalAt("admin")}
              className="text-start hover:text-royal-gold cursor-pointer"
            >
              Admin CMS &amp; Governance
            </button>
          </div>
          <div className="flex flex-col gap-gutter-xs font-body text-body-sm">
            <span className="font-label text-label-sm text-royal-gold uppercase mb-1">
              Admissions Office
            </span>
            <span>{siteSettings.contactAddress}</span>
            <span className="font-mono text-mono-md text-royal-gold">
              {siteSettings.contactEmail}
            </span>
            <span>{siteSettings.officeHours}</span>
          </div>
        </div>
        <div className="border-t border-dark-outline-variant py-gutter-md text-center font-body text-body-sm text-dark-outline">
          © 2026 {t.brandName}. All institutional rights reserved.
        </div>
      </footer>

      {/* Interactive Modals, Full Role-Based University Portal & AI Assistant */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProgram={(id) => setSelectedProgramId(id)}
        dynamicPrograms={dynamicPrograms}
        liveAnnouncements={liveAnnouncements}
        liveLibrary={liveLibrary}
      />
      <ProgramDetailModal
        program={selectedProgram}
        onClose={() => setSelectedProgramId(null)}
        onApply={(id) => openAdmissionFor(id)}
      />
      <AdmissionModal
        open={admissionOpen}
        initialProgramId={admissionInitialProgramId}
        availablePrograms={allPrograms}
        onClose={() => setAdmissionOpen(false)}
        onOpenPortalAdmissions={() => openPortalAt("admissions")}
      />
      <PortalWorkspace
        open={portalOpen}
        initialTab={portalInitialTab}
        siteSettings={siteSettings}
        onClose={() => setPortalOpen(false)}
        onOpenAdmissionModal={() => {
          setPortalOpen(false);
          openAdmissionFor();
        }}
        onSiteDataUpdated={refreshPublicSiteData}
      />
      <FacilityModal
        facility={activeFacility}
        liveLibrary={liveLibrary}
        onClose={() => setActiveFacility(null)}
      />
      <AiAssistantWidget />
    </div>
  );
}
