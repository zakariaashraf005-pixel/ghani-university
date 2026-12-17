import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Cpu,
  FileCheck2,
  LogIn,
  Paperclip,
  Send,
  X,
} from "lucide-react";
import {
  LAB_FACILITIES,
  LIBRARY_CATALOG,
  PROGRAMS,
  ProgramItem,
  SEARCH_ENTRIES,
} from "../data/universityData";
import { useAuth } from "../context/AuthContext";
import {
  AdmissionDoc,
  AnnouncementDoc,
  DynamicProgramDoc,
  LibraryResourceDoc,
  submitAdmissionApplication,
} from "../services/universityDb";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProgram: (programId: string) => void;
  dynamicPrograms: DynamicProgramDoc[];
  liveAnnouncements: AnnouncementDoc[];
  liveLibrary: LibraryResourceDoc[];
}

export function SearchModal({
  open,
  onClose,
  onSelectProgram,
  dynamicPrograms,
  liveAnnouncements,
  liveLibrary,
}: SearchModalProps) {
  const [queryText, setQueryText] = useState("");
  const [category, setCategory] = useState<"all" | "programs" | "library" | "news">("all");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQueryText("");
      setCategory("all");
    }
  }, [open]);

  const combinedItems = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      meta: string;
      cat: "programs" | "library" | "news";
      href: string;
      programId?: string;
    }> = [];

    for (const s of SEARCH_ENTRIES) {
      items.push({
        id: s.id,
        title: s.title,
        meta: s.meta,
        cat: s.pathwayType === "facility" ? "library" : "programs",
        href: s.href,
        programId: s.programId,
      });
    }
    for (const p of dynamicPrograms) {
      if (!items.some((i) => i.title.toLowerCase() === p.title.toLowerCase())) {
        items.push({
          id: `dp-${p.id}`,
          title: p.title,
          meta: p.durationOrCredits,
          cat: "programs",
          href: p.pathway === "islamic" ? "#islamic-pathway" : "#modern-pathway",
          programId: p.id,
        });
      }
    }
    for (const b of liveLibrary) {
      items.push({
        id: `lb-${b.id}`,
        title: `${b.title} — ${b.author}`,
        meta: b.referenceCode,
        cat: "library",
        href: "#library",
      });
    }
    for (const a of liveAnnouncements) {
      items.push({
        id: `an-${a.id}`,
        title: a.title,
        meta: a.category,
        cat: "news",
        href: "#news",
      });
    }
    return items;
  }, [dynamicPrograms, liveAnnouncements, liveLibrary]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return combinedItems.filter((item) => {
      if (category !== "all" && item.cat !== category) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q);
    });
  }, [combinedItems, queryText, category]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-midnight-navy/70 backdrop-blur-sm flex items-start justify-center pt-20 px-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-2xl flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <h2
            id="search-modal-title"
            className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
          >
            Search Ghani University
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-full hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer text-light-on-surface dark:text-dark-on-surface"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <input
          ref={inputRef}
          type="search"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search programs, digital library books, news, or facilities..."
          className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-gutter-md py-3 font-body text-body-md focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
        />

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { k: "all", l: "All Public Records" },
              { k: "programs", l: "Academic Programs" },
              { k: "library", l: "Digital Library" },
              { k: "news", l: "News & Notices" },
            ] as const
          ).map((c) => (
            <button
              key={c.k}
              type="button"
              onClick={() => setCategory(c.k)}
              className={`px-3 py-1 rounded font-label text-label-sm cursor-pointer ${
                category === c.k
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
              }`}
            >
              {c.l}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-gutter-xs max-h-72 overflow-y-auto font-body text-body-sm">
          {results.length === 0 ? (
            <div className="p-4 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No matching public records found for &ldquo;{queryText}&rdquo;.
            </div>
          ) : (
            results.slice(0, 15).map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => {
                  onClose();
                  if (item.programId) {
                    onSelectProgram(item.programId);
                  }
                }}
                className="p-2.5 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container flex justify-between items-center gap-3 text-light-on-surface dark:text-dark-on-surface transition-colors"
              >
                <span className="truncate">{item.title}</span>
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums shrink-0">
                  {item.meta}
                </span>
              </a>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface ProgramDetailModalProps {
  program: ProgramItem | null;
  onClose: () => void;
  onApply: (programId: string) => void;
}

export function ProgramDetailModal({ program, onClose, onApply }: ProgramDetailModalProps) {
  if (!program) return null;

  const isIslamic = program.pathway === "islamic";

  return (
    <div
      className="fixed inset-0 z-50 bg-midnight-navy/75 backdrop-blur-sm flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="program-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden flex flex-col">
        <div
          className={`p-gutter-lg flex items-start justify-between gap-gutter-md ${
            isIslamic
              ? "bg-deep-emerald-green text-ivory-white border-b border-royal-gold/40"
              : "bg-midnight-navy text-ivory-white border-b border-dark-outline-variant"
          }`}
        >
          <div>
            <div className="font-label text-label-sm text-royal-gold mb-1">
              {isIslamic ? "Pathway A · Islamic Education" : "Pathway B · Modern University"}
            </div>
            <h3 id="program-detail-title" className="font-headline text-headline-md">
              {program.title}
            </h3>
            <p className="font-body text-body-sm text-soft-gray mt-1">{program.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close program details"
            className="p-1.5 rounded-full hover:bg-white/10 text-ivory-white cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-md text-light-on-surface dark:text-dark-on-surface">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-label-sm text-light-outline dark:text-dark-outline">
                Duration / Credits
              </div>
              <div className="font-mono text-mono-md mt-1 tabular-nums">
                {program.durationOrCredits}
              </div>
            </div>
            <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-label-sm text-light-outline dark:text-dark-outline">
                Schedule Block
              </div>
              <div className="font-body text-body-sm mt-1">{program.scheduleBlock}</div>
            </div>
            <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
              <div className="font-label text-label-sm text-light-outline dark:text-dark-outline">
                Eligibility
              </div>
              <div className="font-body text-body-sm mt-1">{program.eligibility}</div>
            </div>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {program.overview}
          </p>

          <div>
            <h4 className="font-title text-title-md mb-2">Curriculum &amp; Academic Highlights</h4>
            <ul className="flex flex-col gap-2">
              {program.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onApply(program.id);
              }}
              className="inline-flex items-center gap-1.5 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
            >
              <span>Apply to {program.title}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AdmissionModalProps {
  open: boolean;
  initialProgramId?: string;
  availablePrograms: ProgramItem[];
  onClose: () => void;
  onOpenPortalAdmissions: () => void;
}

export function AdmissionModal({
  open,
  initialProgramId,
  availablePrograms,
  onClose,
  onOpenPortalAdmissions,
}: AdmissionModalProps) {
  const { firebaseUser, profile, signingIn, authError, signInWithGoogle } = useAuth();
  const list = availablePrograms.length > 0 ? availablePrograms : PROGRAMS;
  const defaultProgram = list.find((p) => p.id === initialProgramId) || list[0];

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pathway, setPathway] = useState<"islamic" | "modern">(defaultProgram.pathway);
  const [programId, setProgramId] = useState(defaultProgram.id);
  const [priorQualification, setPriorQualification] = useState("");
  const [documentNames, setDocumentNames] = useState<string[]>([]);
  const [scholarshipInterest, setScholarshipInterest] = useState(false);
  const [step, setStep] = useState<"form" | "preview" | "receipt">("form");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<AdmissionDoc | null>(null);

  useEffect(() => {
    if (open) {
      const target = list.find((p) => p.id === initialProgramId) || list[0];
      setPathway(target.pathway);
      setProgramId(target.id);
      setFullName(profile?.displayName || firebaseUser?.displayName || "");
      setEmail(profile?.email || firebaseUser?.email || "");
      setPhone(profile?.phone || "");
      setStep("form");
      setError(null);
      setReceipt(null);
    }
  }, [open, initialProgramId, profile, firebaseUser, list]);

  const filteredPrograms = useMemo(
    () => list.filter((p) => p.pathway === pathway),
    [list, pathway]
  );

  useEffect(() => {
    if (!filteredPrograms.some((p) => p.id === programId)) {
      setProgramId(filteredPrograms[0]?.id || "");
    }
  }, [filteredPrograms, programId]);

  if (!open) return null;

  const selectedProgramObj = list.find((p) => p.id === programId) || list[0];

  const handleFileChange = (files: FileList | null) => {
    if (!files) return;
    const names = Array.from(files)
      .slice(0, 6)
      .map((f) => `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`);
    setDocumentNames(names);
  };

  const handleConfirmSubmit = async (submitStatus: "Draft" | "Submitted") => {
    setError(null);
    setSubmitting(true);
    try {
      const saved = await submitAdmissionApplication({
        fullName,
        email,
        phone,
        pathway,
        programId: selectedProgramObj.id,
        programTitle: selectedProgramObj.title,
        priorQualification,
        documentNames,
        scholarshipRequested: scholarshipInterest,
        status: submitStatus,
      });
      setReceipt(saved);
      setStep("receipt");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-midnight-navy/75 backdrop-blur-sm flex items-center justify-center p-gutter-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admission-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden my-auto">
        <div className="bg-deep-emerald-green text-ivory-white p-gutter-lg border-b border-royal-gold/40 flex items-center justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm text-royal-gold">
              Fall 2026 Online Admission Portal
            </span>
            <h2 id="admission-modal-title" className="font-headline text-headline-md">
              {step === "receipt"
                ? "Application Stored in Admissions Database"
                : step === "preview"
                ? "Review Application Before Submission"
                : "Apply to Ghani University"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admission portal"
            className="p-1.5 rounded-full hover:bg-white/10 text-ivory-white cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {!firebaseUser ? (
          <div className="p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <h3 className="font-headline text-headline-sm">Sign In to Start Your Application</h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              Verify your account with Google Sign-In so your application, tracking ID, fee challan, and interview schedule are permanently linked to your applicant dashboard.
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{signingIn ? "Opening Google Sign-In..." : "Continue with Google Sign-In"}</span>
            </button>
            {authError && (
              <div className="w-full max-w-md p-3 rounded-lg bg-light-error/10 border border-light-error/30 text-light-error dark:text-dark-error text-body-sm text-start">
                {authError}
              </div>
            )}
          </div>
        ) : step === "receipt" && receipt ? (
          <div className="p-gutter-lg flex flex-col gap-gutter-md text-light-on-surface dark:text-dark-on-surface">
            <div className="p-gutter-md rounded-lg bg-light-primary-container/10 dark:bg-dark-primary-container/40 border border-light-primary/30 flex items-start gap-3">
              <FileCheck2
                className="w-6 h-6 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-title text-title-md">
                  Tracking ID: <span className="font-mono">{receipt.trackingId}</span>
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Status: <strong>{receipt.status}</strong> · Saved permanently to Firestore under your verified account.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm">
              <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                <div className="font-label text-label-sm text-light-outline dark:text-dark-outline">
                  Selected Program
                </div>
                <div className="font-title text-title-md mt-1">{receipt.programTitle}</div>
              </div>
              <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                <div className="font-label text-label-sm text-light-outline dark:text-dark-outline">
                  Fee Challan Number
                </div>
                <div className="font-mono text-mono-md mt-1 tabular-nums">{receipt.challanNo}</div>
              </div>
              <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant sm:col-span-2">
                <div className="font-label text-label-sm text-light-outline dark:text-dark-outline">
                  Provisional Assessment Window
                </div>
                <div className="font-body text-body-md mt-1">{receipt.interviewWindow}</div>
              </div>
            </div>

            <div className="flex justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPortalAdmissions();
                }}
                className="px-gutter-lg py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
              >
                Track in My Dashboard
              </button>
            </div>
          </div>
        ) : step === "preview" ? (
          <div className="p-gutter-lg flex flex-col gap-gutter-md">
            {error && (
              <div role="alert" className="p-3 rounded bg-light-error/10 border border-light-error/40 text-light-error text-body-sm">
                {error}
              </div>
            )}
            <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-sm">
              <div className="p-3 flex justify-between">
                <span className="text-light-outline dark:text-dark-outline">Applicant Name</span>
                <span className="font-title">{fullName}</span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-light-outline dark:text-dark-outline">Email &amp; Phone</span>
                <span>
                  {email} {phone ? `· ${phone}` : ""}
                </span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-light-outline dark:text-dark-outline">Pathway &amp; Program</span>
                <span className="font-title">{selectedProgramObj.title}</span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-light-outline dark:text-dark-outline">Prior Qualification</span>
                <span>{priorQualification || "Not specified"}</span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-light-outline dark:text-dark-outline">Attached Document Checklist</span>
                <span>{documentNames.length > 0 ? documentNames.join(", ") : "None attached yet"}</span>
              </div>
              <div className="p-3 flex justify-between">
                <span className="text-light-outline dark:text-dark-outline">Scholarship Aid</span>
                <span>{scholarshipInterest ? "Requested" : "Not requested"}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep("form")}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg cursor-pointer"
              >
                Edit Details
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleConfirmSubmit("Draft")}
                  className="px-4 py-2 rounded border border-light-primary text-light-primary dark:text-dark-primary font-label text-label-lg cursor-pointer disabled:opacity-60"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleConfirmSubmit("Submitted")}
                  className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Confirm & Submit Application"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (!fullName.trim() || !email.trim()) {
                setError("Full name and email are required.");
                return;
              }
              setError(null);
              setStep("preview");
            }}
            className="p-gutter-lg flex flex-col gap-gutter-md"
          >
            {error && (
              <div role="alert" className="p-3 rounded bg-light-error/10 border border-light-error/40 text-light-error text-body-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm">Applicant Full Name *</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm">Verified Email *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm">Educational Pathway</span>
                <select
                  value={pathway}
                  onChange={(e) => setPathway(e.target.value as "islamic" | "modern")}
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                >
                  <option value="islamic">Pathway A · Islamic Education</option>
                  <option value="modern">Pathway B · Modern University (BS)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm">Academic Program</span>
                <select
                  value={programId}
                  onChange={(e) => setProgramId(e.target.value)}
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                >
                  {filteredPrograms.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.durationOrCredits})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm">Prior Qualification</span>
                <input
                  type="text"
                  value={priorQualification}
                  onChange={(e) => setPriorQualification(e.target.value)}
                  placeholder="e.g., Matriculation / FSc / Nazra"
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm">Contact Phone</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-body-md focus:outline-none focus:border-light-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm inline-flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Supporting Documents Checklist (Transcripts / CNIC / B-Form PDF or JPG)</span>
              </span>
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(e.target.files)}
                className="text-body-sm file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-light-surface-container-low dark:file:bg-dark-surface-container file:font-label file:text-label-sm"
              />
              {documentNames.length > 0 && (
                <span className="text-body-sm text-light-primary dark:text-dark-primary">
                  Selected: {documentNames.join(" · ")}
                </span>
              )}
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <input
                type="checkbox"
                checked={scholarshipInterest}
                onChange={(e) => setScholarshipInterest(e.target.checked)}
                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span>Apply for Merit or Need-Based Scholarship Evaluation</span>
            </label>

            <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
              >
                <span>Preview Application</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface FacilityModalProps {
  facility: "library" | "labs" | null;
  liveLibrary: LibraryResourceDoc[];
  onClose: () => void;
}

export function FacilityModal({ facility, liveLibrary, onClose }: FacilityModalProps) {
  const [collectionFilter, setCollectionFilter] = useState<string>("All");
  const [searchBook, setSearchBook] = useState("");
  const [bookmarked, setBookmarked] = useState<string[]>([]);

  if (!facility) return null;

  const mergedCatalog =
    liveLibrary.length > 0
      ? liveLibrary
      : LIBRARY_CATALOG.map((b) => ({
          ...b,
          summary: "Authorized Ghani University reference collection.",
          resourceUrl: "",
        }));

  const collections = [
    "All",
    "Classical Tafsir & Hadith",
    "Dars-e-Nizami Core",
    "Computing & AI Journals",
    "Lecture Notes",
  ];

  const filteredBooks = mergedCatalog.filter((b) => {
    if (collectionFilter !== "All" && b.collection !== collectionFilter) return false;
    const q = searchBook.trim().toLowerCase();
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.referenceCode.toLowerCase().includes(q)
    );
  });

  const toggleBookmark = (id: string) => {
    setBookmarked((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-midnight-navy/75 backdrop-blur-sm flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="facility-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="bg-deep-emerald-green text-ivory-white p-gutter-lg border-b border-royal-gold/40 flex items-center justify-between gap-gutter-md shrink-0">
          <div className="flex items-center gap-3">
            {facility === "library" ? (
              <BookOpen className="w-6 h-6 text-royal-gold" aria-hidden="true" />
            ) : (
              <Cpu className="w-6 h-6 text-royal-gold" aria-hidden="true" />
            )}
            <h2 id="facility-modal-title" className="font-headline text-headline-sm">
              {facility === "library"
                ? "Digital Islamic & Academic Library Catalog"
                : "AI & Embedded Systems Laboratories"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close facility overview"
            className="p-1.5 rounded-full hover:bg-white/10 text-ivory-white cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-md text-light-on-surface dark:text-dark-on-surface overflow-y-auto">
          {facility === "library" ? (
            <>
              <input
                type="search"
                value={searchBook}
                onChange={(e) => setSearchBook(e.target.value)}
                placeholder="Search by title, author, or call number..."
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm focus:outline-none focus:border-light-primary"
              />
              <div className="flex flex-wrap gap-2">
                {collections.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setCollectionFilter(col)}
                    className={`px-3 py-1.5 rounded font-label text-label-sm cursor-pointer transition-colors ${
                      collectionFilter === col
                        ? "bg-light-primary text-light-on-primary"
                        : "bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded-lg">
                {filteredBooks.length === 0 ? (
                  <div className="p-4 text-center text-body-sm text-light-on-surface-variant">
                    No matching books found.
                  </div>
                ) : (
                  filteredBooks.map((book) => {
                    const isSaved = bookmarked.includes(book.id);
                    return (
                      <div
                        key={book.id}
                        className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-title text-title-md">{book.title}</div>
                          <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {book.author} · {book.format}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                            {book.referenceCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(book.id)}
                            className={`px-2.5 py-1 rounded font-label text-label-sm border cursor-pointer ${
                              isSaved
                                ? "bg-royal-gold text-midnight-navy border-royal-gold"
                                : "border-light-outline-variant dark:border-dark-outline-variant"
                            }`}
                          >
                            {isSaved ? "Bookmarked" : "Bookmark"}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {LAB_FACILITIES.map((lab) => (
                <div
                  key={lab.id}
                  className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2"
                >
                  <div className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    {lab.wing}
                  </div>
                  <h3 className="font-title text-title-md">{lab.name}</h3>
                  <div className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary">
                    {lab.workstations}
                  </div>
                  <ul className="flex flex-col gap-1.5 mt-1 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lab.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Assalamu Alaikum! Ask about Dars-e-Nizami, Hifz-ul-Quran, BS Computer Science, or admissions in English, Urdu, or Roman Urdu.",
    },
  ]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const updatedHistory: ChatMessage[] = [...messages, { role: "user", text: trimmed }];
    setMessages(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        setError(
          "The live AI Assistant backend requires the Node server (available on the AI Studio published app). All portals, admissions, Hifz logs, and Firebase features work directly here."
        );
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reach the assistant right now.");
      } else {
        setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
      }
    } catch {
      setError("Network error while contacting the Ghani University Assistant.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open AI University Assistant"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-deep-emerald-green text-ivory-white border-2 border-royal-gold shadow-lg hover:bg-light-primary-container transition-colors cursor-pointer"
      >
        <Bot className="w-5 h-5 text-royal-gold" aria-hidden="true" />
        <span className="font-label text-label-lg">Ask Ghani AI</span>
      </button>

      {open && (
        <div className="fixed bottom-20 right-6 z-50 w-80 sm:w-96 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-royal-gold shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-deep-emerald-green text-ivory-white p-gutter-md flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <Bot className="w-5 h-5 text-royal-gold" aria-hidden="true" />
              <span className="font-title text-title-md">Ghani University Assistant</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="text-ivory-white hover:text-royal-gold cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-gutter-md flex flex-col gap-gutter-sm max-h-72 overflow-y-auto font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-deep-emerald-green text-ivory-white self-end max-w-[85%]"
                    : "bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant self-start max-w-[92%]"
                }`}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div className="p-2.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container text-light-outline dark:text-dark-outline self-start">
                Thinking...
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-2.5 rounded-lg bg-light-error/10 border border-light-error/30 text-light-error dark:text-dark-error"
              >
                {error}
              </div>
            )}
          </div>

          <div className="px-gutter-md pb-2 flex flex-wrap gap-1.5">
            {["Hifz + BS CS together?", "Fall 2026 scholarships?"].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessage(prompt)}
                className="text-[11px] font-label px-2.5 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-gutter-md pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English, Urdu, or Arabic..."
              className="flex-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
