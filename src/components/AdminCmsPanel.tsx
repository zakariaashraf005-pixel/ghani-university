import { FormEvent, useState } from "react";
import { Download, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { UserProfile, UserRole } from "../context/AuthContext";
import {
  AnnouncementDoc,
  AuditLogDoc,
  ContactInquiryDoc,
  createAnnouncement,
  createDynamicProgram,
  createLibraryResource,
  createTablighiActivity,
  deleteAnnouncement,
  deleteDynamicProgram,
  deleteLibraryResource,
  DynamicProgramDoc,
  LibraryResourceDoc,
  saveSiteSettings,
  seedInitialCampusRecords,
  SiteSettingsDoc,
  TablighiActivityDoc,
  updateContactInquiryStatus,
  updateUserAccountAdmin,
} from "../services/universityDb";

const ALL_ROLES: UserRole[] = [
  "super_admin",
  "admin",
  "admission_officer",
  "department_head",
  "faculty",
  "teacher",
  "student",
  "parent",
  "content_manager",
  "librarian",
  "exam_officer",
  "finance_officer",
  "applicant",
];

interface AdminCmsPanelProps {
  siteSettings: SiteSettingsDoc;
  programs: DynamicProgramDoc[];
  announcements: AnnouncementDoc[];
  library: LibraryResourceDoc[];
  tablighi: TablighiActivityDoc[];
  users: UserProfile[];
  inquiries: ContactInquiryDoc[];
  auditLogs: AuditLogDoc[];
  isAdmin: boolean;
  onRefreshAll: () => Promise<void>;
  onSiteDataUpdated: () => Promise<void>;
}

export function AdminCmsPanel({
  siteSettings,
  programs,
  announcements,
  library,
  tablighi,
  users,
  inquiries,
  auditLogs,
  isAdmin,
  onRefreshAll,
  onSiteDataUpdated,
}: AdminCmsPanelProps) {
  const [subTab, setSubTab] = useState<"cms" | "academics" | "users" | "inquiries" | "audit">("cms");
  const [cmsDraft, setCmsDraft] = useState<SiteSettingsDoc>(siteSettings);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick Add Forms
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annCat, setAnnCat] = useState<AnnouncementDoc["category"]>("Admission");
  const [annDate, setAnnDate] = useState("");

  const [progTitle, setProgTitle] = useState("");
  const [progSub, setProgSub] = useState("");
  const [progPathway, setProgPathway] = useState<"islamic" | "modern">("islamic");
  const [progCredits, setProgCredits] = useState("4 Years");
  const [progFee, setProgFee] = useState("25000");

  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [bookCol, setBookCol] =
    useState<LibraryResourceDoc["collection"]>("Classical Tafsir & Hadith");
  const [bookCode, setBookCode] = useState("");

  const [tabTitle, setTabTitle] = useState("");
  const [tabDate, setTabDate] = useState("");
  const [tabLoc, setTabLoc] = useState("Ghani University Central Mosque");

  const runAction = async (fn: () => Promise<void>, successText: string) => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await fn();
      setStatusMsg(successText);
      await onRefreshAll();
      await onSiteDataUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Operation failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCms = async (e: FormEvent) => {
    e.preventDefault();
    await runAction(async () => {
      await saveSiteSettings(cmsDraft);
    }, "Website CMS & Founder profile saved and published live.");
  };

  const exportCsv = (filename: string, rows: Record<string, unknown>[]) => {
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Admin Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "cms", label: "Website CMS & Owner Profile" },
              { id: "academics", label: "Programs, News & Library" },
              { id: "users", label: `Users & RBAC (${users.length})` },
              { id: "inquiries", label: `Inquiries (${inquiries.length})` },
              { id: "audit", label: `Audit Logs (${auditLogs.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3 py-1.5 rounded font-label text-label-sm cursor-pointer ${
                subTab === tab.id
                  ? "bg-deep-emerald-green text-ivory-white border border-royal-gold"
                  : "bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isAdmin && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void runAction(async () => {
                await seedInitialCampusRecords();
              }, "Initial campus catalog, CMS defaults, and announcements seeded in Firestore.")
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-royal-gold text-light-secondary dark:text-dark-secondary font-label text-label-sm hover:bg-royal-gold/10 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Initialize Default Campus Data</span>
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="p-3 rounded bg-light-primary-container/10 border border-light-primary/30 text-body-sm text-light-primary dark:text-dark-primary">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="p-3 rounded bg-light-error/10 border border-light-error/30 text-body-sm text-light-error">
          {errorMsg}
        </div>
      )}

      {/* 1. Dynamic Website CMS */}
      {subTab === "cms" && (
        <form onSubmit={handleSaveCms} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Hero Headline</span>
            <input
              type="text"
              required
              value={cmsDraft.heroTitle}
              onChange={(e) => setCmsDraft({ ...cmsDraft, heroTitle: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Hero Badge</span>
            <input
              type="text"
              required
              value={cmsDraft.heroBadge}
              onChange={(e) => setCmsDraft({ ...cmsDraft, heroBadge: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-sm">Hero Subtitle</span>
            <textarea
              rows={2}
              required
              value={cmsDraft.heroSubtitle}
              onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubtitle: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Website Owner / Founder Name</span>
            <input
              type="text"
              required
              value={cmsDraft.ownerName}
              onChange={(e) => setCmsDraft({ ...cmsDraft, ownerName: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Owner Title / Role</span>
            <input
              type="text"
              required
              value={cmsDraft.ownerRole}
              onChange={(e) => setCmsDraft({ ...cmsDraft, ownerRole: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-sm">Owner Portrait Path / URL</span>
            <input
              type="text"
              required
              value={cmsDraft.ownerPhotoUrl}
              onChange={(e) => setCmsDraft({ ...cmsDraft, ownerPhotoUrl: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm font-mono"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-sm">Owner / Founder Message</span>
            <textarea
              rows={3}
              required
              value={cmsDraft.ownerMessage}
              onChange={(e) => setCmsDraft({ ...cmsDraft, ownerMessage: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Vision Statement</span>
            <textarea
              rows={2}
              required
              value={cmsDraft.visionText}
              onChange={(e) => setCmsDraft({ ...cmsDraft, visionText: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Mission Statement</span>
            <textarea
              rows={2}
              required
              value={cmsDraft.missionText}
              onChange={(e) => setCmsDraft({ ...cmsDraft, missionText: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Admissions Office Address</span>
            <input
              type="text"
              value={cmsDraft.contactAddress}
              onChange={(e) => setCmsDraft({ ...cmsDraft, contactAddress: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Admissions Email</span>
            <input
              type="email"
              value={cmsDraft.contactEmail}
              onChange={(e) => setCmsDraft({ ...cmsDraft, contactEmail: e.target.value })}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
            />
          </label>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save &amp; Publish to Live Website</span>
            </button>
          </div>
        </form>
      )}

      {/* 2. Dynamic Programs, Announcements, Library & Tablighi CRUD */}
      {subTab === "academics" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          {/* Publish Announcement */}
          <div className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <h4 className="font-title text-title-md">Announcements &amp; News ({announcements.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement headline"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <select
                value={annCat}
                onChange={(e) => setAnnCat(e.target.value as AnnouncementDoc["category"])}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              >
                <option value="Admission">Admission</option>
                <option value="Academic">Academic</option>
                <option value="Event">Event</option>
                <option value="Examination">Examination</option>
                <option value="Tablighi">Tablighi</option>
              </select>
              <input
                type="text"
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Details..."
                className="sm:col-span-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <input
                type="date"
                value={annDate}
                onChange={(e) => setAnnDate(e.target.value)}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <button
                type="button"
                disabled={busy || !annTitle.trim() || !annBody.trim()}
                onClick={() =>
                  void runAction(async () => {
                    await createAnnouncement({
                      title: annTitle,
                      body: annBody,
                      category: annCat,
                      eventDate: annDate,
                      published: true,
                    });
                    setAnnTitle("");
                    setAnnBody("");
                  }, "Announcement published.")
                }
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Publish Notice</span>
              </button>
            </div>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-40 overflow-y-auto text-body-sm">
              {announcements.map((a) => (
                <div key={a.id} className="py-2 flex items-center justify-between gap-2">
                  <span className="truncate">
                    <strong>{a.category}:</strong> {a.title}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(async () => {
                        await deleteAnnouncement(a.id);
                      }, "Announcement deleted.")
                    }
                    aria-label={`Delete ${a.title}`}
                    className="text-light-error hover:underline cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Add Academic Program */}
          <div className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <h4 className="font-title text-title-md">Dynamic Academic Programs ({programs.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={progTitle}
                onChange={(e) => setProgTitle(e.target.value)}
                placeholder="Program title (e.g., BS Data Science)"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <select
                value={progPathway}
                onChange={(e) => setProgPathway(e.target.value as "islamic" | "modern")}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              >
                <option value="islamic">Islamic Education</option>
                <option value="modern">Modern University</option>
              </select>
              <input
                type="text"
                value={progSub}
                onChange={(e) => setProgSub(e.target.value)}
                placeholder="Focus area subtitle"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <input
                type="text"
                value={progCredits}
                onChange={(e) => setProgCredits(e.target.value)}
                placeholder="Duration / Credits"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <input
                type="number"
                value={progFee}
                onChange={(e) => setProgFee(e.target.value)}
                placeholder="Term Fee"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <button
                type="button"
                disabled={busy || !progTitle.trim() || !progSub.trim()}
                onClick={() =>
                  void runAction(async () => {
                    await createDynamicProgram({
                      pathway: progPathway,
                      title: progTitle,
                      subtitle: progSub,
                      durationOrCredits: progCredits || "4 Years",
                      eligibility: progPathway === "islamic" ? "Matric / Assessment" : "Intermediate (Min 50%)",
                      scheduleBlock: "Main Campus Academic Block",
                      overview: `${progTitle} — ${progSub}. Configured dynamically by Ghani University administration.`,
                      tuitionFee: Number(progFee) || 0,
                      highlights: ["Structured assessment schedule", "Faculty mentorship"],
                      active: true,
                    });
                    setProgTitle("");
                    setProgSub("");
                  }, "Academic program added to Firestore.")
                }
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Program</span>
              </button>
            </div>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-40 overflow-y-auto text-body-sm">
              {programs.map((p) => (
                <div key={p.id} className="py-2 flex items-center justify-between gap-2">
                  <span className="truncate">
                    {p.title} ({p.pathway})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(async () => {
                        await deleteDynamicProgram(p.id);
                      }, "Program removed.")
                    }
                    aria-label={`Delete ${p.title}`}
                    className="text-light-error cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Digital Library Book Manager */}
          <div className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <h4 className="font-title text-title-md">Digital Library Catalog ({library.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder="Book or journal title"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <input
                type="text"
                value={bookAuthor}
                onChange={(e) => setBookAuthor(e.target.value)}
                placeholder="Author / Scholar"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <select
                value={bookCol}
                onChange={(e) => setBookCol(e.target.value as LibraryResourceDoc["collection"])}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              >
                <option value="Classical Tafsir & Hadith">Classical Tafsir &amp; Hadith</option>
                <option value="Dars-e-Nizami Core">Dars-e-Nizami Core</option>
                <option value="Computing & AI Journals">Computing &amp; AI Journals</option>
                <option value="Lecture Notes">Lecture Notes</option>
              </select>
              <input
                type="text"
                value={bookCode}
                onChange={(e) => setBookCode(e.target.value)}
                placeholder="Call Code (e.g., GU-TAF-0201)"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <button
                type="button"
                disabled={busy || !bookTitle.trim() || !bookAuthor.trim()}
                onClick={() =>
                  void runAction(async () => {
                    await createLibraryResource({
                      title: bookTitle,
                      author: bookAuthor,
                      collection: bookCol,
                      format: "Authorized Digital PDF",
                      referenceCode: bookCode || `GU-LIB-${Math.floor(100 + Math.random() * 900)}`,
                      summary: "University library resource.",
                      resourceUrl: "",
                    });
                    setBookTitle("");
                    setBookAuthor("");
                    setBookCode("");
                  }, "Resource added to Digital Library.")
                }
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Library Resource</span>
              </button>
            </div>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-36 overflow-y-auto text-body-sm">
              {library.map((b) => (
                <div key={b.id} className="py-2 flex items-center justify-between gap-2">
                  <span className="truncate">
                    {b.title} · <span className="font-mono">{b.referenceCode}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(async () => {
                        await deleteLibraryResource(b.id);
                      }, "Library item removed.")
                    }
                    aria-label={`Delete ${b.title}`}
                    className="text-light-error cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tablighi & Character Development */}
          <div className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <h4 className="font-title text-title-md">Tablighi &amp; Character Activities ({tablighi.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={tabTitle}
                onChange={(e) => setTabTitle(e.target.value)}
                placeholder="Session or welfare drive title"
                className="sm:col-span-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <input
                type="text"
                value={tabDate}
                onChange={(e) => setTabDate(e.target.value)}
                placeholder="Schedule (e.g., Fridays after Jummah)"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <input
                type="text"
                value={tabLoc}
                onChange={(e) => setTabLoc(e.target.value)}
                placeholder="Campus venue"
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
              />
              <button
                type="button"
                disabled={busy || !tabTitle.trim() || !tabDate.trim()}
                onClick={() =>
                  void runAction(async () => {
                    await createTablighiActivity({
                      title: tabTitle,
                      category: "Tarbiyah Gathering",
                      scheduleDate: tabDate,
                      location: tabLoc || "Central Mosque",
                      speaker: "Tablighi Department Faculty",
                      description: "Open to students, faculty, and campus community.",
                      published: true,
                    });
                    setTabTitle("");
                    setTabDate("");
                  }, "Tablighi activity published.")
                }
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Schedule Activity</span>
              </button>
            </div>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-36 overflow-y-auto text-body-sm">
              {tablighi.map((act) => (
                <div key={act.id} className="py-2 flex justify-between gap-2">
                  <span className="truncate">{act.title}</span>
                  <span className="font-mono text-xs shrink-0">{act.scheduleDate}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. Users & 13-Role RBAC Management */}
      {subTab === "users" && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h4 className="font-title text-title-md">Registered Accounts &amp; Role Permissions</h4>
            <button
              type="button"
              onClick={() =>
                exportCsv(
                  "ghani-university-users.csv",
                  users.map((u) => ({
                    uid: u.uid,
                    name: u.displayName,
                    email: u.email,
                    role: u.role,
                    status: u.status,
                    studentId: u.studentIdCode,
                  }))
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
          <div className="overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant rounded-lg">
            <table className="w-full text-left text-body-sm">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-sm">
                <tr>
                  <th className="p-3">Member</th>
                  <th className="p-3">ID Code</th>
                  <th className="p-3">Role (RBAC)</th>
                  <th className="p-3">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {users.map((u) => (
                  <tr key={u.uid}>
                    <td className="p-3">
                      <div className="font-title">{u.displayName}</div>
                      <div className="text-xs text-light-outline dark:text-dark-outline">{u.email}</div>
                    </td>
                    <td className="p-3 font-mono text-xs">{u.studentIdCode || u.uid.slice(0, 8)}</td>
                    <td className="p-3">
                      <select
                        disabled={!isAdmin || busy}
                        value={u.role}
                        onChange={(e) =>
                          void runAction(async () => {
                            await updateUserAccountAdmin(u.uid, {
                              role: e.target.value as UserRole,
                            });
                          }, `Updated ${u.displayName}'s role.`)
                        }
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2 py-1 text-xs"
                      >
                        {ALL_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <select
                        disabled={!isAdmin || busy}
                        value={u.status}
                        onChange={(e) =>
                          void runAction(async () => {
                            await updateUserAccountAdmin(u.uid, {
                              status: e.target.value as "active" | "suspended",
                            });
                          }, `Updated ${u.displayName}'s status.`)
                        }
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2 py-1 text-xs"
                      >
                        <option value="active">Active</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Inquiries, Appointments & Complaints */}
      {subTab === "inquiries" && (
        <div className="flex flex-col gap-3">
          <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded-lg">
            {inquiries.length === 0 ? (
              <div className="p-6 text-center text-body-sm text-light-outline">
                No contact inquiries, counseling appointments, or complaints submitted yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                      {inq.inquiryType} · {inq.createdAtLabel}
                      {inq.preferredDate ? ` · Requested: ${inq.preferredDate}` : ""}
                    </div>
                    <div className="font-title text-title-md">{inq.subject}</div>
                    <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {inq.fullName} ({inq.email}) — {inq.message}
                    </div>
                  </div>
                  <select
                    value={inq.status}
                    disabled={busy}
                    onChange={(e) =>
                      void runAction(async () => {
                        await updateContactInquiryStatus(
                          inq.id,
                          e.target.value as ContactInquiryDoc["status"]
                        );
                      }, "Inquiry status updated.")
                    }
                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-xs shrink-0"
                  >
                    <option value="Open">Open</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. Immutable Administrative Audit Logs */}
      {subTab === "audit" && (
        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded-lg max-h-96 overflow-y-auto text-body-sm">
          {auditLogs.length === 0 ? (
            <div className="p-6 text-center text-light-outline">
              Administrative actions will be logged immutably here.
            </div>
          ) : (
            auditLogs.map((log) => (
              <div key={log.id} className="p-3 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                    {log.action}
                  </span>{" "}
                  — {log.summary}
                </div>
                <span className="text-xs text-light-outline dark:text-dark-outline">
                  {log.actorEmail} · {log.createdAtLabel}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
