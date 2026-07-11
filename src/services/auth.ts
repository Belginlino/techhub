import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail, 
  updateProfile, 
  signInWithCredential, 
  GoogleAuthProvider,
  User,
  sendEmailVerification
} from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from '../redux/slices/authSlice';

// Helper to write/update user details in Firestore
export const saveUserProfileInDb = async (user: User, additionalInfo?: { displayName?: string; photoURL?: string }): Promise<UserProfile> => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);
  
  let role: 'user' | 'admin' = 'user';
  
  // Set default admin credentials check
  if (user.email === 'belginlino485@gmail.com') {
    role = 'admin';
  } else if (userSnap.exists()) {
    role = userSnap.data().role || 'user';
  }

  const profileData: UserProfile = {
    uid: user.uid,
    email: user.email || '',
    displayName: additionalInfo?.displayName || user.displayName || 'Guest User',
    photoURL: additionalInfo?.photoURL || user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`,
    role: role,
    createdAt: userSnap.exists() ? userSnap.data().createdAt : new Date().toISOString(),
  };

  if (user.phoneNumber) {
    profileData.phoneNumber = user.phoneNumber;
  }

  await setDoc(userRef, profileData, { merge: true });
  return profileData;
};

// 1. Sign up with Email & Password
export const authSignUpWithEmail = async (email: string, password: string, displayName: string): Promise<UserProfile> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  
  // Update auth profile
  await updateProfile(userCredential.user, {
    displayName: displayName,
    photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${userCredential.user.uid}`
  });

  // Send verification email
  try {
    await sendEmailVerification(userCredential.user);
  } catch (err) {
    console.error("Verification email sending failed: ", err);
  }

  // Save in Firestore
  const profile = await saveUserProfileInDb(userCredential.user, { displayName });
  return profile;
};

// 2. Sign in with Email & Password
export const authSignInWithEmail = async (email: string, password: string): Promise<UserProfile> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const profile = await saveUserProfileInDb(userCredential.user);
  return profile;
};

// 3. Sign in with Google (Mock or standard OAuth)
export const authSignInWithGoogle = async (googleUserCredential?: any): Promise<UserProfile> => {
  // If a credential is passed (for third-party integrations or custom oauth)
  if (googleUserCredential) {
    const userCredential = await signInWithCredential(auth, googleUserCredential);
    const profile = await saveUserProfileInDb(userCredential.user);
    return profile;
  }
  
  // Fallback to Firebase's default redirect/popup auth flow
  const { signInWithPopup } = await import('firebase/auth');
  const { googleProvider } = await import('../firebase/config');
  const result = await signInWithPopup(auth, googleProvider);
  const profile = await saveUserProfileInDb(result.user);
  return profile;
};

// 4. Sign Out
export const authSignOut = async (): Promise<void> => {
  await signOut(auth);
};

// 5. Password Reset
export const authSendPasswordReset = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

// 6. Update Profile
export const authUpdateProfile = async (displayName: string, photoURL: string): Promise<UserProfile> => {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error("No user is currently authenticated");

  await updateProfile(currentUser, { displayName, photoURL });
  const profile = await saveUserProfileInDb(currentUser, { displayName, photoURL });
  return profile;
};
