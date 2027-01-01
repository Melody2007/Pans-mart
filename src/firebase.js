import { initializeApp, getApps } from "firebase/app";
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes,
} from "firebase/storage";

const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    (projectId ? `${projectId}.firebasestorage.app` : undefined),
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId
);

let app = null;
let auth = null;
let db = null;
let storage = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  googleProvider = new GoogleAuthProvider();
}

export async function firebaseSignUp({ email, password, fullName }) {
  if (!auth) {
    throw new Error("Firebase is not configured in .env");
  }
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  if (fullName) {
    await updateFirebaseProfile(credential.user, { displayName: fullName });
  }
  await sendEmailVerification(credential.user);
  const createdUser = credential.user;
  await signOut(auth);
  return createdUser;
}

export async function firebaseSignIn({ email, password }) {
  if (!auth) {
    throw new Error("Firebase is not configured in .env");
  }
  const credential = await signInWithEmailAndPassword(auth, email, password);
  if (!credential.user.emailVerified) {
    await signOut(auth);
    const err = new Error("Verify your email before logging in.");
    err.code = "auth/email-not-verified";
    throw err;
  }
  return credential.user;
}

export async function firebaseResendVerification(email, password) {
  if (!auth) {
    throw new Error("Firebase is not configured in .env");
  }
  if (auth.currentUser && !auth.currentUser.emailVerified) {
    await sendEmailVerification(auth.currentUser);
    return;
  }
  if (!email || !password) {
    throw new Error("Enter your email and password to resend the verification email.");
  }
  const credential = await signInWithEmailAndPassword(auth, email, password);
  if (!credential.user.emailVerified) {
    await sendEmailVerification(credential.user);
    await signOut(auth);
  }
}

export async function firebaseChangePassword(currentPassword, newPassword) {
  if (!auth || !auth.currentUser) {
    throw new Error("You must be signed in to change your password.");
  }
  const user = auth.currentUser;
  if (!user.email) {
    throw new Error("No email is associated with this account.");
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function firebaseResetPassword(email) {
  if (!auth) {
    throw new Error("Firebase is not configured in .env");
  }
  await sendPasswordResetEmail(auth, email);
}

export async function firebaseSignInWithGoogle() {
  if (!auth || !googleProvider) {
    throw new Error("Firebase is not configured in .env");
  }
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function firebaseSignOut() {
  if (!auth) return;
  await signOut(auth);
}

export async function signUp(emailOrOpts, password, fullName) {
  if (typeof emailOrOpts === "object" && emailOrOpts !== null) {
    return firebaseSignUp(emailOrOpts);
  }
  return firebaseSignUp({ email: emailOrOpts, password, fullName });
}

export async function logIn(emailOrOpts, password) {
  if (typeof emailOrOpts === "object" && emailOrOpts !== null) {
    return firebaseSignIn(emailOrOpts);
  }
  return firebaseSignIn({ email: emailOrOpts, password });
}

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png"]);
const MAX_LISTING_IMAGES = 6;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function isAllowedListingImage(file) {
  if (!file) return false;
  if (ALLOWED_IMAGE_TYPES.has((file.type || "").toLowerCase())) return true;
  return /\.(jpe?g|png)$/i.test(file.name || "");
}

export async function uploadListingImages(uid, listingId, files = []) {
  if (!storage) {
    throw new Error("Firebase Storage is not configured.");
  }
  if (!uid || !listingId) {
    throw new Error("Missing seller or listing identifier for image upload.");
  }

  const validFiles = Array.from(files || []).slice(0, MAX_LISTING_IMAGES);
  const urls = [];

  for (let i = 0; i < validFiles.length; i += 1) {
    const file = validFiles[i];
    if (!isAllowedListingImage(file)) {
      throw new Error(`"${file.name}" is not a JPG or PNG image.`);
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(`"${file.name}" exceeds the 5 MB size limit.`);
    }

    const safeName = (file.name || `photo-${i + 1}.jpg`).replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );
    const storagePath = `listings/${uid}/${listingId}/${i}-${Date.now()}-${safeName}`;
    const storageRef = ref(storage, storagePath);
    await uploadBytes(storageRef, file, {
      contentType: file.type || "image/jpeg",
    });
    const downloadUrl = await getDownloadURL(storageRef);
    urls.push(downloadUrl);
  }

  return urls;
}

export async function createFirestoreListing(listingData, imageFiles = []) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }
  const uid = auth?.currentUser?.uid || listingData.uid || listingData.seller_id || "";
  if (!uid) {
    throw new Error("You must be signed in to publish a listing.");
  }

  const listingRef = doc(collection(db, "listings"));
  const listingId = listingRef.id;

  let imageUrls = Array.isArray(listingData.images) ? [...listingData.images] : [];
  if (Array.isArray(imageFiles) && imageFiles.length > 0) {
    const uploadedUrls = await uploadListingImages(uid, listingId, imageFiles);
    imageUrls = uploadedUrls;
  }

  const payload = {
    ...listingData,
    uid,
    seller_id: listingData.seller_id || uid,
    images: imageUrls,
    photos: imageUrls,
    image_url: imageUrls[0] || listingData.image_url || "",
    created_date: listingData.created_date || new Date().toISOString(),
    createdAt: serverTimestamp(),
  };

  await setDoc(listingRef, payload);
  return { id: listingId, ...payload };
}

export async function fetchFirestoreListingById(listingId) {
  if (!db || !listingId) return null;
  try {
    const snap = await getDoc(doc(db, "listings", listingId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  } catch {
    return null;
  }
}

export async function fetchFirestoreListings(maxItems = 50) {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "listings"),
      orderBy("createdAt", "desc"),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch {
    const snap = await getDocs(collection(db, "listings"));
    return snap.docs
      .map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }))
      .sort((a, b) =>
        String(b.created_date || "").localeCompare(String(a.created_date || ""))
      )
      .slice(0, maxItems);
  }
}

export async function fetchActiveFirestoreListings(maxItems = 200) {
  if (!db) return [];
  try {
    const q = query(
      collection(db, "listings"),
      where("status", "==", "active"),
      orderBy("createdAt", "desc"),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch {
    const q = query(
      collection(db, "listings"),
      where("status", "==", "active")
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }))
      .sort((a, b) =>
        String(b.created_date || "").localeCompare(String(a.created_date || ""))
      )
      .slice(0, maxItems);
  }
}

export async function fetchUserFirestoreListings(uid, maxItems = 100) {
  if (!db || !uid) return [];
  try {
    const q = query(
      collection(db, "listings"),
      where("uid", "==", uid),
      orderBy("createdAt", "desc"),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch {
    const q = query(collection(db, "listings"), where("uid", "==", uid));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }))
      .sort((a, b) =>
        String(b.created_date || "").localeCompare(String(a.created_date || ""))
      )
      .slice(0, maxItems);
  }
}

export async function updateFirestoreListing(listingId, updates) {
  if (!db || !listingId) {
    throw new Error("Firestore is not configured.");
  }
  await updateDoc(doc(db, "listings", listingId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteFirestoreListing(listingId) {
  if (!db || !listingId) {
    throw new Error("Firestore is not configured.");
  }
  await deleteDoc(doc(db, "listings", listingId));
}

export async function fetchFirestoreUserById(userId) {
  if (!db || !userId) return null;
  try {
    const snap = await getDoc(doc(db, "users", userId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  } catch {
    return null;
  }
}

export async function saveFirestoreUserProfile(uid, data) {
  if (!db || !uid) return null;
  const payload = {
    ...data,
    uid,
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, "users", uid), payload, { merge: true });
  return { id: uid, ...payload };
}

export const resetPassword = firebaseResetPassword;
export const logOut = firebaseSignOut;
export const resendVerificationEmail = firebaseResendVerification;
export const changePassword = firebaseChangePassword;

export { app, auth, db, storage, googleProvider };
