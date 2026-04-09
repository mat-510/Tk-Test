
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail
} from "firebase/auth";
import { doc, setDoc, getDoc, collection, addDoc, query, where, getDocs, updateDoc, increment, deleteDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";
import { INITIAL_STATE } from "./constants";
import { generateReferralCode } from "./utils";
import { Review } from "./types";

const googleProvider = new GoogleAuthProvider();

// List of common disposable email domains to block fake users
const DISPOSABLE_DOMAINS = [
  'temp-mail.org', 'guerrillamail.com', '10minutemail.com', 'mailinator.com',
  'getnada.com', 'tempmail.net', 'dispostable.com', 'yopmail.com',
  'sharklasers.com', 'mail.tm', 'mail.gw', 'temp-mail.io'
];

export const isTempEmail = (email: string): boolean => {
  const domain = email.split('@')[1]?.toLowerCase();
  return DISPOSABLE_DOMAINS.includes(domain);
};

export const signUp = async (email: string, pass: string, name: string, phone: string, refCodeInput?: string) => {
  // 1. Block temp emails
  if (isTempEmail(email)) {
    throw new Error("Temporary email addresses are not allowed. Please use a permanent email.");
  }

  // 2. Validate phone number format (Basic 10 digit check)
  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new Error("Please enter a valid 10-digit Indian mobile number.");
  }

  const res = await createUserWithEmailAndPassword(auth, email, pass);
  const user = res.user;

  // 3. Send Verification Email
  await sendEmailVerification(user);

  let referredByUid = "";
  if (refCodeInput) {
    try {
      const q = query(collection(db, "users"), where("user.referralCode", "==", refCodeInput));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        referredByUid = querySnapshot.docs[0].id;
        try {
          await updateDoc(doc(db, "users", referredByUid), {
            "user.totalReferrals": increment(1)
          });
        } catch (innerErr) {
          console.warn("Skipping referral count increment due to rules.", innerErr);
        }
      }
    } catch (outerErr) {
      console.warn("Referral code search failed.", outerErr);
    }
  }

  // Calculate Trial Expiry (7 days from registration)
  const trialDate = new Date();
  trialDate.setDate(trialDate.getDate() + 7);

  const initialUserData = {
    ...INITIAL_STATE,
    user: {
      ...INITIAL_STATE.user,
      userId: name,
      email: email,
      phoneNumber: phone,
      referralCode: generateReferralCode(),
      referredBy: referredByUid ? referredByUid : null,
      referralBalance: 0,
      totalReferrals: 0,
      referralEarnings: 0,
      role: 'user', // Default role enforced by database rules
      // SECURITY: Server will stamp the official join time
      joinedAt: serverTimestamp(),
      trialExpiryDate: trialDate.toISOString().split('T')[0]
    }
  };

  await setDoc(doc(db, "users", user.uid), initialUserData);
  localStorage.removeItem('pending_referral_code');

  // Trigger Meta Pixel Complete Registration Event
  if (typeof window !== "undefined" && (window as any).fbq) {
    (window as any).fbq('track', 'CompleteRegistration');
  }

  return user;
};

export const login = async (email: string, pass: string) => {
  const res = await signInWithEmailAndPassword(auth, email, pass);
  return res.user;
};

export const googleLogin = async () => {
  // Ensure provider settings are robust
  googleProvider.setCustomParameters({ prompt: 'select_account' });

  const res = await signInWithPopup(auth, googleProvider);
  const user = res.user;

  const userDocRef = doc(db, "users", user.uid);
  const userDoc = await getDoc(userDocRef);

  if (!userDoc.exists()) {
    const trialDate = new Date();
    trialDate.setDate(trialDate.getDate() + 7);

    // Check for pending referral code
    const pendingRefCode = localStorage.getItem('pending_referral_code');
    let referredByUid = "";

    if (pendingRefCode) {
      try {
        const q = query(collection(db, "users"), where("user.referralCode", "==", pendingRefCode));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          referredByUid = querySnapshot.docs[0].id;
          try {
            await updateDoc(doc(db, "users", referredByUid), {
              "user.totalReferrals": increment(1)
            });
          } catch (innerErr) {
            console.warn("Skipping referral count increment due to rules.", innerErr);
          }
        }
      } catch (outerErr) {
        console.warn("Referral code search failed.", outerErr);
      }
      // Clear after use
      localStorage.removeItem('pending_referral_code');
    }

    const initialUserData = {
      ...INITIAL_STATE,
      user: {
        ...INITIAL_STATE.user,
        userId: user.displayName || "Trader",
        email: user.email || "",
        referralCode: generateReferralCode(),
        referredBy: referredByUid ? referredByUid : null,
        referralBalance: 0,
        totalReferrals: 0,
        referralEarnings: 0,
        role: 'user', // Default role
        joinedAt: serverTimestamp(),
        trialExpiryDate: trialDate.toISOString().split('T')[0]
      }
    };
    await setDoc(userDocRef, initialUserData);

    // Trigger Meta Pixel Complete Registration Event for Google Signup
    if (typeof window !== "undefined" && (window as any).fbq) {
      (window as any).fbq('track', 'CompleteRegistration');
    }

  } else {
    // If user already exists, just clear any pending ref code
    localStorage.removeItem('pending_referral_code');
  }
  return user;
};

export const logout = () => signOut(auth);

export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email);
};

export const saveContactMessage = async (name: string, email: string, message: string) => {
  return await addDoc(collection(db, "contacts"), {
    name,
    email,
    message,
    timestamp: new Date().toISOString(),
    status: 'new'
  });
};

export const submitReview = async (review: Omit<Review, 'id' | 'status'>) => {
  return await addDoc(collection(db, "reviews"), {
    ...review,
    status: 'pending'
  });
};

export const getApprovedReviews = async () => {
  const q = query(collection(db, "reviews"), where("status", "==", "approved"));
  const snap = await getDocs(q);
  const list: Review[] = [];
  snap.forEach(d => list.push({ id: d.id, ...d.data() } as Review));
  return list;
};

export const getAllReviews = async () => {
  const snap = await getDocs(collection(db, "reviews"));
  const list: Review[] = [];
  snap.forEach(d => list.push({ id: d.id, ...d.data() } as Review));
  return list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
};

export const approveReview = async (id: string) => {
  return await updateDoc(doc(db, "reviews", id), { status: 'approved' });
};

export const deleteReview = async (id: string) => {
  return await deleteDoc(doc(db, "reviews", id));
};
