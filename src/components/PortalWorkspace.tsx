import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  LogIn,
  LogOut,
  Plus,
  Printer,
  QrCode,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth, UserProfile } from "../context/AuthContext";
import {
  AdmissionDoc,
  AdmissionStatus,
  AnnouncementDoc,
  AssignmentDoc,
  AttendanceRecordDoc,
  AuditLogDoc,
  ContactInquiryDoc,
  createAssignment,
  createAttendanceRecord,
  createContactInquiry,
  createExamResult,
  createFeeRecord,
  createHifzRecord,
  DynamicProgramDoc,
  ExamResultDoc,
  FeeRecordDoc,
  HifzRecordDoc,
  LibraryResourceDoc,
  listAdmissions,
  listAnnouncements,
  listAssignments,
  listAttendanceRecords,
  listAuditLogs,
  listContactInquiries,
  listDynamicPrograms,
  listExamResults,
  listFeeRecords,
  listHifzRecords,
  listLibraryResources,
  listMyNotifications,
  listTablighiActivities,
  listUsersDirectory,
  markNotificationRead,
  NotificationDoc,
  sendNotification,
  SiteSettingsDoc,
  TablighiActivityDoc,
  toggleExamResultPublished,
  updateAdmissionStatus,
  updateFeeRecordStatus,
} from "../services/universityDb";
import { AdminCmsPanel } from "./AdminCmsPanel";

const DARJA_CLASSES = [
  "Darja Ula (Year 1)",
  "Darja Saniya (Year 2)",
  "Darja Salisa (Year 3)",
  "Darja Rabia (Year 4)",
  "Darja Khamisa (Year 5)",
  "Darja Sadisa (Year 6)",
  "Darja Sabia (Year 7)",
  "Darja Samina (Year 8)",
  "Hifz-ul-Quran Block",
  "BS CS · Semester 1",
  "BS CS · Semester 3",
  "BS AI · Semester 1",
  "BS SE · Semester 1",
];

const ADMISSION_STATUSES: AdmissionStatus[] = [
  "Draft",
  "Submitted",
  "Under Review",
  "Documents Required",
  "Interview Scheduled",
  "Approved",
  "Rejected",
  "Enrolled",
];

interface PortalWorkspaceProps {
  open: boolean;
  initialTab?: string;
  siteSettings: SiteSettingsDoc;
  onClose: () => void;
  onOpenAdmissionModal: () => void;
  onSiteDataUpdated: () => Promise<void>;
}

export function PortalWorkspace({
  open,
  initialTab,
  siteSettings,
  onClose,
  onOpenAdmissionModal,
  onSiteDataUpdated,
}: PortalWorkspaceProps) {
  const {
    firebaseUser,
    profile,
    isAdmin,
    isStaff,
    isFaculty,
    isParent,
    signingIn,
    authError,
    signInWithGoogle,
    logout,
    updateOwnProfile,
  } = useAuth();

  const [tab, setTab] = useState<string>("overview");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Live Firestore state
  const [admissions, setAdmissions] = useState<AdmissionDoc[]>([]);
  const [hifzLogs, setHifzLogs] = useState<HifzRecordDoc[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecordDoc[]>([]);
  const [results, setResults] = useState<ExamResultDoc[]>([]);
  const [assignments, setAssignments] = useState<AssignmentDoc[]>([]);
  const [fees, setFees] = useState<FeeRecordDoc[]>([]);
  const [notifications, setNotifications] = useState<NotificationDoc[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiryDoc[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDoc[]>([]);
  const [dynPrograms, setDynPrograms] = useState<DynamicProgramDoc[]>([]);
  const [dynAnnouncements, setDynAnnouncements] = useState<AnnouncementDoc[]>([]);
  const [dynLibrary, setDynLibrary] = useState<LibraryResourceDoc[]>([]);
  const [dynTablighi, setDynTablighi] = useState<TablighiActivityDoc[]>([]);

  // Own profile edit state
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [supportType, setSupportType] = useState<"Complaint" | "Certificate Request">("Complaint");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");

  // Faculty / Staff creation forms
  const [selectedStudentUid, setSelectedStudentUid] = useState("");
  const [hifzJuz, setHifzJuz] = useState("1");
  const [hifzSurah, setHifzSurah] = useState("Al-Baqarah");
  const [hifzSabaq, setHifzSabaq] = useState("1.5 Pages");
  const [hifzSabqi, setHifzSabqi] = useState("Last 7 Pages");
  const [hifzManzil, setHifzManzil] = useState("1 Juz");
  const [hifzTajweed, setHifzTajweed] = useState<HifzRecordDoc["tajweedRating"]>("Excellent");
  const [hifzRemarks, setHifzRemarks] = useState("");

  const [attCourse, setAttCourse] = useState("Data Structures & Algorithms");
  const [attDarja, setAttDarja] = useState(DARJA_CLASSES[0]);
  const [attStatus, setAttStatus] = useState<AttendanceRecordDoc["status"]>("Present");

  const [asgnTitle, setAsgnTitle] = useState("");
  const [asgnDesc, setAsgnDesc] = useState("");
  const [asgnType, setAsgnType] = useState<AssignmentDoc["materialType"]>("Assignment");
  const [asgnDue, setAsgnDue] = useState("");

  const [resSubject, setResSubject] = useState("");
  const [resDarja, setResDarja] = useState(DARJA_CLASSES[0]);
  const [resMarks, setResMarks] = useState("85");
  const [resTotal, setResTotal] = useState("100");
  const [resPublished, setResPublished] = useState(true);

  const [feeTerm, setFeeTerm] = useState("Fall 2026");
  const [feeTuition, setFeeTuition] = useState("45000");
  const [feeDiscount, setFeeDiscount] = useState("10000");
  const [feeDue, setFeeDue] = useState("2026-09-15");

  useEffect(() => {
    if (open && initialTab) {
      setTab(initialTab === "faculty" ? "hifz" : initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName);
      setEditPhone(profile.phone);
    }
  }, [profile]);

  const targetStudentIdForQuery = isFaculty || isStaff
    ? undefined
    : isParent && profile?.linkedStudentUid
    ? profile.linkedStudentUid
    : firebaseUser?.uid;

  const loadPortalData = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const [adm, hifz, att, res, asgn, fee, notifs, inq] = await Promise.all([
        listAdmissions(isAdmin || profile?.role === "admission_officer"),
        listHifzRecords(targetStudentIdForQuery),
        listAttendanceRecords(targetStudentIdForQuery),
        listExamResults(targetStudentIdForQuery, !(isFaculty || isAdmin)),
        listAssignments(),
        listFeeRecords(targetStudentIdForQuery),
        listMyNotifications(),
        listContactInquiries(isStaff),
      ]);

      setAdmissions(adm);
      setHifzLogs(hifz);
      setAttendance(att);
      setResults(res);
      setAssignments(asgn);
      setFees(fee);
      setNotifications(notifs);
      setInquiries(inq);

      if (isStaff) {
        const [userList, progs, anns, libs, tabs] = await Promise.all([
          listUsersDirectory(),
          listDynamicPrograms(true),
          listAnnouncements(true),
          listLibraryResources(),
          listTablighiActivities(true),
        ]);
        setUsers(userList);
        setDynPrograms(progs);
        setDynAnnouncements(anns);
        setDynLibrary(libs);
        setDynTablighi(tabs);
        if (!selectedStudentUid && userList.length > 0) {
          setSelectedStudentUid(userList[0].uid);
        }
      }
      if (isAdmin) {
        const logs = await listAuditLogs();
        setAuditLogs(logs);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load portal records.");
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, isAdmin, isFaculty, isStaff, profile?.role, targetStudentIdForQuery, selectedStudentUid]);

  useEffect(() => {
    if (open && firebaseUser) {
      void loadPortalData();
    }
  }, [open, firebaseUser, loadPortalData]);

  if (!open) return null;

  const targetUserObj =
    users.find((u) => u.uid === selectedStudentUid) ||
    profile || { uid: firebaseUser?.uid || "", displayName: firebaseUser?.displayName || "Student" };

  const computeGrade = (marks: number, total: number): { grade: string; gpa: number } => {
    const pct = total > 0 ? (marks / total) * 100 : 0;
    if (pct >= 85) return { grade: "A", gpa: 4.0 };
    if (pct >= 75) return { grade: "B+", gpa: 3.5 };
    if (pct >= 65) return { grade: "B", gpa: 3.0 };
    if (pct >= 55) return { grade: "C", gpa: 2.3 };
    if (pct >= 50) return { grade: "D", gpa: 1.7 };
    return { grade: "F", gpa: 0.0 };
  };

  const attendancePct =
    attendance.length > 0
      ? Math.round(
          (attendance.filter((a) => a.status === "Present" || a.status === "Late").length /
            attendance.length) *
            100
        )
      : null;

  const avgGpa =
    results.length > 0
      ? (results.reduce((acc, r) => acc + r.gpa, 0) / results.length).toFixed(2)
      : null;

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div
      className="fixed inset-0 z-50 bg-midnight-navy/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-workspace-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-6xl h-[92vh] rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden flex flex-col">
        {/* Top Portal Header */}
        <div className="bg-midnight-navy text-ivory-white px-gutter-lg py-4 border-b border-royal-gold/40 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-deep-emerald-green border border-royal-gold flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-royal-gold" aria-hidden="true" />
            </div>
            <div>
              <h2 id="portal-workspace-title" className="font-headline text-title-lg text-ivory-white">
                Ghani University Management Portal
              </h2>
              <p className="font-body text-body-sm text-soft-gray">
                {profile
                  ? `${profile.displayName} · Role: ${profile.role.replace("_", " ").toUpperCase()} · ID: ${profile.studentIdCode}`
                  : "Authenticated Student, Parent, Faculty & Administrative Workspace"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {firebaseUser && (
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-ivory-white/30 text-ivory-white hover:border-royal-gold font-label text-label-sm cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close portal"
              className="p-1.5 rounded-full hover:bg-white/10 text-ivory-white cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!firebaseUser ? (
          <div className="flex-1 flex flex-col items-center justify-center p-gutter-xl text-center gap-gutter-md">
            <div className="w-14 h-14 rounded-full bg-deep-emerald-green text-royal-gold flex items-center justify-center border border-royal-gold">
              <ShieldCheck className="w-7 h-7" aria-hidden="true" />
            </div>
            <h3 className="font-headline text-headline-md">Sign In to Your University Account</h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg">
              Access your persistent Student Dashboard, Online Admissions Tracker, Hifz-ul-Quran Sabaq logs, Examination Results, Fee Challans, Faculty Console, or Admin CMS.
            </p>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded bg-deep-emerald-green text-ivory-white border border-royal-gold font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="w-5 h-5 text-royal-gold" aria-hidden="true" />
              <span>{signingIn ? "Opening Google Sign-In..." : "Sign In with Google"}</span>
            </button>
            {authError && (
              <div className="w-full max-w-lg p-3 rounded-lg bg-light-error/10 border border-light-error/30 text-light-error dark:text-dark-error text-body-sm text-start">
                {authError}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Module Tabs */}
            <div className="px-gutter-lg py-2.5 bg-light-surface-container-low dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-1.5 overflow-x-auto shrink-0">
              {[
                { id: "overview", label: "Overview & ID", icon: GraduationCap },
                { id: "admissions", label: `Admissions (${admissions.length})`, icon: FileText },
                { id: "hifz", label: `Hifz-ul-Quran (${hifzLogs.length})`, icon: BookOpen },
                { id: "attendance", label: `Attendance & Courses`, icon: CalendarCheck },
                { id: "results", label: `Exams & Results (${results.length})`, icon: ClipboardCheck },
                { id: "fees", label: `Fees & Scholarships (${fees.length})`, icon: CreditCard },
                ...(isStaff
                  ? [{ id: "admin", label: "Admin CMS & Governance", icon: ShieldCheck }]
                  : []),
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setNotice(null);
                      setError(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? "bg-light-primary text-light-on-primary"
                        : "text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-lg text-light-on-surface dark:text-dark-on-surface">
              {loading && (
                <div className="text-body-sm text-light-outline">Loading live university records...</div>
              )}
              {notice && (
                <div className="p-3 rounded bg-light-primary-container/10 border border-light-primary/30 text-body-sm text-light-primary dark:text-dark-primary flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{notice}</span>
                </div>
              )}
              {error && (
                <div role="alert" className="p-3 rounded bg-light-error/10 border border-light-error/30 text-body-sm text-light-error">
                  {error}
                </div>
              )}

              {/* TAB 1: OVERVIEW, DIGITAL ID, PROFILE & NOTIFICATIONS */}
              {tab === "overview" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
                  {/* Live Metrics Row */}
                  <div className="lg:col-span-12 grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
                    <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                      <div className="font-label text-label-sm text-light-outline">Applications</div>
                      <div className="font-mono text-headline-sm mt-1 tabular-nums">{admissions.length}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                      <div className="font-label text-label-sm text-light-outline">Attendance Rate</div>
                      <div className="font-mono text-headline-sm mt-1 tabular-nums">
                        {attendancePct !== null ? `${attendancePct}%` : "No logs"}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                      <div className="font-label text-label-sm text-light-outline">Published GPA</div>
                      <div className="font-mono text-headline-sm mt-1 tabular-nums">
                        {avgGpa ?? "Pending"}
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
                      <div className="font-label text-label-sm text-light-outline">Hifz Sessions</div>
                      <div className="font-mono text-headline-sm mt-1 tabular-nums">{hifzLogs.length}</div>
                    </div>
                  </div>

                  {/* Digital Student/Member ID + Profile Edit */}
                  <div className="lg:col-span-6 flex flex-col gap-gutter-md">
                    <div className="p-gutter-lg rounded-xl bg-deep-emerald-green text-ivory-white border-2 border-royal-gold flex items-center justify-between gap-4">
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-label-sm text-royal-gold">
                          Ghani University Digital ID
                        </span>
                        <h3 className="font-headline text-headline-sm">{profile?.displayName}</h3>
                        <span className="font-mono text-mono-md text-soft-gray">
                          {profile?.studentIdCode || "GU-2026-VERIFIED"}
                        </span>
                        <span className="font-body text-body-sm text-soft-gray mt-1">
                          {profile?.programTitle} · {profile?.classOrSemester}
                        </span>
                      </div>
                      <div className="p-3 rounded-lg bg-ivory-white text-midnight-navy shrink-0 flex flex-col items-center">
                        <QrCode className="w-12 h-12" aria-hidden="true" />
                        <span className="font-mono text-[10px] mt-1">QR VERIFIED</span>
                      </div>
                    </div>

                    <form
                      onSubmit={async (e: FormEvent) => {
                        e.preventDefault();
                        await updateOwnProfile({ displayName: editName, phone: editPhone });
                        setNotice("Profile updated in Firestore.");
                      }}
                      className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
                    >
                      <h4 className="font-title text-title-md">Update My Profile</h4>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Display Name"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
                      />
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="Phone number"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm"
                      />
                      <button
                        type="submit"
                        className="self-start px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                      >
                        Save Profile
                      </button>
                    </form>
                  </div>

                  {/* Notifications & Student Support (Complaints / Certificate Request) */}
                  <div className="lg:col-span-6 flex flex-col gap-gutter-md">
                    <div className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
                      <div className="flex items-center gap-2 font-title text-title-md">
                        <Bell className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                        <span>Notifications ({notifications.filter((n) => !n.read).length} unread)</span>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="text-body-sm text-light-outline">No notifications yet.</p>
                      ) : (
                        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-40 overflow-y-auto">
                          {notifications.map((n) => (
                            <div key={n.id} className="py-2 flex items-start justify-between gap-2 text-body-sm">
                              <div>
                                <div className="font-title">{n.title}</div>
                                <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {n.body}
                                </div>
                              </div>
                              {!n.read && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await markNotificationRead(n.id);
                                    await loadPortalData();
                                  }}
                                  className="text-xs text-light-primary dark:text-dark-primary hover:underline shrink-0 cursor-pointer"
                                >
                                  Mark read
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={async (e: FormEvent) => {
                        e.preventDefault();
                        if (!profile) return;
                        await createContactInquiry({
                          inquiryType: supportType,
                          fullName: profile.displayName,
                          email: profile.email,
                          phone: profile.phone,
                          subject: supportSubject,
                          message: supportMessage,
                          preferredDate: "",
                        });
                        setSupportSubject("");
                        setSupportMessage("");
                        setNotice(`${supportType} submitted to University Registrar.`);
                        await loadPortalData();
                      }}
                      className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5"
                    >
                      <h4 className="font-title text-title-md">Submit Complaint or Certificate Request</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={supportType}
                          onChange={(e) =>
                            setSupportType(e.target.value as "Complaint" | "Certificate Request")
                          }
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                        >
                          <option value="Complaint">Student Complaint</option>
                          <option value="Certificate Request">Certificate / Transcript Request</option>
                        </select>
                        <input
                          type="text"
                          required
                          value={supportSubject}
                          onChange={(e) => setSupportSubject(e.target.value)}
                          placeholder="Subject"
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                        />
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={supportMessage}
                        onChange={(e) => setSupportMessage(e.target.value)}
                        placeholder="Describe your request or issue..."
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <button
                        type="submit"
                        className="self-start px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                      >
                        Submit to Registrar
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 2: ONLINE ADMISSIONS TRACKER & REVIEW DESK */}
              {tab === "admissions" && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-headline text-headline-sm">
                      {isAdmin || profile?.role === "admission_officer"
                        ? "Admissions Office Review Queue"
                        : "My Admission Applications"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAdmissionModal();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>New Admission Application</span>
                    </button>
                  </div>

                  {admissions.length === 0 ? (
                    <div className="p-8 text-center rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-outline">
                      No admission applications found yet. Click &ldquo;New Admission Application&rdquo; to apply.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {admissions.map((app) => (
                        <div
                          key={app.id}
                          className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="font-mono text-xs text-light-primary dark:text-dark-primary">
                                {app.trackingId} · Challan: {app.challanNo} · {app.createdAtLabel}
                              </div>
                              <div className="font-title text-title-md mt-0.5">
                                {app.fullName} — {app.programTitle}
                              </div>
                              <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {app.email} · Qualification: {app.priorQualification} · Interview:{" "}
                                {app.interviewWindow}
                              </div>
                              {app.reviewerNotes && (
                                <div className="mt-1 text-body-sm text-light-secondary dark:text-dark-secondary">
                                  Office Remarks: {app.reviewerNotes}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {isAdmin || profile?.role === "admission_officer" ? (
                                <select
                                  value={app.status}
                                  onChange={async (e) => {
                                    const nextStatus = e.target.value as AdmissionStatus;
                                    await updateAdmissionStatus(
                                      app.id,
                                      nextStatus,
                                      `Status updated to ${nextStatus} by Admissions Office.`
                                    );
                                    await sendNotification({
                                      recipientUid: app.applicantUid,
                                      title: `Admission Update: ${nextStatus}`,
                                      body: `Your application ${app.trackingId} for ${app.programTitle} is now ${nextStatus}.`,
                                      category: "Admission",
                                    });
                                    setNotice(`Updated ${app.trackingId} to ${nextStatus} and notified applicant.`);
                                    await loadPortalData();
                                  }}
                                  className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 font-label text-label-sm"
                                >
                                  {ADMISSION_STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span className="px-3 py-1 rounded-full bg-deep-emerald-green text-ivory-white border border-royal-gold font-label text-label-sm">
                                  {app.status}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: HIFZ-UL-QURAN MANAGEMENT MODULE */}
              {tab === "hifz" && (
                <div className="flex flex-col gap-4">
                  <h3 className="font-headline text-headline-sm">
                    Hifz-ul-Quran Daily Sabaq, Sabqi &amp; Manzil Module
                  </h3>

                  {isFaculty && (
                    <form
                      onSubmit={async (e: FormEvent) => {
                        e.preventDefault();
                        await createHifzRecord({
                          studentUid: targetUserObj.uid,
                          studentName: targetUserObj.displayName,
                          sessionDate: todayIso,
                          juzNumber: Number(hifzJuz) || 1,
                          surahName: hifzSurah,
                          sabaq: hifzSabaq,
                          sabqi: hifzSabqi,
                          manzil: hifzManzil,
                          tajweedRating: hifzTajweed,
                          remarks: hifzRemarks,
                        });
                        setHifzRemarks("");
                        setNotice("Daily Hifz progress logged to Firestore.");
                        await loadPortalData();
                      }}
                      className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                    >
                      <select
                        value={selectedStudentUid}
                        onChange={(e) => setSelectedStudentUid(e.target.value)}
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      >
                        {users.map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.displayName} ({u.role})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={hifzJuz}
                        onChange={(e) => setHifzJuz(e.target.value)}
                        placeholder="Juz (1-30)"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <input
                        type="text"
                        required
                        value={hifzSurah}
                        onChange={(e) => setHifzSurah(e.target.value)}
                        placeholder="Surah Name"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <input
                        type="text"
                        required
                        value={hifzSabaq}
                        onChange={(e) => setHifzSabaq(e.target.value)}
                        placeholder="Sabaq (New Lesson)"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <input
                        type="text"
                        required
                        value={hifzSabqi}
                        onChange={(e) => setHifzSabqi(e.target.value)}
                        placeholder="Sabqi (Recent Revision)"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <input
                        type="text"
                        required
                        value={hifzManzil}
                        onChange={(e) => setHifzManzil(e.target.value)}
                        placeholder="Manzil (Cumulative)"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <select
                        value={hifzTajweed}
                        onChange={(e) =>
                          setHifzTajweed(e.target.value as HifzRecordDoc["tajweedRating"])
                        }
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      >
                        <option value="Excellent">Tajweed: Excellent</option>
                        <option value="Very Good">Tajweed: Very Good</option>
                        <option value="Satisfactory">Tajweed: Satisfactory</option>
                        <option value="Needs Practice">Tajweed: Needs Practice</option>
                      </select>
                      <input
                        type="text"
                        value={hifzRemarks}
                        onChange={(e) => setHifzRemarks(e.target.value)}
                        placeholder="Qari remarks"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                      >
                        Save Daily Hifz Log
                      </button>
                    </form>
                  )}

                  {hifzLogs.length === 0 ? (
                    <div className="p-6 text-center rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-outline">
                      No Hifz-ul-Quran logs recorded yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant rounded-lg">
                      <table className="w-full text-left text-body-sm">
                        <thead className="bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-sm">
                          <tr>
                            <th className="p-3">Date</th>
                            <th className="p-3">Student</th>
                            <th className="p-3">Juz &amp; Surah</th>
                            <th className="p-3">Sabaq / Sabqi / Manzil</th>
                            <th className="p-3">Tajweed</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                          {hifzLogs.map((h) => (
                            <tr key={h.id}>
                              <td className="p-3 font-mono text-xs">{h.sessionDate}</td>
                              <td className="p-3 font-title">{h.studentName}</td>
                              <td className="p-3">
                                Juz {h.juzNumber} · {h.surahName}
                              </td>
                              <td className="p-3 text-xs">
                                Sabaq: {h.sabaq} · Sabqi: {h.sabqi} · Manzil: {h.manzil}
                              </td>
                              <td className="p-3 font-label text-xs text-light-primary dark:text-dark-primary">
                                {h.tajweedRating}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: ATTENDANCE & COURSEWORK */}
              {tab === "attendance" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
                  {/* Attendance Column */}
                  <div className="flex flex-col gap-3">
                    <h3 className="font-headline text-headline-sm">
                      Attendance Records {attendancePct !== null ? `(${attendancePct}%)` : ""}
                    </h3>
                    {isFaculty && (
                      <form
                        onSubmit={async (e: FormEvent) => {
                          e.preventDefault();
                          await createAttendanceRecord({
                            studentUid: targetUserObj.uid,
                            studentName: targetUserObj.displayName,
                            courseTitle: attCourse,
                            classOrDarja: attDarja,
                            attendanceDate: todayIso,
                            status: attStatus,
                          });
                          setNotice("Attendance saved to Firestore.");
                          await loadPortalData();
                        }}
                        className="p-3.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-2"
                      >
                        <select
                          value={selectedStudentUid}
                          onChange={(e) => setSelectedStudentUid(e.target.value)}
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
                        >
                          {users.map((u) => (
                            <option key={u.uid} value={u.uid}>
                              {u.displayName}
                            </option>
                          ))}
                        </select>
                        <select
                          value={attDarja}
                          onChange={(e) => setAttDarja(e.target.value)}
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
                        >
                          {DARJA_CLASSES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          required
                          value={attCourse}
                          onChange={(e) => setAttCourse(e.target.value)}
                          placeholder="Course / Subject"
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
                        />
                        <select
                          value={attStatus}
                          onChange={(e) =>
                            setAttStatus(e.target.value as AttendanceRecordDoc["status"])
                          }
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
                        >
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="Late">Late</option>
                          <option value="Leave">Leave</option>
                        </select>
                        <button
                          type="submit"
                          className="sm:col-span-2 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                        >
                          Mark Attendance
                        </button>
                      </form>
                    )}

                    <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded-lg max-h-72 overflow-y-auto text-body-sm">
                      {attendance.length === 0 ? (
                        <div className="p-4 text-center text-light-outline">No attendance records yet.</div>
                      ) : (
                        attendance.map((a) => (
                          <div key={a.id} className="p-3 flex justify-between items-center gap-2">
                            <div>
                              <div className="font-title">{a.courseTitle}</div>
                              <div className="text-xs text-light-outline">
                                {a.studentName} · {a.classOrDarja} · {a.attendanceDate}
                              </div>
                            </div>
                            <span className="font-label text-xs px-2.5 py-0.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container">
                              {a.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Assignments & Lecture Materials Column */}
                  <div className="flex flex-col gap-3">
                    <h3 className="font-headline text-headline-sm">Assignments &amp; Lecture Materials</h3>
                    {isFaculty && (
                      <form
                        onSubmit={async (e: FormEvent) => {
                          e.preventDefault();
                          await createAssignment({
                            courseTitle: attCourse,
                            classOrDarja: attDarja,
                            title: asgnTitle,
                            description: asgnDesc,
                            materialType: asgnType,
                            dueDate: asgnDue,
                          });
                          setAsgnTitle("");
                          setAsgnDesc("");
                          setNotice("Course material published to student dashboards.");
                          await loadPortalData();
                        }}
                        className="p-3.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-2"
                      >
                        <input
                          type="text"
                          required
                          value={asgnTitle}
                          onChange={(e) => setAsgnTitle(e.target.value)}
                          placeholder="Assignment or lecture title"
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
                        />
                        <select
                          value={asgnType}
                          onChange={(e) =>
                            setAsgnType(e.target.value as AssignmentDoc["materialType"])
                          }
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
                        >
                          <option value="Assignment">Assignment</option>
                          <option value="Lecture Note">Lecture Note</option>
                          <option value="Reading">Reading</option>
                        </select>
                        <input
                          type="text"
                          required
                          value={asgnDesc}
                          onChange={(e) => setAsgnDesc(e.target.value)}
                          placeholder="Instructions or notes"
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
                        />
                        <input
                          type="date"
                          value={asgnDue}
                          onChange={(e) => setAsgnDue(e.target.value)}
                          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-body-sm"
                        />
                        <button
                          type="submit"
                          className="sm:col-span-2 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                        >
                          Publish Material
                        </button>
                      </form>
                    )}

                    <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded-lg max-h-72 overflow-y-auto text-body-sm">
                      {assignments.length === 0 ? (
                        <div className="p-4 text-center text-light-outline">
                          No assignments or lecture notes posted yet.
                        </div>
                      ) : (
                        assignments.map((item) => (
                          <div key={item.id} className="p-3">
                            <div className="flex justify-between gap-2">
                              <span className="font-title">{item.title}</span>
                              <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                                {item.materialType}
                              </span>
                            </div>
                            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                              {item.courseTitle} ({item.classOrDarja}) · {item.description}
                              {item.dueDate ? ` · Due: ${item.dueDate}` : ""}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: EXAMINATIONS & RESULTS (DARS-E-NIZAMI & BS) */}
              {tab === "results" && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-headline text-headline-sm">
                      Dars-e-Nizami &amp; BS Examination Results
                    </h3>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm cursor-pointer"
                    >
                      <Printer className="w-4 h-4" aria-hidden="true" />
                      <span>Print Result Card</span>
                    </button>
                  </div>

                  {isFaculty && (
                    <form
                      onSubmit={async (e: FormEvent) => {
                        e.preventDefault();
                        const m = Number(resMarks) || 0;
                        const tot = Math.max(1, Number(resTotal) || 100);
                        const { grade, gpa } = computeGrade(m, tot);
                        await createExamResult({
                          studentUid: targetUserObj.uid,
                          studentName: targetUserObj.displayName,
                          programTitle: resDarja.startsWith("Darja")
                            ? "Dars-e-Nizami"
                            : "Modern University BS",
                          termOrDarja: resDarja,
                          subject: resSubject,
                          marksObtained: m,
                          totalMarks: tot,
                          grade,
                          gpa,
                          published: resPublished,
                        });
                        if (resPublished) {
                          await sendNotification({
                            recipientUid: targetUserObj.uid,
                            title: `Result Published: ${resSubject}`,
                            body: `Grade ${grade} (${m}/${tot}) published for ${resDarja}.`,
                            category: "Academic",
                          });
                        }
                        setResSubject("");
                        setNotice("Examination result recorded.");
                        await loadPortalData();
                      }}
                      className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                    >
                      <select
                        value={selectedStudentUid}
                        onChange={(e) => setSelectedStudentUid(e.target.value)}
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      >
                        {users.map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.displayName}
                          </option>
                        ))}
                      </select>
                      <select
                        value={resDarja}
                        onChange={(e) => setResDarja(e.target.value)}
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      >
                        {DARJA_CLASSES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={resSubject}
                        onChange={(e) => setResSubject(e.target.value)}
                        placeholder="Subject (e.g., Usul al-Fiqh / Machine Learning)"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        value={resMarks}
                        onChange={(e) => setResMarks(e.target.value)}
                        placeholder="Marks Obtained"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={resTotal}
                        onChange={(e) => setResTotal(e.target.value)}
                        placeholder="Total Marks"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <label className="flex items-center gap-2 text-body-sm">
                        <input
                          type="checkbox"
                          checked={resPublished}
                          onChange={(e) => setResPublished(e.target.checked)}
                        />
                        <span>Publish immediately</span>
                      </label>
                      <button
                        type="submit"
                        className="sm:col-span-3 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                      >
                        Record Examination Result
                      </button>
                    </form>
                  )}

                  {results.length === 0 ? (
                    <div className="p-6 text-center rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-outline">
                      No published examination results available yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant rounded-lg">
                      <table className="w-full text-left text-body-sm">
                        <thead className="bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-sm">
                          <tr>
                            <th className="p-3">Student</th>
                            <th className="p-3">Class / Darja</th>
                            <th className="p-3">Subject</th>
                            <th className="p-3">Marks</th>
                            <th className="p-3">Grade / GPA</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                          {results.map((r) => (
                            <tr key={r.id}>
                              <td className="p-3 font-title">{r.studentName}</td>
                              <td className="p-3">{r.termOrDarja}</td>
                              <td className="p-3">{r.subject}</td>
                              <td className="p-3 font-mono tabular-nums">
                                {r.marksObtained} / {r.totalMarks}
                              </td>
                              <td className="p-3 font-mono tabular-nums">
                                {r.grade} ({r.gpa.toFixed(2)})
                              </td>
                              <td className="p-3">
                                {isFaculty ? (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await toggleExamResultPublished(r.id, !r.published);
                                      await loadPortalData();
                                    }}
                                    className="font-label text-xs text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                                  >
                                    {r.published ? "Published (Hide)" : "Draft (Publish)"}
                                  </button>
                                ) : (
                                  <span className="font-label text-xs text-light-primary dark:text-dark-primary">
                                    Official Published
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: FEES & SCHOLARSHIPS */}
              {tab === "fees" && (
                <div className="flex flex-col gap-4">
                  <h3 className="font-headline text-headline-sm">
                    Fee Challans, Scholarships &amp; Verified Payment Records
                  </h3>

                  {(isAdmin || profile?.role === "finance_officer") && (
                    <form
                      onSubmit={async (e: FormEvent) => {
                        e.preventDefault();
                        const tuition = Math.max(0, Number(feeTuition) || 0);
                        const discount = Math.min(tuition, Math.max(0, Number(feeDiscount) || 0));
                        const challanNo = `CH-F26-${Math.floor(1000 + Math.random() * 9000)}`;
                        await createFeeRecord({
                          studentUid: targetUserObj.uid,
                          studentName: targetUserObj.displayName,
                          challanNo,
                          term: feeTerm,
                          tuitionAmount: tuition,
                          scholarshipDiscount: discount,
                          netPayable: tuition - discount,
                          status: "Unpaid",
                          dueDate: feeDue,
                        });
                        setNotice(`Issued challan ${challanNo} to ${targetUserObj.displayName}.`);
                        await loadPortalData();
                      }}
                      className="p-4 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 sm:grid-cols-5 gap-2"
                    >
                      <select
                        value={selectedStudentUid}
                        onChange={(e) => setSelectedStudentUid(e.target.value)}
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      >
                        {users.map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.displayName}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        value={feeTerm}
                        onChange={(e) => setFeeTerm(e.target.value)}
                        placeholder="Term"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <input
                        type="number"
                        value={feeTuition}
                        onChange={(e) => setFeeTuition(e.target.value)}
                        placeholder="Tuition (PKR)"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <input
                        type="number"
                        value={feeDiscount}
                        onChange={(e) => setFeeDiscount(e.target.value)}
                        placeholder="Scholarship Discount"
                        className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2.5 py-2 text-body-sm"
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                      >
                        Issue Challan
                      </button>
                    </form>
                  )}

                  {fees.length === 0 ? (
                    <div className="p-6 text-center rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-outline">
                      No fee challans issued yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant rounded-lg">
                      <table className="w-full text-left text-body-sm">
                        <thead className="bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-sm">
                          <tr>
                            <th className="p-3">Challan No.</th>
                            <th className="p-3">Student &amp; Term</th>
                            <th className="p-3">Tuition / Scholarship</th>
                            <th className="p-3">Net Payable</th>
                            <th className="p-3">Verified Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                          {fees.map((f) => (
                            <tr key={f.id}>
                              <td className="p-3 font-mono text-xs">{f.challanNo}</td>
                              <td className="p-3">
                                <div className="font-title">{f.studentName}</div>
                                <div className="text-xs text-light-outline">
                                  {f.term} · Due {f.dueDate}
                                </div>
                              </td>
                              <td className="p-3 font-mono text-xs tabular-nums">
                                {f.tuitionAmount.toLocaleString()} − {f.scholarshipDiscount.toLocaleString()}
                              </td>
                              <td className="p-3 font-mono font-semibold tabular-nums">
                                PKR {f.netPayable.toLocaleString()}
                              </td>
                              <td className="p-3">
                                {isAdmin || profile?.role === "finance_officer" ? (
                                  <select
                                    value={f.status}
                                    onChange={async (e) => {
                                      await updateFeeRecordStatus(
                                        f.id,
                                        e.target.value as FeeRecordDoc["status"]
                                      );
                                      setNotice(`Challan ${f.challanNo} status updated.`);
                                      await loadPortalData();
                                    }}
                                    className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-2 py-1 text-xs"
                                  >
                                    <option value="Unpaid">Unpaid</option>
                                    <option value="Pending Verification">Pending Verification</option>
                                    <option value="Paid">Paid</option>
                                  </select>
                                ) : (
                                  <span className="font-label text-xs">{f.status}</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: ADMIN CMS & GOVERNANCE */}
              {tab === "admin" && isStaff && (
                <AdminCmsPanel
                  siteSettings={siteSettings}
                  programs={dynPrograms}
                  announcements={dynAnnouncements}
                  library={dynLibrary}
                  tablighi={dynTablighi}
                  users={users}
                  inquiries={inquiries}
                  auditLogs={auditLogs}
                  isAdmin={isAdmin}
                  onRefreshAll={loadPortalData}
                  onSiteDataUpdated={onSiteDataUpdated}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
