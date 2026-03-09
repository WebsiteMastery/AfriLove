import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import ChatBubble from '../../components/ChatBubble';
import { useAuth } from '../../context/AuthContext';
import {
  getOrCreateChatRoom,
  sendMessage,
  sendImageMessage,
  subscribeToMessages,
  markMessagesAsRead,
  getChatRoomId,
} from '../../services/chatService';
import { getCountryById } from '../../constants/countries';

const ChatScreen = ({ route, navigation }) => {
  const { otherUser, chatRoomId: existingChatRoomId } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [chatRoomId, setChatRoomId] = useState(existingChatRoomId || null);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef(null);

  const country = getCountryById(otherUser.country);
  const mainPhoto = otherUser.photos?.[0] || otherUser.photoURL;

  useEffect(() => {
    initChat();
  }, []);

  useEffect(() => {
    if (!chatRoomId) return;

    const unsubscribe = subscribeToMessages(chatRoomId, (msgs) => {
      setMessages(msgs);
      // Mark messages as read
      markMessagesAsRead(chatRoomId, user.uid);
    });

    return () => unsubscribe();
  }, [chatRoomId]);

  const initChat = async () => {
    if (existingChatRoomId) {
      setChatRoomId(existingChatRoomId);
    } else {
      const result = await getOrCreateChatRoom(user.uid, otherUser.uid);
      if (result.success) {
        setChatRoomId(result.chatRoomId);
      }
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || !chatRoomId || sending) return;
    const text = inputText.trim();
    setInputText('');
    setSending(true);

    await sendMessage(chatRoomId, user.uid, text);
    setSending(false);
  };

  const handleSendImage = async () => {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permResult.granted) {
      Alert.alert('Permission requise', 'Acces a la galerie requis');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0] && chatRoomId) {
      setSending(true);
      await sendImageMessage(chatRoomId, user.uid, result.assets[0].uri);
      setSending(false);
    }
  };

  const renderMessage = ({ item, index }) => {
    const isOwnMessage = item.senderUid === user.uid;
    const showTimestamp =
      index === messages.length - 1 ||
      messages[index + 1]?.senderUid !== item.senderUid;

    return (
      <ChatBubble
        message={item}
        isOwnMessage={isOwnMessage}
        showTimestamp={showTimestamp}
      />
    );
  };

  const renderDateSeparator = () => null; // Could add date headers between message groups

  return (
    <LinearGradient colors={Colors.gradientDark} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerProfile}
          onPress={() => navigation.navigate('UserDetail', { profile: otherUser })}
          activeOpacity={0.7}
        >
          {mainPhoto ? (
            <Image source={{ uri: mainPhoto }} style={styles.headerAvatar} />
          ) : (
            <View style={styles.headerAvatarPlaceholder}>
              <Ionicons name="person" size={18} color={Colors.textMuted} />
            </View>
          )}
          <View style={styles.headerInfo}>
            <View style={styles.headerNameRow}>
              <Text style={styles.headerName}>{otherUser.displayName}</Text>
              {country && <Text style={styles.headerFlag}>{country.flag}</Text>}
            </View>
            <Text style={styles.headerStatus}>
              {otherUser.isOnline ? 'En ligne' : 'Hors ligne'}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.moreButton}>
          <Ionicons name="ellipsis-vertical" size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <View style={styles.emptyChatIcon}>
              <Ionicons name="chatbubble-outline" size={40} color={Colors.textMuted} />
            </View>
            <Text style={styles.emptyChatText}>
              Commencez la conversation avec {otherUser.displayName} !
            </Text>
            <Text style={styles.emptyChatHint}>
              Dites bonjour et parlez de vos centres d'interet communs
            </Text>
          </View>
        }
      />

      {/* Input bar */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.attachButton}
            onPress={handleSendImage}
          >
            <Ionicons name="image-outline" size={24} color={Colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Votre message..."
              placeholderTextColor={Colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={1000}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.sendButton,
              inputText.trim() && styles.sendButtonActive,
            ]}
            onPress={handleSend}
            disabled={!inputText.trim() || sending}
          >
            <LinearGradient
              colors={inputText.trim() ? Colors.gradientPrimary : ['#333', '#333']}
              style={styles.sendGradient}
            >
              <Ionicons
                name="send"
                size={18}
                color={inputText.trim() ? Colors.white : Colors.textMuted}
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.md,
    paddingTop: 52,
    paddingBottom: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerProfile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerAvatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  headerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerName: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  headerFlag: {
    fontSize: 14,
  },
  headerStatus: {
    fontSize: Theme.fontSize.xs,
    color: Colors.textMuted,
    marginTop: 1,
  },
  moreButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesList: {
    paddingVertical: Theme.spacing.md,
    flexGrow: 1,
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyChatIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyChatText: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.white,
    textAlign: 'center',
  },
  emptyChatHint: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm,
    paddingBottom: Platform.OS === 'ios' ? 30 : Theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 8,
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: 20,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 8,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  input: {
    color: Colors.white,
    fontSize: Theme.fontSize.md,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
  },
  sendButtonActive: {
    ...Theme.shadow.glow,
  },
  sendGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ChatScreen;
