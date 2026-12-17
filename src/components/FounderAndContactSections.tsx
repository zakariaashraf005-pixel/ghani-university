import { FormEvent, useState } from "react";
import { Calendar, CheckCircle2, Mail, MapPin, Clock, Send } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  createContactInquiry,
  OWNER_PORTRAIT_URL,
  SiteSettingsDoc,
  TablighiActivityDoc,
} from "../services/universityDb";

interface FounderSectionProps {
  settings: SiteSettingsDoc;
  onOpenPortal: () => void;
}

export function FounderLeadershipSection({ settings, onOpenPortal }: FounderSectionProps) {
  const [imgError, setImgError] = useState(false);
  const rawPhoto = settings.ownerPhotoUrl || OWNER_PORTRAIT_URL;
  const photoSrc = rawPhoto.startsWith("/assets/")
    ? `${import.meta.env.BASE_URL}${rawPhoto.slice(1)}`
    : rawPhoto;

  return (
    <section
      id="leadership"
      className="py-section-lg bg-light-surface-container-low dark:bg-dark-surface-container-lowest border-y border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin">
        <div className="rounded-xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Owner / Founder Portrait */}
          <div className="lg:col-span-5 relative bg-midnight-navy min-h-[360px] lg:min-h-[440px] flex items-center justify-center overflow-hidden">
            {!imgError ? (
              <img
                src={photoSrc}
                alt={`${settings.ownerName} — ${settings.ownerRole}`}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="p-8 text-center text-ivory-white">
                <p className="font-headline text-headline-sm text-royal-gold">
                  {settings.ownerName}
                </p>
                <p className="font-body text-body-sm text-soft-gray mt-1">
                  {settings.ownerRole}
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-midnight-navy/90 via-midnight-navy/45 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 text-ivory-white">
              <div>
                <div className="font-headline text-title-lg text-royal-gold">
                  {settings.ownerName}
                </div>
                <div className="font-label text-label-sm text-soft-gray">
                  {settings.ownerRole}
                </div>
              </div>
            </div>
          </div>

          {/* Founder Vision Message */}
          <div className="lg:col-span-7 p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
                  Leadership &amp; Institutional Stewardship
                </span>
                <span className="font-arabic text-title-md text-light-secondary dark:text-dark-secondary" lang="ar" dir="rtl">
                  العلم نور والأدب أساسه
                </span>
              </div>

              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                Message from the Website Owner &amp; Founder
              </h2>

              <blockquote className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                &ldquo;{settings.ownerMessage}&rdquo;
              </blockquote>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-col">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {settings.ownerName}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {settings.ownerRole}
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenPortal}
                className="px-gutter-lg py-2.5 rounded bg-deep-emerald-green text-ivory-white border border-royal-gold font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                Access University Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface ContactAndAppointmentsSectionProps {
  settings: SiteSettingsDoc;
  tablighiActivities: TablighiActivityDoc[];
}

export function ContactAndAppointmentsSection({
  settings,
  tablighiActivities,
}: ContactAndAppointmentsSectionProps) {
  const { firebaseUser, profile, signInWithGoogle } = useAuth();
  const [inquiryType, setInquiryType] = useState<"Inquiry" | "Appointment">("Inquiry");
  const [fullName, setFullName] = useState(profile?.displayName || "");
  const [email, setEmail] = useState(profile?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [subject, setSubject] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNote(null);

    const nameVal = (fullName || profile?.displayName || "").trim();
    const emailVal = (email || profile?.email || "").trim();

    if (nameVal.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      setError("Please provide a valid full name and email address.");
      return;
    }
    if (subject.trim().length < 2 || message.trim().length < 5) {
      setError("Please enter a clear subject and message.");
      return;
    }

    setSubmitting(true);
    try {
      if (firebaseUser) {
        const docId = await createContactInquiry({
          inquiryType,
          fullName: nameVal,
          email: emailVal,
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
          preferredDate: preferredDate.trim(),
        });
        setSuccessNote(
          `${inquiryType} saved permanently to your account and Admissions Office queue (Ref: ${docId.slice(0, 8).toUpperCase()}).`
        );
      } else {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            inquiryType,
            fullName: nameVal,
            email: emailVal,
            subject: subject.trim(),
            message: message.trim(),
            preferredDate: preferredDate.trim(),
          }),
        });
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          setError(
            "Guest form relay requires the Node server. Please click 'Sign in with Google to save inquiry' below to save directly to Firestore."
          );
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to send inquiry.");
          return;
        }
        setSuccessNote(
          `Your ${inquiryType.toLowerCase()} was validated (Ref: ${data.referenceId}). Sign in with Google to track its status in your dashboard.`
        );
      }
      setSubject("");
      setMessage("");
      setPreferredDate("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-section-lg bg-light-surface-container-low dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        {/* Left: Campus Contact Info & Upcoming Tablighi / Welfare Schedule */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-primary dark:text-dark-primary">
              Admissions Desk &amp; Counseling
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Contact &amp; Counseling Appointments
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Book an in-person or virtual counseling session for Dars-e-Nizami, Hifz-ul-Quran, or BS University admissions.
            </p>
          </div>

          <div className="flex flex-col gap-3 p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>{settings.contactAddress}</span>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span className="font-mono text-mono-md">{settings.contactEmail}</span>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>{settings.officeHours}</span>
            </div>
          </div>

          {tablighiActivities.length > 0 && (
            <div className="flex flex-col gap-3 p-gutter-lg rounded-xl bg-deep-emerald-green text-ivory-white border border-royal-gold/50">
              <span className="font-label text-label-sm text-royal-gold">
                Upcoming Tarbiyah &amp; Community Gatherings
              </span>
              <div className="flex flex-col gap-3">
                {tablighiActivities.slice(0, 2).map((act) => (
                  <div key={act.id} className="border-t border-royal-gold/25 pt-2.5 first:border-t-0 first:pt-0">
                    <div className="font-title text-title-md text-ivory-white">{act.title}</div>
                    <div className="font-body text-body-sm text-soft-gray">
                      {act.scheduleDate} · {act.location}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Real Contact & Appointment Form */}
        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-md">
            <div className="inline-flex rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-1 border border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setInquiryType("Inquiry")}
                className={`px-3.5 py-1.5 rounded font-label text-label-sm cursor-pointer ${
                  inquiryType === "Inquiry"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface dark:text-dark-on-surface"
                }`}
              >
                General Inquiry
              </button>
              <button
                type="button"
                onClick={() => setInquiryType("Appointment")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded font-label text-label-sm cursor-pointer ${
                  inquiryType === "Appointment"
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface dark:text-dark-on-surface"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Book Counseling</span>
              </button>
            </div>

            {!firebaseUser && (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                Sign in to save to portal history
              </button>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded bg-light-error/10 border border-light-error/30 text-light-error dark:text-dark-error text-body-sm"
            >
              {error}
            </div>
          )}

          {successNote && (
            <div className="mb-4 p-3.5 rounded bg-light-primary-container/10 dark:bg-dark-primary-container/40 border border-light-primary/40 flex items-start gap-2.5 text-body-sm">
              <CheckCircle2 className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successNote}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Full Name *</span>
                <input
                  type="text"
                  required
                  value={fullName || profile?.displayName || ""}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Email Address *</span>
                <input
                  type="email"
                  required
                  value={email || profile?.email || ""}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Phone Number</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                />
              </label>

              {inquiryType === "Appointment" ? (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Preferred Counseling Date *</span>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                  />
                </label>
              ) : (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Subject *</span>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Dars-e-Nizami / BS AI Eligibility"
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                  />
                </label>
              )}
            </div>

            {inquiryType === "Appointment" && (
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Counseling Topic *</span>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Hifz-ul-Quran + BS CS Dual Schedule Guidance"
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Message *</span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your questions, academic background, or counseling goals..."
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
              />
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? "Submitting..."
                    : inquiryType === "Appointment"
                    ? "Request Counseling Appointment"
                    : "Send Message"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
