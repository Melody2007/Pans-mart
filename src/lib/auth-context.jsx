import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { onAuthStateChanged } from "firebase/auth";
import { pansMart } from "@/api/pansMartClient";
import {
  auth,
  firebaseChangePassword,
  firebaseResendVerification,
  firebaseResetPassword,
  firebaseSignIn,
  firebaseSignInWithGoogle,
  firebaseSignOut,
  firebaseSignUp,
  isFirebaseConfigured,
  saveFirestoreUserProfile,
} from "@/firebase";

const AuthContext = createContext(null);
const FB_PROFILES_KEY = "pansmart_firebase_profiles_v1";

function loadFirebaseProfiles() {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(FB_PROFILES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveFirebaseProfile(uid, updates) {
  if (typeof window === "undefined" || !uid) return {};
  const all = loadFirebaseProfiles();
  const merged = { ...(all[uid] || {}), ...updates };
  all[uid] = merged;
  try {
    localStorage.setItem(FB_PROFILES_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
  return merged;
}

function mapFirebaseUser(fbUser) {
  if (!fbUser) return null;
  const profiles = loadFirebaseProfiles();
  const extra = profiles[fbUser.uid] || {};
  return {
    id: fbUser.uid,
    email: fbUser.email || "",
    full_name:
      extra.full_name ||
      fbUser.displayName ||
      (fbUser.email ? fbUser.email.split("@")[0] : "Student Member"),
    role: extra.role || "user",
    is_verified: Boolean(fbUser.emailVerified),
    faculty_department: extra.faculty_department || "Faculty of Pharmacy",
    academic_level: extra.academic_level || "",
    whatsapp: extra.whatsapp || "",
    bio: extra.bio || "",
    avatar_url: extra.avatar_url || fbUser.photoURL || "",
    is_seller: Boolean(extra.is_seller),
    seller_status: extra.seller_status || "unverified",
    business_name: extra.business_name || "",
    seller_type: extra.seller_type || "",
    main_category: extra.main_category || "",
    store_logo: extra.store_logo || "",
    pickup_location: extra.pickup_location || "",
    bank_name: extra.bank_name || "",
    account_number: extra.account_number || "",
    account_name: extra.account_name || "",
    welcome_email_sent: true,
    ...extra,
  };
}

export function getFriendlyFirebaseError(error, fallback) {
  const code = error?.code || "";
  if (code === "auth/email-not-verified") {
    return "Verify your email before logging in.";
  }
  if (code === "auth/email-already-in-use") {
    return "An account with this email already exists.";
  }
  if (
    code === "auth/invalid-credential" ||
    code === "auth/wrong-password" ||
    code === "auth/user-not-found"
  ) {
    return "Invalid email or password.";
  }
  if (code === "auth/weak-password") {
    return "Password must be at least 8 characters.";
  }
  if (code === "auth/invalid-email") {
    return "Please enter a valid email address.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (code === "auth/requires-recent-login") {
    return "For security, please log out and log back in before changing your password.";
  }
  if (code === "auth/network-request-failed") {
    return "Network error. Please check your internet connection and try again.";
  }
  if (code === "auth/popup-closed-by-user") {
    return "Google sign-in was cancelled.";
  }
  if (code === "auth/user-disabled") {
    return "This account has been disabled.";
  }
  return error?.message || fallback;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState(
    () => {
      if (typeof window === "undefined") return "";
      return sessionStorage.getItem("pansmart_pending_email") || "";
    }
  );

  const savePendingEmail = useCallback((email) => {
    setPendingVerificationEmail(email || "");
    if (typeof window !== "undefined") {
      if (email) {
        sessionStorage.setItem("pansmart_pending_email", email);
      } else {
        sessionStorage.removeItem("pansmart_pending_email");
      }
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (isFirebaseConfigured && auth) {
      const current = auth.currentUser ? mapFirebaseUser(auth.currentUser) : null;
      setUser(current);
      setIsLoading(false);
      return current;
    }

    try {
      const current = await pansMart.auth.me();
      setUser(current || null);
      if (current?.is_verified) {
        savePendingEmail("");
      }
      return current || null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [savePendingEmail]);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
        setUser(mapFirebaseUser(fbUser));
        setIsLoading(false);
      });
      return () => unsubscribe();
    }

    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    if (isFirebaseConfigured) {
      const fbUser = await firebaseSignIn({ email, password });
      const mapped = mapFirebaseUser(fbUser);
      setUser(mapped);
      return mapped;
    }

    const response = await pansMart.auth.loginViaEmailPassword(email, password);
    const loggedInUser = response?.user || (await pansMart.auth.me());
    setUser(loggedInUser || null);
    return loggedInUser;
  };

  const loginAsDemo = async (roleOrEmail = "seller") => {
    const demoUser = await pansMart.auth.loginAsDemo(roleOrEmail);
    setUser(demoUser || null);
    return demoUser;
  };

  const register = async ({
    email,
    password,
    full_name,
    faculty_department,
    academic_level,
  }) => {
    if (isFirebaseConfigured) {
      const fbUser = await firebaseSignUp({
        email,
        password,
        fullName: full_name,
      });
      saveFirebaseProfile(fbUser.uid, {
        full_name,
        faculty_department: faculty_department || "Faculty of Pharmacy",
        academic_level: academic_level || "",
      });
      await saveFirestoreUserProfile(fbUser.uid, {
        full_name,
        name: full_name,
        email,
        faculty_department: faculty_department || "Faculty of Pharmacy",
        academic_level: academic_level || "",
      }).catch(() => null);
      setUser(null);
      savePendingEmail(email);
      return { user: mapFirebaseUser(fbUser), firebaseVerificationPending: true };
    }

    const result = await pansMart.auth.register({ email, password, full_name });
    savePendingEmail(email);
    return result;
  };

  const verifyOtp = async ({ email, otpCode }) => {
    return await pansMart.auth.verifyOtp({ email, otpCode });
  };

  const resendOtp = async (email) => {
    return await pansMart.auth.resendOtp(email);
  };

  const resendVerification = async (email, password) => {
    if (isFirebaseConfigured) {
      await firebaseResendVerification(email, password);
      return { ok: true };
    }
    return await pansMart.auth.resendOtp(email);
  };

  const resetPassword = async (email) => {
    if (isFirebaseConfigured) {
      await firebaseResetPassword(email);
      return { ok: true };
    }
    return await pansMart.auth.resetPasswordRequest(email);
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (isFirebaseConfigured) {
      await firebaseChangePassword(currentPassword, newPassword);
      return { ok: true };
    }
    throw new Error("Password change requires Firebase authentication.");
  };

  const loginWithGoogle = async (redirectPath = "/") => {
    if (isFirebaseConfigured) {
      const fbUser = await firebaseSignInWithGoogle();
      const mapped = mapFirebaseUser(fbUser);
      await saveFirestoreUserProfile(fbUser.uid, {
        full_name: mapped.full_name,
        name: mapped.full_name,
        email: mapped.email,
        avatar_url: mapped.avatar_url,
      }).catch(() => null);
      setUser(mapped);
      return mapped;
    }

    const targetUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${redirectPath}`
        : redirectPath;
    pansMart.auth.loginWithProvider("google", targetUrl);
    return null;
  };

  const updateProfile = async (data) => {
    if (isFirebaseConfigured && auth?.currentUser) {
      saveFirebaseProfile(auth.currentUser.uid, data);
      await saveFirestoreUserProfile(auth.currentUser.uid, {
        ...data,
        ...(data.full_name ? { name: data.full_name } : {}),
      }).catch(() => null);
      const updated = mapFirebaseUser(auth.currentUser);
      setUser(updated);
      return updated;
    }

    const updated = await pansMart.auth.updateMe(data);
    setUser(updated);
    return updated;
  };

  const logout = async (redirectUrl = "/login") => {
    savePendingEmail("");
    setUser(null);
    if (isFirebaseConfigured) {
      await firebaseSignOut();
      return;
    }
    pansMart.auth.logout(redirectUrl);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        isFirebaseConfigured,
        pendingVerificationEmail,
        savePendingEmail,
        refreshUser,
        login,
        loginAsDemo,
        register,
        verifyOtp,
        resendOtp,
        resendVerification,
        resetPassword,
        changePassword,
        loginWithGoogle,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
