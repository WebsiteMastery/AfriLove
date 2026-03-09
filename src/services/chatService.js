import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  limit,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../firebase';

// Generate a consistent chat room ID from two user IDs
const getChatRoomId = (uid1, uid2) => {
  return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
};

// Create or get chat room
export const getOrCreateChatRoom = async (uid1, uid2) => {
  try {
    const chatRoomId = getChatRoomId(uid1, uid2);
    const chatRoomRef = doc(db, 'chatRooms', chatRoomId);
    const chatRoomDoc = await getDoc(chatRoomRef);

    if (!chatRoomDoc.exists()) {
      await setDoc(chatRoomRef, {
        id: chatRoomId,
        participants: [uid1, uid2],
        lastMessage: null,
        lastMessageTime: serverTimestamp(),
        createdAt: serverTimestamp(),
        unreadCount: { [uid1]: 0, [uid2]: 0 },
      });
    }

    return { success: true, chatRoomId };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Send a text message
export const sendMessage = async (chatRoomId, senderUid, text, type = 'text') => {
  try {
    const messagesRef = collection(db, 'chatRooms', chatRoomId, 'messages');
    const message = {
      senderUid,
      text,
      type,
      createdAt: serverTimestamp(),
      read: false,
    };

    await addDoc(messagesRef, message);

    // Update chat room's last message
    const chatRoomRef = doc(db, 'chatRooms', chatRoomId);
    await updateDoc(chatRoomRef, {
      lastMessage: text,
      lastMessageTime: serverTimestamp(),
      lastMessageSender: senderUid,
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Send an image message
export const sendImageMessage = async (chatRoomId, senderUid, imageUri) => {
  try {
    const response = await fetch(imageUri);
    const blob = await response.blob();
    const filename = `chats/${chatRoomId}/images/img_${Date.now()}.jpg`;
    const storageRef = ref(storage, filename);
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);

    await sendMessage(chatRoomId, senderUid, downloadURL, 'image');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Send a voice message
export const sendVoiceMessage = async (chatRoomId, senderUid, audioUri) => {
  try {
    const response = await fetch(audioUri);
    const blob = await response.blob();
    const filename = `chats/${chatRoomId}/audio/voice_${Date.now()}.m4a`;
    const storageRef = ref(storage, filename);
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);

    await sendMessage(chatRoomId, senderUid, downloadURL, 'voice');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Subscribe to messages in a chat room (real-time)
export const subscribeToMessages = (chatRoomId, callback) => {
  const messagesRef = collection(db, 'chatRooms', chatRoomId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));

  return onSnapshot(q, (snapshot) => {
    const messages = [];
    snapshot.forEach((docSnap) => {
      messages.push({ id: docSnap.id, ...docSnap.data() });
    });
    callback(messages);
  });
};

// Get user's chat rooms
export const getUserChatRooms = async (uid) => {
  try {
    const q = query(
      collection(db, 'chatRooms'),
      where('participants', 'array-contains', uid),
      orderBy('lastMessageTime', 'desc')
    );

    const snapshot = await getDocs(q);
    const chatRooms = [];
    snapshot.forEach((docSnap) => {
      chatRooms.push({ id: docSnap.id, ...docSnap.data() });
    });

    return { success: true, chatRooms };
  } catch (error) {
    return { success: false, error: error.message, chatRooms: [] };
  }
};

// Subscribe to chat rooms (real-time)
export const subscribeToChatRooms = (uid, callback) => {
  const q = query(
    collection(db, 'chatRooms'),
    where('participants', 'array-contains', uid),
    orderBy('lastMessageTime', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const chatRooms = [];
    snapshot.forEach((docSnap) => {
      chatRooms.push({ id: docSnap.id, ...docSnap.data() });
    });
    callback(chatRooms);
  });
};

// Mark messages as read
export const markMessagesAsRead = async (chatRoomId, uid) => {
  try {
    const messagesRef = collection(db, 'chatRooms', chatRoomId, 'messages');
    const q = query(
      messagesRef,
      where('senderUid', '!=', uid),
      where('read', '==', false)
    );

    const snapshot = await getDocs(q);
    const updatePromises = snapshot.docs.map((docSnap) =>
      updateDoc(docSnap.ref, { read: true })
    );
    await Promise.all(updatePromises);

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export { getChatRoomId };
