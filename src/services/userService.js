import {
  doc,
  updateDoc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../firebase';

// Update user profile
export const updateUserProfile = async (uid, data) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Upload photo to Firebase Storage
export const uploadPhoto = async (uid, uri, index) => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    const filename = `users/${uid}/photos/photo_${index}_${Date.now()}.jpg`;
    const storageRef = ref(storage, filename);
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    return { success: true, url: downloadURL };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Upload video to Firebase Storage
export const uploadVideo = async (uid, uri) => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    const filename = `users/${uid}/videos/video_${Date.now()}.mp4`;
    const storageRef = ref(storage, filename);
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    return { success: true, url: downloadURL };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get potential matches based on country preferences
export const getDiscoverProfiles = async (currentUser, lastDoc = null) => {
  try {
    const constraints = [
      where('profileComplete', '==', true),
      where('uid', '!=', currentUser.uid),
    ];

    // Filter by preferred gender if set
    if (currentUser.preferredGender && currentUser.preferredGender !== 'all') {
      constraints.push(where('gender', '==', currentUser.preferredGender));
    }

    // Filter by preferred countries if set
    if (currentUser.preferredCountries && currentUser.preferredCountries.length > 0) {
      constraints.push(where('country', 'in', currentUser.preferredCountries));
    }

    let q = query(
      collection(db, 'users'),
      ...constraints,
      orderBy('lastSeen', 'desc'),
      limit(20)
    );

    const snapshot = await getDocs(q);
    const profiles = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      // Filter out blocked users and already liked/matched users
      if (
        !currentUser.blockedUsers?.includes(data.uid) &&
        !currentUser.likes?.includes(data.uid) &&
        !currentUser.matches?.includes(data.uid)
      ) {
        // Filter by age preference
        if (
          data.age >= (currentUser.preferredAgeMin || 18) &&
          data.age <= (currentUser.preferredAgeMax || 99)
        ) {
          profiles.push(data);
        }
      }
    });

    return { success: true, profiles };
  } catch (error) {
    return { success: false, error: error.message, profiles: [] };
  }
};

// Like a user
export const likeUser = async (currentUid, targetUid) => {
  try {
    const currentUserRef = doc(db, 'users', currentUid);
    const targetUserRef = doc(db, 'users', targetUid);

    // Add to current user's likes
    await updateDoc(currentUserRef, {
      likes: arrayUnion(targetUid),
    });

    // Check if target user already liked current user (mutual match!)
    const targetDoc = await getDoc(targetUserRef);
    const targetData = targetDoc.data();

    if (targetData.likes?.includes(currentUid)) {
      // It's a match!
      await updateDoc(currentUserRef, {
        matches: arrayUnion(targetUid),
      });
      await updateDoc(targetUserRef, {
        matches: arrayUnion(currentUid),
      });

      return { success: true, isMatch: true };
    }

    return { success: true, isMatch: false };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Unlike / pass on a user
export const passUser = async (currentUid, targetUid) => {
  try {
    const currentUserRef = doc(db, 'users', currentUid);
    await updateDoc(currentUserRef, {
      passed: arrayUnion(targetUid),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Block a user
export const blockUser = async (currentUid, targetUid) => {
  try {
    const currentUserRef = doc(db, 'users', currentUid);
    await updateDoc(currentUserRef, {
      blockedUsers: arrayUnion(targetUid),
      matches: arrayRemove(targetUid),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get user matches with full profiles
export const getUserMatches = async (matchIds) => {
  try {
    if (!matchIds || matchIds.length === 0) return { success: true, matches: [] };

    const matches = [];
    for (const id of matchIds) {
      const userDoc = await getDoc(doc(db, 'users', id));
      if (userDoc.exists()) {
        matches.push(userDoc.data());
      }
    }

    return { success: true, matches };
  } catch (error) {
    return { success: false, error: error.message, matches: [] };
  }
};

// Update online status
export const updateOnlineStatus = async (uid, isOnline) => {
  try {
    await updateDoc(doc(db, 'users', uid), {
      isOnline,
      lastSeen: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Report a user
export const reportUser = async (reporterUid, reportedUid, reason) => {
  try {
    const reportRef = doc(collection(db, 'reports'));
    await updateDoc(reportRef, {
      reporter: reporterUid,
      reported: reportedUid,
      reason,
      createdAt: serverTimestamp(),
      status: 'pending',
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
