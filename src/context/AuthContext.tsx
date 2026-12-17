import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "../lib/firebase";

export type UserRole =
  | "super_admin"
  | "admin"
  | "admission_officer"
  | "department_head"
  | "faculty"
  | "teacher"
  | "student"
  | "parent"
  | "content_manager"
  | "librarian"
  | "exam_officer"
  | "finance_officer"
  | "applicant";

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: "active" | "suspended";
  studentIdCode: string;
  programTitle: string;
  classOrSemester: string;
  linkedStudentUid: string;
  photoUrl: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateOwnProfile: (patch: { displayName?: string; phone?: string }) => Promise<void>;
  isAdmin: boolean;
  isStaff: boolean;
  isFaculty: boolean;
  isStudent: boolean;
  isParent: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const BOOTSTRAPPED_ADMIN_EMAIL = "zakaria.ashraf.005@gmail.com";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserProfile = async (user: User) => {
    const userRef = doc(db, "users", user.uid);
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        setProfile({
          uid: String(data.uid || user.uid),
          displayName: String(data.displayName || user.displayName || "University Member"),
          email: String(data.email || user.email || ""),
          phone: String(data.phone || ""),
          role: (data.role as UserRole) || "student",
          status: (data.status as "active" | "suspended") || "active",
          studentIdCode: String(data.studentIdCode || ""),
          programTitle: String(data.programTitle || ""),
          classOrSemester: String(data.classOrSemester || ""),
          linkedStudentUid: String(data.linkedStudentUid || ""),
          photoUrl: String(data.photoUrl || user.photoURL || ""),
        });
        return;
      }

      const initialRole: UserRole =
        user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified
          ? "super_admin"
          : "student";

      const shortId = user.uid.slice(0, 6).toUpperCase();
      const newProfilePayload = {
        uid: user.uid,
        displayName: (user.displayName || user.email?.split("@")[0] || "Ghani Scholar").slice(0, 120),
        email: (user.email || "member@ghaniuniversity.edu").slice(0, 160),
        phone: "",
        role: initialRole,
        status: "active" as const,
        studentIdCode: initialRole === "student" ? `GU-2026-${shortId}` : `GU-STF-${shortId}`,
        programTitle: initialRole === "student" ? "Dual-Track Enrollment" : "University Administration",
        classOrSemester: initialRole === "student" ? "Fall 2026" : "Main Campus",
        linkedStudentUid: "",
        photoUrl: (user.photoURL || "").slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(userRef, newProfilePayload);
      setProfile({
        uid: newProfilePayload.uid,
        displayName: newProfilePayload.displayName,
        email: newProfilePayload.email,
        phone: newProfilePayload.phone,
        role: newProfilePayload.role,
        status: newProfilePayload.status,
        studentIdCode: newProfilePayload.studentIdCode,
        programTitle: newProfilePayload.programTitle,
        classOrSemester: newProfilePayload.classOrSemester,
        linkedStudentUid: newProfilePayload.linkedStudentUid,
        photoUrl: newProfilePayload.photoUrl,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      if (user) {
        try {
          await syncUserProfile(user);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : "Failed to load user profile.");
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "auth/unauthorized-domain") {
        const host = typeof window !== "undefined" ? window.location.hostname : "this domain";
        setAuthError(
          `Google Sign-In is blocked on "${host}" until you add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (code === "auth/popup-blocked") {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch {
          setAuthError("Sign-in popup was blocked by your browser. Please allow popups and try again.");
        }
      } else if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setAuthError("Sign-in popup was closed before completing. Please click the button to try again.");
      } else {
        setAuthError(err instanceof Error ? err.message : "Unable to sign in with Google.");
      }
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async () => {
    setAuthError(null);
    await signOut(auth);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (firebaseUser) {
      await syncUserProfile(firebaseUser);
    }
  };

  const updateOwnProfile = async (patch: { displayName?: string; phone?: string }) => {
    if (!firebaseUser) return;
    const userRef = doc(db, "users", firebaseUser.uid);
    try {
      const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (typeof patch.displayName === "string" && patch.displayName.trim()) {
        payload.displayName = patch.displayName.trim().slice(0, 120);
      }
      if (typeof patch.phone === "string") {
        payload.phone = patch.phone.trim().slice(0, 40);
      }
      await updateDoc(userRef, payload);
      await syncUserProfile(firebaseUser);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const role = profile?.role;
  const isAdmin =
    role === "super_admin" ||
    role === "admin" ||
    (Boolean(firebaseUser?.emailVerified) &&
      firebaseUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL);

  const isFaculty =
    isAdmin ||
    role === "faculty" ||
    role === "teacher" ||
    role === "department_head" ||
    role === "exam_officer";

  const isStaff =
    isFaculty ||
    role === "admission_officer" ||
    role === "content_manager" ||
    role === "librarian" ||
    role === "finance_officer";

  const isStudent = role === "student" || role === "applicant";
  const isParent = role === "parent";

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        signingIn,
        authError,
        signInWithGoogle,
        logout,
        refreshProfile,
        updateOwnProfile,
        isAdmin,
        isStaff,
        isFaculty,
        isStudent,
        isParent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
