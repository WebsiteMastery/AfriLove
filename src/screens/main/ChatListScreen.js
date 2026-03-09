import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { subscribeToChatRooms } from '../../services/chatService';
import { getUserProfile } from '../../services/authService';
import { getCountryById } from '../../constants/countries';

const ChatListScreen = ({ navigation }) => {
  const { user, userProfile } = useAuth();
  const [chatRooms, setChatRooms] = useState([]);
  const [chatUsers, setChatUsers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToChatRooms(user.uid, async (rooms) => {
      setChatRooms(rooms);

      // Load user info for each chat room
      const users = {};
      for (const room of rooms) {
        const otherUid = room.participants.find((p) => p !== user.uid);
        if (otherUid && !chatUsers[otherUid]) {
          const result = await getUserProfile(otherUid);
          if (result.success) {
            users[otherUid] = result.data;
          }
        }
      }
      setChatUsers((prev) => ({ ...prev, ...users }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Hier';
    } else if (days < 7) {
      return date.toLocaleDateString('fr-FR', { weekday: 'short' });
    }
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  };

  const renderChatItem = ({ item }) => {
    const otherUid = item.participants.find((p) => p !== user.uid);
    const otherUser = chatUsers[otherUid];
    if (!otherUser) return null;

    const country = getCountryById(otherUser.country);
    const mainPhoto = otherUser.photos?.[0] || otherUser.photoURL;
    const isUnread = item.lastMessageSender !== user.uid && item.unreadCount?.[user.uid] > 0;

    return (
      <TouchableOpacity
        style={[styles.chatItem, isUnread && styles.chatItemUnread]}
        onPress={() => navigation.navigate('Chat', { otherUser, chatRoomId: item.id })}
        activeOpacity={0.7}
      >
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          {mainPhoto ? (
            <Image source={{ uri: mainPhoto }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={24} color={Colors.textMuted} />
            </View>
          )}
          {otherUser.isOnline && <View style={styles.onlineIndicator} />}
        </View>

        {/* Chat info */}
        <View style={styles.chatInfo}>
          <View style={styles.chatTopRow}>
            <View style={styles.nameRow}>
              <Text style={styles.chatName} numberOfLines={1}>
                {otherUser.displayName}
              </Text>
              {country && <Text style={styles.chatFlag}>{country.flag}</Text>}
            </View>
            <Text style={[styles.chatTime, isUnread && styles.chatTimeUnread]}>
              {formatTime(item.lastMessageTime)}
            </Text>
          </View>
          <View style={styles.chatBottomRow}>
            <Text
              style={[styles.chatLastMessage, isUnread && styles.chatLastMessageUnread]}
              numberOfLines={1}
            >
              {item.lastMessageSender === user.uid ? 'Vous: ' : ''}
              {item.lastMessage || 'Dites bonjour !'}
            </Text>
            {isUnread && <View style={styles.unreadBadge} />}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name="chatbubbles-outline" size={60} color={Colors.textMuted} />
      </View>
      <Text style={styles.emptyTitle}>Pas de conversations</Text>
      <Text style={styles.emptySubtitle}>
        Faites un match pour commencer a discuter !
      </Text>
    </View>
  );

  return (
    <LinearGradient colors={Colors.gradientDark} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <View style={styles.headerBadge}>
          <Ionicons name="chatbubble" size={14} color={Colors.primary} />
          <Text style={styles.headerBadgeText}>{chatRooms.length}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : chatRooms.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={chatRooms}
          keyExtractor={(item) => item.id}
          renderItem={renderChatItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: 56,
    paddingBottom: Theme.spacing.md,
  },
  headerTitle: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(233,30,99,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  headerBadgeText: {
    color: Colors.primary,
    fontWeight: Theme.fontWeight.bold,
    fontSize: Theme.fontSize.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 100,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: 14,
    gap: 14,
  },
  chatItemUnread: {
    backgroundColor: 'rgba(233,30,99,0.05)',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.online,
    borderWidth: 2,
    borderColor: Colors.bgDark,
  },
  chatInfo: {
    flex: 1,
    gap: 4,
  },
  chatTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  chatName: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.white,
    flex: 1,
  },
  chatFlag: {
    fontSize: 14,
  },
  chatTime: {
    fontSize: Theme.fontSize.xs,
    color: Colors.textMuted,
  },
  chatTimeUnread: {
    color: Colors.primary,
    fontWeight: Theme.fontWeight.semiBold,
  },
  chatBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatLastMessage: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    flex: 1,
    marginRight: 8,
  },
  chatLastMessageUnread: {
    color: Colors.textSecondary,
    fontWeight: Theme.fontWeight.medium,
  },
  unreadBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 84,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  emptySubtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
});

export default ChatListScreen;
