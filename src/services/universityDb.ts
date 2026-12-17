import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "../lib/firebase";
import { UserProfile, UserRole } from "../context/AuthContext";
import { LIBRARY_CATALOG, PROGRAMS } from "../data/universityData";

export const OWNER_PORTRAIT_URL = `${import.meta.env.BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-01_at_2.40.04_PM_ee788d39.jpeg`;

export interface SiteSettingsDoc {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  visionText: string;
  missionText: string;
  ownerName: string;
  ownerRole: string;
  ownerMessage: string;
  ownerPhotoUrl: string;
  contactAddress: string;
  contactEmail: string;
  officeHours: string;
  published: boolean;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsDoc = {
  heroBadge: "Dual-Heritage Academic Excellence",
  heroTitle: "Where Islamic Wisdom Meets Modern Innovation",
  heroSubtitle:
    "Empowering the next generation through Islamic knowledge, modern education, research, technology, and moral excellence.",
  visionText:
    "To stand as an internationally respected seat of learning where Quranic wisdom, moral discipline, and technological innovation advance human society.",
  missionText:
    "Deliver rigorous Dars-e-Nizami and Hifz-ul-Quran training alongside BS Computer Science, AI, and Engineering programs with zero compromise on character.",
  ownerName: "Founder & Chancellor",
  ownerRole: "Website Owner & Patron · Ghani University",
  ownerMessage:
    "Ghani University was envisioned to end the divide between sacred Islamic scholarship and contemporary scientific progress. Our campus nurtures Hafiz scholars, Dars-e-Nizami jurists, and modern software and AI engineers grounded in unwavering moral character.",
  ownerPhotoUrl: OWNER_PORTRAIT_URL,
  contactAddress: "Main Campus Road, Academic Block A",
  contactEmail: "admissions@ghaniuniversity.edu",
  officeHours: "Mon–Sat · 08:00 AM – 04:00 PM",
  published: true,
};

export interface DynamicProgramDoc {
  id: string;
  pathway: "islamic" | "modern";
  title: string;
  subtitle: string;
  durationOrCredits: string;
  eligibility: string;
  scheduleBlock: string;
  overview: string;
  tuitionFee: number;
  highlights: string[];
  active: boolean;
}

export interface AnnouncementDoc {
  id: string;
  title: string;
  body: string;
  category: "Admission" | "Academic" | "Event" | "Examination" | "Tablighi";
  eventDate: string;
  published: boolean;
  authorUid: string;
}

export interface LibraryResourceDoc {
  id: string;
  title: string;
  author: string;
  collection:
    | "Classical Tafsir & Hadith"
    | "Dars-e-Nizami Core"
    | "Computing & AI Journals"
    | "Lecture Notes";
  format: string;
  referenceCode: string;
  summary: string;
  resourceUrl: string;
}

export type AdmissionStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Documents Required"
  | "Interview Scheduled"
  | "Approved"
  | "Rejected"
  | "Enrolled";

export interface AdmissionDoc {
  id: string;
  applicantUid: string;
  trackingId: string;
  fullName: string;
  email: string;
  phone: string;
  pathway: "islamic" | "modern";
  programId: string;
  programTitle: string;
  priorQualification: string;
  documentNames: string[];
  scholarshipRequested: boolean;
  status: AdmissionStatus;
  interviewWindow: string;
  challanNo: string;
  reviewerNotes: string;
  createdAtLabel: string;
}

export interface HifzRecordDoc {
  id: string;
  studentUid: string;
  studentName: string;
  teacherUid: string;
  teacherName: string;
  sessionDate: string;
  juzNumber: number;
  surahName: string;
  sabaq: string;
  sabqi: string;
  manzil: string;
  tajweedRating: "Excellent" | "Very Good" | "Satisfactory" | "Needs Practice";
  remarks: string;
}

export interface AttendanceRecordDoc {
  id: string;
  studentUid: string;
  studentName: string;
  courseTitle: string;
  classOrDarja: string;
  attendanceDate: string;
  status: "Present" | "Absent" | "Late" | "Leave";
  markedByUid: string;
  markedByName: string;
}

export interface ExamResultDoc {
  id: string;
  studentUid: string;
  studentName: string;
  programTitle: string;
  termOrDarja: string;
  subject: string;
  marksObtained: number;
  totalMarks: number;
  grade: string;
  gpa: number;
  published: boolean;
  recordedByUid: string;
}

export interface AssignmentDoc {
  id: string;
  courseTitle: string;
  classOrDarja: string;
  title: string;
  description: string;
  materialType: "Assignment" | "Lecture Note" | "Reading";
  dueDate: string;
  teacherUid: string;
  teacherName: string;
}

export interface FeeRecordDoc {
  id: string;
  studentUid: string;
  studentName: string;
  challanNo: string;
  term: string;
  tuitionAmount: number;
  scholarshipDiscount: number;
  netPayable: number;
  status: "Unpaid" | "Pending Verification" | "Paid";
  dueDate: string;
}

export interface TablighiActivityDoc {
  id: string;
  title: string;
  category:
    | "Tarbiyah Gathering"
    | "Community Welfare"
    | "Scholarly Lecture"
    | "Volunteer Training";
  scheduleDate: string;
  location: string;
  speaker: string;
  description: string;
  published: boolean;
  createdByUid: string;
}

export interface ContactInquiryDoc {
  id: string;
  submittedByUid: string;
  inquiryType: "Inquiry" | "Appointment" | "Complaint" | "Certificate Request";
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  preferredDate: string;
  status: "Open" | "Confirmed" | "Resolved" | "Cancelled";
  createdAtLabel: string;
}

export interface NotificationDoc {
  id: string;
  recipientUid: string;
  title: string;
  body: string;
  category: "Admission" | "Academic" | "Fee" | "System";
  read: boolean;
  createdAtLabel: string;
}

export interface AuditLogDoc {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  summary: string;
  createdAtLabel: string;
}

function formatTimestamp(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  return "Just now";
}

function clampStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

// ===== Audit Trail Helper =====
export async function recordAuditLog(
  action: string,
  targetCollection: string,
  summary: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await addDoc(collection(db, "audit_logs"), {
      actorUid: user.uid,
      actorEmail: clampStr(user.email || "staff@ghaniuniversity.edu", 160),
      action: clampStr(action, 80),
      targetCollection: clampStr(targetCollection, 80),
      summary: clampStr(summary, 300),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Non-blocking audit log error logging
    console.warn("Audit log skipped:", err);
  }
}

export async function listAuditLogs(): Promise<AuditLogDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, "audit_logs"), limit(40)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        actorUid: String(data.actorUid || ""),
        actorEmail: String(data.actorEmail || ""),
        action: String(data.action || ""),
        targetCollection: String(data.targetCollection || ""),
        summary: String(data.summary || ""),
        createdAtLabel: formatTimestamp(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "audit_logs");
  }
}

// ===== Site Settings (CMS) =====
export async function getSiteSettings(): Promise<SiteSettingsDoc> {
  try {
    const snap = await getDoc(doc(db, "site_settings", "main"));
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    const d = snap.data();
    return {
      heroBadge: String(d.heroBadge || DEFAULT_SITE_SETTINGS.heroBadge),
      heroTitle: String(d.heroTitle || DEFAULT_SITE_SETTINGS.heroTitle),
      heroSubtitle: String(d.heroSubtitle || DEFAULT_SITE_SETTINGS.heroSubtitle),
      visionText: String(d.visionText || DEFAULT_SITE_SETTINGS.visionText),
      missionText: String(d.missionText || DEFAULT_SITE_SETTINGS.missionText),
      ownerName: String(d.ownerName || DEFAULT_SITE_SETTINGS.ownerName),
      ownerRole: String(d.ownerRole || DEFAULT_SITE_SETTINGS.ownerRole),
      ownerMessage: String(d.ownerMessage || DEFAULT_SITE_SETTINGS.ownerMessage),
      ownerPhotoUrl: String(d.ownerPhotoUrl || OWNER_PORTRAIT_URL),
      contactAddress: String(d.contactAddress || DEFAULT_SITE_SETTINGS.contactAddress),
      contactEmail: String(d.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail),
      officeHours: String(d.officeHours || DEFAULT_SITE_SETTINGS.officeHours),
      published: Boolean(d.published ?? true),
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(settings: SiteSettingsDoc): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in required.");
  try {
    await setDoc(doc(db, "site_settings", "main"), {
      heroBadge: clampStr(settings.heroBadge, 120),
      heroTitle: clampStr(settings.heroTitle, 180),
      heroSubtitle: clampStr(settings.heroSubtitle, 400),
      visionText: clampStr(settings.visionText, 500),
      missionText: clampStr(settings.missionText, 500),
      ownerName: clampStr(settings.ownerName, 120),
      ownerRole: clampStr(settings.ownerRole, 120),
      ownerMessage: clampStr(settings.ownerMessage, 800),
      ownerPhotoUrl: clampStr(settings.ownerPhotoUrl || OWNER_PORTRAIT_URL, 500),
      contactAddress: clampStr(settings.contactAddress, 200),
      contactEmail: clampStr(settings.contactEmail, 160),
      officeHours: clampStr(settings.officeHours, 120),
      published: Boolean(settings.published),
      updatedByUid: user.uid,
      updatedAt: serverTimestamp(),
    });
    await recordAuditLog("UPDATE_CMS", "site_settings", `Published CMS updates (${settings.heroTitle})`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "site_settings/main");
  }
}

// ===== Academic Programs =====
export async function listDynamicPrograms(includeInactive = false): Promise<DynamicProgramDoc[]> {
  try {
    const q = includeInactive
      ? query(collection(db, "programs"), limit(40))
      : query(collection(db, "programs"), where("active", "==", true), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        pathway: data.pathway === "modern" ? "modern" : "islamic",
        title: String(data.title || ""),
        subtitle: String(data.subtitle || ""),
        durationOrCredits: String(data.durationOrCredits || ""),
        eligibility: String(data.eligibility || ""),
        scheduleBlock: String(data.scheduleBlock || ""),
        overview: String(data.overview || ""),
        tuitionFee: Number(data.tuitionFee || 0),
        highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
        active: Boolean(data.active),
      };
    });
  } catch {
    return [];
  }
}

export async function createDynamicProgram(input: Omit<DynamicProgramDoc, "id">): Promise<string> {
  try {
    const ref = await addDoc(collection(db, "programs"), {
      pathway: input.pathway,
      title: clampStr(input.title, 120),
      subtitle: clampStr(input.subtitle, 160),
      durationOrCredits: clampStr(input.durationOrCredits, 80),
      eligibility: clampStr(input.eligibility, 160),
      scheduleBlock: clampStr(input.scheduleBlock, 120),
      overview: clampStr(input.overview, 800),
      tuitionFee: Math.max(0, Number(input.tuitionFee) || 0),
      highlights: input.highlights.slice(0, 10).map((h) => clampStr(h, 200)),
      active: Boolean(input.active),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await recordAuditLog("CREATE_PROGRAM", "programs", `Added program ${input.title}`);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "programs");
  }
}

export async function deleteDynamicProgram(programId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "programs", programId));
    await recordAuditLog("DELETE_PROGRAM", "programs", `Removed program ${programId}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `programs/${programId}`);
  }
}

// ===== Announcements & Events =====
export async function listAnnouncements(includeDrafts = false): Promise<AnnouncementDoc[]> {
  try {
    const q = includeDrafts
      ? query(collection(db, "announcements"), limit(30))
      : query(collection(db, "announcements"), where("published", "==", true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ""),
        body: String(data.body || ""),
        category: (data.category as AnnouncementDoc["category"]) || "Academic",
        eventDate: String(data.eventDate || ""),
        published: Boolean(data.published),
        authorUid: String(data.authorUid || ""),
      };
    });
  } catch {
    return [];
  }
}

export async function createAnnouncement(
  input: Omit<AnnouncementDoc, "id" | "authorUid">
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in required.");
  try {
    const ref = await addDoc(collection(db, "announcements"), {
      title: clampStr(input.title, 180),
      body: clampStr(input.body, 1200),
      category: input.category,
      eventDate: clampStr(input.eventDate, 40),
      published: Boolean(input.published),
      authorUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await recordAuditLog("CREATE_ANNOUNCEMENT", "announcements", `Created announcement: ${input.title}`);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "announcements");
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "announcements", id));
    await recordAuditLog("DELETE_ANNOUNCEMENT", "announcements", `Deleted announcement ${id}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
  }
}

// ===== Digital Library =====
export async function listLibraryResources(): Promise<LibraryResourceDoc[]> {
  try {
    const snap = await getDocs(query(collection(db, "library_resources"), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ""),
        author: String(data.author || ""),
        collection: (data.collection as LibraryResourceDoc["collection"]) || "Classical Tafsir & Hadith",
        format: String(data.format || ""),
        referenceCode: String(data.referenceCode || ""),
        summary: String(data.summary || ""),
        resourceUrl: String(data.resourceUrl || ""),
      };
    });
  } catch {
    return [];
  }
}

export async function createLibraryResource(
  input: Omit<LibraryResourceDoc, "id">
): Promise<string> {
  try {
    const ref = await addDoc(collection(db, "library_resources"), {
      title: clampStr(input.title, 180),
      author: clampStr(input.author, 120),
      collection: input.collection,
      format: clampStr(input.format, 120),
      referenceCode: clampStr(input.referenceCode, 40),
      summary: clampStr(input.summary, 600),
      resourceUrl: clampStr(input.resourceUrl, 400),
      createdAt: serverTimestamp(),
    });
    await recordAuditLog("CREATE_LIBRARY_BOOK", "library_resources", `Added book ${input.title}`);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "library_resources");
  }
}

export async function deleteLibraryResource(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "library_resources", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `library_resources/${id}`);
  }
}

// ===== Online Admissions =====
export async function submitAdmissionApplication(input: {
  fullName: string;
  email: string;
  phone: string;
  pathway: "islamic" | "modern";
  programId: string;
  programTitle: string;
  priorQualification: string;
  documentNames: string[];
  scholarshipRequested: boolean;
  status: "Draft" | "Submitted";
}): Promise<AdmissionDoc> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in with Google to submit and track your application.");

  const code = Math.floor(1000 + Math.random() * 9000);
  const trackingId = `GU-2026-${code}`;
  const challanNo = `CH-F26-${code}`;
  const interviewWindow =
    input.pathway === "islamic"
      ? "Monday, 09:30 AM · Academic Block B"
      : "Wednesday, 10:30 AM · Academic Block A";

  try {
    const payload = {
      applicantUid: user.uid,
      trackingId,
      fullName: clampStr(input.fullName, 120),
      email: clampStr(input.email, 160),
      phone: clampStr(input.phone, 40),
      pathway: input.pathway,
      programId: clampStr(input.programId, 80),
      programTitle: clampStr(input.programTitle, 120),
      priorQualification: clampStr(input.priorQualification || "Pending Transcript", 160),
      documentNames: input.documentNames.slice(0, 10).map((n) => clampStr(n, 120)),
      scholarshipRequested: Boolean(input.scholarshipRequested),
      status: input.status,
      interviewWindow,
      challanNo,
      reviewerNotes: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, "admissions"), payload);
    return {
      id: ref.id,
      ...payload,
      createdAtLabel: "Just now",
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "admissions");
  }
}

function mapAdmissionDoc(d: { id: string; data: () => Record<string, unknown> }): AdmissionDoc {
  const data = d.data();
  return {
    id: d.id,
    applicantUid: String(data.applicantUid || ""),
    trackingId: String(data.trackingId || ""),
    fullName: String(data.fullName || ""),
    email: String(data.email || ""),
    phone: String(data.phone || ""),
    pathway: data.pathway === "modern" ? "modern" : "islamic",
    programId: String(data.programId || ""),
    programTitle: String(data.programTitle || ""),
    priorQualification: String(data.priorQualification || ""),
    documentNames: Array.isArray(data.documentNames) ? data.documentNames.map(String) : [],
    scholarshipRequested: Boolean(data.scholarshipRequested),
    status: (data.status as AdmissionStatus) || "Submitted",
    interviewWindow: String(data.interviewWindow || ""),
    challanNo: String(data.challanNo || ""),
    reviewerNotes: String(data.reviewerNotes || ""),
    createdAtLabel: formatTimestamp(data.createdAt),
  };
}

export async function listAdmissions(adminView = false): Promise<AdmissionDoc[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const q = adminView
      ? query(collection(db, "admissions"), limit(50))
      : query(collection(db, "admissions"), where("applicantUid", "==", user.uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map(mapAdmissionDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "admissions");
  }
}

export async function updateAdmissionStatus(
  applicationId: string,
  status: AdmissionStatus,
  reviewerNotes: string,
  interviewWindow?: string
): Promise<void> {
  try {
    const patch: Record<string, unknown> = {
      status,
      reviewerNotes: clampStr(reviewerNotes, 600),
      updatedAt: serverTimestamp(),
    };
    if (interviewWindow !== undefined) {
      patch.interviewWindow = clampStr(interviewWindow, 120);
    }
    await updateDoc(doc(db, "admissions", applicationId), patch);
    await recordAuditLog("UPDATE_ADMISSION", "admissions", `Set application ${applicationId} to ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `admissions/${applicationId}`);
  }
}

// ===== Hifz-ul-Quran Records =====
export async function listHifzRecords(targetStudentUid?: string): Promise<HifzRecordDoc[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const q = targetStudentUid
      ? query(collection(db, "hifz_records"), where("studentUid", "==", targetStudentUid), limit(40))
      : query(collection(db, "hifz_records"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        studentUid: String(data.studentUid || ""),
        studentName: String(data.studentName || ""),
        teacherUid: String(data.teacherUid || ""),
        teacherName: String(data.teacherName || ""),
        sessionDate: String(data.sessionDate || ""),
        juzNumber: Number(data.juzNumber || 1),
        surahName: String(data.surahName || ""),
        sabaq: String(data.sabaq || ""),
        sabqi: String(data.sabqi || ""),
        manzil: String(data.manzil || ""),
        tajweedRating: (data.tajweedRating as HifzRecordDoc["tajweedRating"]) || "Very Good",
        remarks: String(data.remarks || ""),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "hifz_records");
  }
}

export async function createHifzRecord(
  input: Omit<HifzRecordDoc, "id" | "teacherUid" | "teacherName">
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in required.");
  try {
    const ref = await addDoc(collection(db, "hifz_records"), {
      studentUid: clampStr(input.studentUid, 128),
      studentName: clampStr(input.studentName, 120),
      teacherUid: user.uid,
      teacherName: clampStr(user.displayName || user.email || "Qari Instructor", 120),
      sessionDate: clampStr(input.sessionDate, 24),
      juzNumber: Math.min(30, Math.max(1, Number(input.juzNumber) || 1)),
      surahName: clampStr(input.surahName, 80),
      sabaq: clampStr(input.sabaq, 120),
      sabqi: clampStr(input.sabqi, 120),
      manzil: clampStr(input.manzil, 120),
      tajweedRating: input.tajweedRating,
      remarks: clampStr(input.remarks, 400),
      createdAt: serverTimestamp(),
    });
    await recordAuditLog("LOG_HIFZ", "hifz_records", `Logged Hifz Sabaq for ${input.studentName}`);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "hifz_records");
  }
}

// ===== Attendance Records =====
export async function listAttendanceRecords(targetStudentUid?: string): Promise<AttendanceRecordDoc[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const q = targetStudentUid
      ? query(collection(db, "attendance_records"), where("studentUid", "==", targetStudentUid), limit(50))
      : query(collection(db, "attendance_records"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        studentUid: String(data.studentUid || ""),
        studentName: String(data.studentName || ""),
        courseTitle: String(data.courseTitle || ""),
        classOrDarja: String(data.classOrDarja || ""),
        attendanceDate: String(data.attendanceDate || ""),
        status: (data.status as AttendanceRecordDoc["status"]) || "Present",
        markedByUid: String(data.markedByUid || ""),
        markedByName: String(data.markedByName || ""),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "attendance_records");
  }
}

export async function createAttendanceRecord(
  input: Omit<AttendanceRecordDoc, "id" | "markedByUid" | "markedByName">
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in required.");
  try {
    const ref = await addDoc(collection(db, "attendance_records"), {
      studentUid: clampStr(input.studentUid, 128),
      studentName: clampStr(input.studentName, 120),
      courseTitle: clampStr(input.courseTitle, 120),
      classOrDarja: clampStr(input.classOrDarja, 80),
      attendanceDate: clampStr(input.attendanceDate, 24),
      status: input.status,
      markedByUid: user.uid,
      markedByName: clampStr(user.displayName || user.email || "Faculty Member", 120),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "attendance_records");
  }
}

// ===== Examination Results =====
export async function listExamResults(
  targetStudentUid?: string,
  publishedOnly = false
): Promise<ExamResultDoc[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    let q;
    if (targetStudentUid && publishedOnly) {
      q = query(
        collection(db, "exam_results"),
        where("studentUid", "==", targetStudentUid),
        where("published", "==", true),
        limit(50)
      );
    } else if (targetStudentUid) {
      q = query(collection(db, "exam_results"), where("studentUid", "==", targetStudentUid), limit(50));
    } else {
      q = query(collection(db, "exam_results"), limit(50));
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        studentUid: String(data.studentUid || ""),
        studentName: String(data.studentName || ""),
        programTitle: String(data.programTitle || ""),
        termOrDarja: String(data.termOrDarja || ""),
        subject: String(data.subject || ""),
        marksObtained: Number(data.marksObtained || 0),
        totalMarks: Number(data.totalMarks || 100),
        grade: String(data.grade || ""),
        gpa: Number(data.gpa || 0),
        published: Boolean(data.published),
        recordedByUid: String(data.recordedByUid || ""),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "exam_results");
  }
}

export async function createExamResult(
  input: Omit<ExamResultDoc, "id" | "recordedByUid">
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in required.");
  try {
    const ref = await addDoc(collection(db, "exam_results"), {
      studentUid: clampStr(input.studentUid, 128),
      studentName: clampStr(input.studentName, 120),
      programTitle: clampStr(input.programTitle, 120),
      termOrDarja: clampStr(input.termOrDarja, 80),
      subject: clampStr(input.subject, 120),
      marksObtained: Math.max(0, Number(input.marksObtained) || 0),
      totalMarks: Math.max(1, Number(input.totalMarks) || 100),
      grade: clampStr(input.grade, 12),
      gpa: Math.min(4, Math.max(0, Number(input.gpa) || 0)),
      published: Boolean(input.published),
      recordedByUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await recordAuditLog(
      "ENTER_RESULT",
      "exam_results",
      `Recorded ${input.subject} marks for ${input.studentName}`
    );
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "exam_results");
  }
}

export async function toggleExamResultPublished(id: string, published: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, "exam_results", id), {
      published,
      updatedAt: serverTimestamp(),
    });
    await recordAuditLog("PUBLISH_RESULT", "exam_results", `Set result ${id} published=${published}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `exam_results/${id}`);
  }
}

// ===== Assignments & Lecture Materials =====
export async function listAssignments(): Promise<AssignmentDoc[]> {
  if (!auth.currentUser) return [];
  try {
    const snap = await getDocs(
      query(
        collection(db, "assignments"),
        where("materialType", "in", ["Assignment", "Lecture Note", "Reading"]),
        limit(40)
      )
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        courseTitle: String(data.courseTitle || ""),
        classOrDarja: String(data.classOrDarja || ""),
        title: String(data.title || ""),
        description: String(data.description || ""),
        materialType: (data.materialType as AssignmentDoc["materialType"]) || "Assignment",
        dueDate: String(data.dueDate || ""),
        teacherUid: String(data.teacherUid || ""),
        teacherName: String(data.teacherName || ""),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "assignments");
  }
}

export async function createAssignment(
  input: Omit<AssignmentDoc, "id" | "teacherUid" | "teacherName">
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in required.");
  try {
    const ref = await addDoc(collection(db, "assignments"), {
      courseTitle: clampStr(input.courseTitle, 120),
      classOrDarja: clampStr(input.classOrDarja, 80),
      title: clampStr(input.title, 160),
      description: clampStr(input.description, 800),
      materialType: input.materialType,
      dueDate: clampStr(input.dueDate, 32),
      teacherUid: user.uid,
      teacherName: clampStr(user.displayName || user.email || "Faculty Member", 120),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "assignments");
  }
}

// ===== Fee & Scholarship Records =====
export async function listFeeRecords(targetStudentUid?: string): Promise<FeeRecordDoc[]> {
  if (!auth.currentUser) return [];
  try {
    const q = targetStudentUid
      ? query(collection(db, "fee_records"), where("studentUid", "==", targetStudentUid), limit(30))
      : query(collection(db, "fee_records"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        studentUid: String(data.studentUid || ""),
        studentName: String(data.studentName || ""),
        challanNo: String(data.challanNo || ""),
        term: String(data.term || ""),
        tuitionAmount: Number(data.tuitionAmount || 0),
        scholarshipDiscount: Number(data.scholarshipDiscount || 0),
        netPayable: Number(data.netPayable || 0),
        status: (data.status as FeeRecordDoc["status"]) || "Unpaid",
        dueDate: String(data.dueDate || ""),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "fee_records");
  }
}

export async function createFeeRecord(input: Omit<FeeRecordDoc, "id">): Promise<string> {
  try {
    const ref = await addDoc(collection(db, "fee_records"), {
      studentUid: clampStr(input.studentUid, 128),
      studentName: clampStr(input.studentName, 120),
      challanNo: clampStr(input.challanNo, 40),
      term: clampStr(input.term, 80),
      tuitionAmount: Math.max(0, Number(input.tuitionAmount) || 0),
      scholarshipDiscount: Math.max(0, Number(input.scholarshipDiscount) || 0),
      netPayable: Math.max(0, Number(input.netPayable) || 0),
      status: input.status,
      dueDate: clampStr(input.dueDate, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await recordAuditLog("CREATE_FEE_CHALLAN", "fee_records", `Issued challan ${input.challanNo}`);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "fee_records");
  }
}

export async function updateFeeRecordStatus(
  id: string,
  status: FeeRecordDoc["status"]
): Promise<void> {
  try {
    await updateDoc(doc(db, "fee_records", id), {
      status,
      updatedAt: serverTimestamp(),
    });
    await recordAuditLog("UPDATE_FEE_STATUS", "fee_records", `Updated fee record ${id} to ${status}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `fee_records/${id}`);
  }
}

// ===== Tablighi & Character Development =====
export async function listTablighiActivities(includeDrafts = false): Promise<TablighiActivityDoc[]> {
  try {
    const q = includeDrafts
      ? query(collection(db, "tablighi_activities"), limit(30))
      : query(collection(db, "tablighi_activities"), where("published", "==", true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ""),
        category: (data.category as TablighiActivityDoc["category"]) || "Tarbiyah Gathering",
        scheduleDate: String(data.scheduleDate || ""),
        location: String(data.location || ""),
        speaker: String(data.speaker || ""),
        description: String(data.description || ""),
        published: Boolean(data.published),
        createdByUid: String(data.createdByUid || ""),
      };
    });
  } catch {
    return [];
  }
}

export async function createTablighiActivity(
  input: Omit<TablighiActivityDoc, "id" | "createdByUid">
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in required.");
  try {
    const ref = await addDoc(collection(db, "tablighi_activities"), {
      title: clampStr(input.title, 160),
      category: input.category,
      scheduleDate: clampStr(input.scheduleDate, 40),
      location: clampStr(input.location, 120),
      speaker: clampStr(input.speaker, 120),
      description: clampStr(input.description, 600),
      published: Boolean(input.published),
      createdByUid: user.uid,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "tablighi_activities");
  }
}

// ===== Contact Inquiries, Appointments & Complaints =====
export async function createContactInquiry(input: {
  inquiryType: ContactInquiryDoc["inquiryType"];
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  preferredDate: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in required to save inquiry directly to Firestore.");
  try {
    const ref = await addDoc(collection(db, "contact_inquiries"), {
      submittedByUid: user.uid,
      inquiryType: input.inquiryType,
      fullName: clampStr(input.fullName, 120),
      email: clampStr(input.email, 160),
      phone: clampStr(input.phone, 40),
      subject: clampStr(input.subject, 160),
      message: clampStr(input.message, 1200),
      preferredDate: clampStr(input.preferredDate, 40),
      status: "Open",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "contact_inquiries");
  }
}

export async function listContactInquiries(staffView = false): Promise<ContactInquiryDoc[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const q = staffView
      ? query(collection(db, "contact_inquiries"), limit(50))
      : query(collection(db, "contact_inquiries"), where("submittedByUid", "==", user.uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        submittedByUid: String(data.submittedByUid || ""),
        inquiryType: (data.inquiryType as ContactInquiryDoc["inquiryType"]) || "Inquiry",
        fullName: String(data.fullName || ""),
        email: String(data.email || ""),
        phone: String(data.phone || ""),
        subject: String(data.subject || ""),
        message: String(data.message || ""),
        preferredDate: String(data.preferredDate || ""),
        status: (data.status as ContactInquiryDoc["status"]) || "Open",
        createdAtLabel: formatTimestamp(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "contact_inquiries");
  }
}

export async function updateContactInquiryStatus(
  id: string,
  status: ContactInquiryDoc["status"]
): Promise<void> {
  try {
    await updateDoc(doc(db, "contact_inquiries", id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `contact_inquiries/${id}`);
  }
}

// ===== Notifications =====
export async function listMyNotifications(): Promise<NotificationDoc[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const snap = await getDocs(
      query(collection(db, "notifications"), where("recipientUid", "==", user.uid), limit(25))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        recipientUid: String(data.recipientUid || ""),
        title: String(data.title || ""),
        body: String(data.body || ""),
        category: (data.category as NotificationDoc["category"]) || "System",
        read: Boolean(data.read),
        createdAtLabel: formatTimestamp(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "notifications");
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, "notifications", id), { read: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`);
  }
}

export async function sendNotification(input: {
  recipientUid: string;
  title: string;
  body: string;
  category: NotificationDoc["category"];
}): Promise<void> {
  try {
    await addDoc(collection(db, "notifications"), {
      recipientUid: clampStr(input.recipientUid, 128),
      title: clampStr(input.title, 140),
      body: clampStr(input.body, 500),
      category: input.category,
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, "notifications");
  }
}

// ===== Users & Roles Directory (Staff/Admin) =====
export async function listUsersDirectory(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, "users"), limit(60)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        displayName: String(data.displayName || ""),
        email: String(data.email || ""),
        phone: String(data.phone || ""),
        role: (data.role as UserRole) || "student",
        status: (data.status as "active" | "suspended") || "active",
        studentIdCode: String(data.studentIdCode || ""),
        programTitle: String(data.programTitle || ""),
        classOrSemester: String(data.classOrSemester || ""),
        linkedStudentUid: String(data.linkedStudentUid || ""),
        photoUrl: String(data.photoUrl || ""),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "users");
  }
}

export async function updateUserAccountAdmin(
  uid: string,
  patch: {
    role?: UserRole;
    status?: "active" | "suspended";
    programTitle?: string;
    classOrSemester?: string;
    linkedStudentUid?: string;
  }
): Promise<void> {
  try {
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.role) updatePayload.role = patch.role;
    if (patch.status) updatePayload.status = patch.status;
    if (patch.programTitle !== undefined)
      updatePayload.programTitle = clampStr(patch.programTitle, 120);
    if (patch.classOrSemester !== undefined)
      updatePayload.classOrSemester = clampStr(patch.classOrSemester, 80);
    if (patch.linkedStudentUid !== undefined)
      updatePayload.linkedStudentUid = clampStr(patch.linkedStudentUid, 128);

    await updateDoc(doc(db, "users", uid), updatePayload);
    await recordAuditLog("UPDATE_USER_RBAC", "users", `Updated account ${uid}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

// ===== Explicit Admin-Triggered Initial Seed (One-time, bounded <= 10 docs) =====
export async function seedInitialCampusRecords(): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Admin sign-in required.");

  await saveSiteSettings(DEFAULT_SITE_SETTINGS);

  const existingLib = await listLibraryResources();
  if (existingLib.length === 0) {
    for (const item of LIBRARY_CATALOG.slice(0, 4)) {
      await createLibraryResource({
        title: item.title,
        author: item.author,
        collection: item.collection,
        format: item.format,
        referenceCode: item.referenceCode,
        summary: "Verified Ghani University digital repository catalog title.",
        resourceUrl: "",
      });
    }
  }

  const existingAnnouncements = await listAnnouncements(true);
  if (existingAnnouncements.length === 0) {
    await createAnnouncement({
      title: "Fall 2026 Admissions Open — Islamic & Modern Pathways",
      body: "Online applications are open for Dars-e-Nizami (Darja Ula–Samina), Hifz-ul-Quran, and BS Computer Science / AI / Software Engineering. Merit and need-based scholarships are available.",
      category: "Admission",
      eventDate: "2026-09-01",
      published: true,
    });
    await createAnnouncement({
      title: "Hifz-ul-Quran Entrance Assessments — Academic Block B",
      body: "Recitation and memorization readiness assessments begin Monday at 09:00 AM with senior certified Qaris.",
      category: "Academic",
      eventDate: "2026-08-24",
      published: true,
    });
  }

  const existingTablighi = await listTablighiActivities(true);
  if (existingTablighi.length === 0) {
    await createTablighiActivity({
      title: "Weekly Tarbiyah & Ethical Leadership Gathering",
      category: "Tarbiyah Gathering",
      scheduleDate: "Every Thursday · After Asr",
      location: "Ghani University Central Mosque",
      speaker: "Department of Character Development",
      description: "Reflections on prophetic character, academic discipline, and civic service.",
      published: true,
    });
  }

  const existingProgs = await listDynamicPrograms(true);
  if (existingProgs.length === 0) {
    for (const p of PROGRAMS.slice(0, 4)) {
      await createDynamicProgram({
        pathway: p.pathway,
        title: p.title,
        subtitle: p.subtitle,
        durationOrCredits: p.durationOrCredits,
        eligibility: p.eligibility,
        scheduleBlock: p.scheduleBlock,
        overview: p.overview,
        tuitionFee: p.pathway === "islamic" ? 15000 : 48000,
        highlights: p.highlights,
        active: true,
      });
    }
  }

  return "Campus CMS, library catalog, announcements, and Tablighi records initialized in Firestore.";
}
