import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../firebase';

// Register a new user
export const registerUser = async (email, password, displayName) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update display name
    await updateProfile(user, { displayName });

    // Create user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: user.email,
      displayName,
      photoURL: null,
      photos: [],
      videos: [],
      bio: '',
      age: null,
      gender: null,
      country: null,
      preferredCountries: [],
      preferredGender: null,
      preferredAgeMin: 18,
      preferredAgeMax: 50,
      interests: [],
      languages: [],
      profession: '',
      city: '',
      isOnline: true,
      lastSeen: serverTimestamp(),
      createdAt: serverTimestamp(),
      profileComplete: false,
      verified: false,
      premium: false,
      likes: [],
      matches: [],
      blockedUsers: [],
    });

    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Login user
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: userCredential.user };
  } catch (error) {
    let message = 'Erreur de connexion';
    if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
      message = 'Email ou mot de passe incorrect';
    } else if (error.code === 'auth/user-not-found') {
      message = 'Aucun compte trouvé avec cet email';
    } else if (error.code === 'auth/too-many-requests') {
      message = 'Trop de tentatives. Réessayez plus tard';
    }
    return { success: false, error: message };
  }
};

// Logout user
export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Reset password
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get current user profile from Firestore
export const getUserProfile = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return { success: true, data: userDoc.data() };
    }
    return { success: false, error: 'Profil non trouvé' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Auth state listener
export const subscribeToAuthChanges = (callback) => {
  return onAuthStateChanged(auth, callback);
};
