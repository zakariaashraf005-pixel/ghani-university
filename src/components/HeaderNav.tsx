import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  LogIn,
  Menu,
  Moon,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Sun,
  UserCircle2,
  X,
} from "lucide-react";
import { ANNOUNCEMENTS, I18N_CONTENT, LanguageCode } from "../data/universityData";
import { useAuth } from "../context/AuthContext";
import { AnnouncementDoc } from "../services/universityDb";

interface HeaderNavProps {
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenAdmission: (programId?: string) => void;
  onOpenPortal: (tab?: string) => void;
  onSelectPathway: (pathway: "all" | "islamic" | "modern") => void;
  liveAnnouncements: AnnouncementDoc[];
}

export function HeaderNav({
  lang,
  onChangeLang,
  isDark,
  onToggleTheme,
  onOpenSearch,
  onOpenAdmission,
  onOpenPortal,
  onSelectPathway,
  liveAnnouncements,
}: HeaderNavProps) {
  const { firebaseUser, profile, isAdmin, signInWithGoogle } = useAuth();
  const t = I18N_CONTENT[lang];

  const tickerItems =
    lang === "en" && liveAnnouncements.length > 0
      ? liveAnnouncements.map((a) => `${a.title}${a.eventDate ? ` (${a.eventDate})` : ""}`)
      : ANNOUNCEMENTS[lang];

  const [tickerIdx, setTickerIdx] = useState(0);
  const [tickerPaused, setTickerPaused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);

  useEffect(() => {
    setTickerIdx(0);
  }, [lang, tickerItems.length]);

  useEffect(() => {
    if (tickerPaused || tickerItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % tickerItems.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [tickerPaused, tickerItems.length]);

  const advanceTicker = () => {
    setTickerIdx((prev) => (prev + 1) % tickerItems.length);
  };

  return (
    <>
      {/* 1. Top Information & Live Announcements Bar */}
      <div className="relative z-40 bg-midnight-navy text-ivory-white border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-2 flex flex-wrap items-center justify-between gap-gutter-sm">
          {/* Live Announcements Ticker */}
          <div className="flex items-center gap-gutter-sm min-w-0 w-full lg:w-auto lg:flex-1">
            <span
              role="status"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-deep-emerald-green text-ivory-white font-label text-label-sm shrink-0 border border-royal-gold"
            >
              <span className="w-2 h-2 rounded-full bg-royal-gold" aria-hidden="true" />
              <span>{t.noticeTag}</span>
            </span>
            <p className="font-body text-body-sm text-ivory-white truncate">
              {tickerItems[tickerIdx] || ANNOUNCEMENTS[lang][0]}
            </p>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setTickerPaused((prev) => !prev)}
                aria-label={tickerPaused ? "Resume announcements" : "Pause announcements"}
                className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-dark-surface-container text-ivory-white transition-colors cursor-pointer"
              >
                {tickerPaused ? (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={advanceTicker}
                aria-label="Next announcement"
                className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-dark-surface-container text-ivory-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Language Switcher, Portal Quick Links & Dark/Light Mode */}
          <div className="flex items-center gap-gutter-md shrink-0">
            <div className="hidden sm:flex items-center gap-gutter-sm font-label text-label-sm">
              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => onOpenPortal(isAdmin ? "admin" : "overview")}
                  className="inline-flex items-center gap-1.5 text-royal-gold hover:underline cursor-pointer whitespace-nowrap"
                >
                  {isAdmin ? (
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <UserCircle2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {profile?.displayName?.split(" ")[0] || "Portal"} ({profile?.role?.replace("_", " ") || "member"})
                  </span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenPortal("overview")}
                    className="hover:text-royal-gold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.studentPortal}
                  </button>
                  <span className="text-dark-outline" aria-hidden="true">
                    |
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenPortal("faculty")}
                    className="hover:text-royal-gold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.facultyPortal}
                  </button>
                  <span className="text-dark-outline" aria-hidden="true">
                    |
                  </span>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex items-center gap-1 text-royal-gold hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign In</span>
                  </button>
                </>
              )}
            </div>

            <div
              className="flex items-center gap-1 rounded-full bg-dark-surface-container-low p-0.5 border border-dark-outline-variant"
              role="group"
              aria-label="Language switcher"
            >
              {(
                [
                  { code: "en", label: "EN" },
                  { code: "ur", label: "اردو" },
                  { code: "ar", label: "عربي" },
                ] as const
              ).map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onChangeLang(item.code)}
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                      active
                        ? "bg-royal-gold text-midnight-navy"
                        : "text-ivory-white hover:text-royal-gold"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-dark-surface-container-low hover:bg-dark-surface-container text-royal-gold transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Sticky Navigation Bar with Mega Menu */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin h-20 flex items-center justify-between gap-gutter-md">
          {/* Brand Identity */}
          <a href="#top" className="flex items-center gap-gutter-sm shrink-0 group">
            <div className="w-11 h-11 rounded-lg bg-deep-emerald-green flex items-center justify-center border border-royal-gold shadow-sm">
              <svg
                className="w-6 h-6 text-royal-gold"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <polygon points="12 2 14.9 8.6 22 9.3 16.6 14 18.2 21 12 17.3 5.8 21 7.4 14 2 9.3 9.1 8.6 12 2" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface leading-tight whitespace-nowrap">
                {t.brandName}
              </span>
              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary whitespace-nowrap">
                {t.brandSub}
              </span>
            </div>
          </a>

          {/* Desktop Primary Nav */}
          <nav
            className="hidden xl:flex items-center gap-gutter-lg font-label text-label-lg"
            aria-label="Main navigation"
          >
            <a
              href="#about"
              className="text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAbout}
            </a>

            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMegaMenuOpen((prev) => !prev)}
                aria-expanded={megaMenuOpen}
                className="inline-flex items-center gap-1 text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors py-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{t.navAcademics}</span>
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </button>

              {megaMenuOpen && (
                <div className="grid grid-cols-2 gap-gutter-lg absolute left-0 top-full w-[560px] p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl z-50">
                  <div className="flex flex-col gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-primary dark:text-dark-primary uppercase">
                      Islamic Education
                    </span>
                    <a
                      href="#islamic-pathway"
                      onClick={() => {
                        onSelectPathway("islamic");
                        setMegaMenuOpen(false);
                      }}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      Dars-e-Nizami (8-Year)
                    </a>
                    <a
                      href="#hifz-department"
                      onClick={() => setMegaMenuOpen(false)}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      Hifz-ul-Quran &amp; Tajweed
                    </a>
                    <a
                      href="#islamic-pathway"
                      onClick={() => {
                        onSelectPathway("islamic");
                        setMegaMenuOpen(false);
                      }}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      Quranic &amp; Hadith Studies
                    </a>
                    <a
                      href="#islamic-pathway"
                      onClick={() => {
                        onSelectPathway("islamic");
                        setMegaMenuOpen(false);
                      }}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      Islamic Jurisprudence (Fiqh)
                    </a>
                    <a
                      href="#tablighi-department"
                      onClick={() => setMegaMenuOpen(false)}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      Tablighi &amp; Character Dev
                    </a>
                  </div>

                  <div className="flex flex-col gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                      Modern University
                    </span>
                    <a
                      href="#modern-pathway"
                      onClick={() => {
                        onSelectPathway("modern");
                        setMegaMenuOpen(false);
                      }}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      BS Computer Science
                    </a>
                    <a
                      href="#modern-pathway"
                      onClick={() => {
                        onSelectPathway("modern");
                        setMegaMenuOpen(false);
                      }}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      BS Software Engineering
                    </a>
                    <a
                      href="#modern-pathway"
                      onClick={() => {
                        onSelectPathway("modern");
                        setMegaMenuOpen(false);
                      }}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      BS Artificial Intelligence
                    </a>
                    <a
                      href="#modern-pathway"
                      onClick={() => {
                        onSelectPathway("modern");
                        setMegaMenuOpen(false);
                      }}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      Embedded Systems &amp; IT
                    </a>
                    <a
                      href="#research"
                      onClick={() => setMegaMenuOpen(false)}
                      className="text-body-sm text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary"
                    >
                      Research &amp; Entrepreneurship
                    </a>
                  </div>
                </div>
              )}
            </div>

            <a
              href="#leadership"
              className="text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              Leadership
            </a>
            <a
              href="#departments"
              className="text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              {t.navDepartments}
            </a>
            <a
              href="#library"
              className="text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              {t.navLibrary}
            </a>
            <a
              href="#admissions"
              className="text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              {t.navAdmissions}
            </a>
            <a
              href="#contact"
              className="text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap shrink-0"
            >
              {t.navContact}
            </a>
          </nav>

          {/* Global Search, Portal / Apply CTA & Mobile Menu */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open global search"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenAdmission()}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors shrink-0 whitespace-nowrap cursor-pointer"
            >
              <span>{t.applyCta}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-lg">
            <nav className="flex flex-col gap-gutter-md font-label text-label-lg" aria-label="Mobile navigation">
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1">
                {t.navAbout}
              </a>
              <a href="#leadership" onClick={() => setMobileMenuOpen(false)} className="py-1">
                Leadership &amp; Founder
              </a>
              <a
                href="#islamic-pathway"
                onClick={() => {
                  onSelectPathway("islamic");
                  setMobileMenuOpen(false);
                }}
                className="py-1"
              >
                {t.tabIslamic}
              </a>
              <a
                href="#modern-pathway"
                onClick={() => {
                  onSelectPathway("modern");
                  setMobileMenuOpen(false);
                }}
                className="py-1"
              >
                {t.tabModern}
              </a>
              <a href="#departments" onClick={() => setMobileMenuOpen(false)} className="py-1">
                {t.navDepartments}
              </a>
              <a href="#library" onClick={() => setMobileMenuOpen(false)} className="py-1">
                {t.navLibrary}
              </a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-1">
                {t.navContact}
              </a>
              <div className="flex items-center gap-gutter-sm pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPortal("overview");
                  }}
                  className="flex-1 py-2 px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant text-body-sm cursor-pointer"
                >
                  {firebaseUser ? "Open Dashboard" : "Portals & Sign In"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmission();
                  }}
                  className="flex-1 py-2 px-3 rounded bg-light-primary text-light-on-primary text-body-sm text-center cursor-pointer"
                >
                  {t.applyCta}
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
