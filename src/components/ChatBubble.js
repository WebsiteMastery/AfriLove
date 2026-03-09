import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/colors';
import Theme from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ChatBubble = ({ message, isOwnMessage, showTimestamp = true }) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <Image
            source={{ uri: message.text }}
            style={styles.imageMessage}
            resizeMode="cover"
          />
        );
      case 'voice':
        return (
          <View style={styles.voiceMessage}>
            <Text style={[styles.voiceText, isOwnMessage && styles.ownText]}>
              Message vocal
            </Text>
          </View>
        );
      default:
        return (
          <Text style={[styles.messageText, isOwnMessage && styles.ownText]}>
            {message.text}
          </Text>
        );
    }
  };

  if (isOwnMessage) {
    return (
      <View style={[styles.container, styles.ownContainer]}>
        <LinearGradient
          colors={Colors.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.bubble, styles.ownBubble]}
        >
          {renderContent()}
        </LinearGradient>
        {showTimestamp && (
          <Text style={[styles.timestamp, styles.ownTimestamp]}>
            {formatTime(message.createdAt)}
            {message.read && ' ✓✓'}
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.otherContainer]}>
      <View style={[styles.bubble, styles.otherBubble]}>
        {renderContent()}
      </View>
      {showTimestamp && (
        <Text style={[styles.timestamp, styles.otherTimestamp]}>
          {formatTime(message.createdAt)}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 2,
    paddingHorizontal: Theme.spacing.md,
  },
  ownContainer: {
    alignItems: 'flex-end',
  },
  otherContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: SCREEN_WIDTH * 0.75,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  ownBubble: {
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: Colors.bgCard,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  ownText: {
    color: Colors.white,
  },
  imageMessage: {
    width: SCREEN_WIDTH * 0.5,
    height: SCREEN_WIDTH * 0.5,
    borderRadius: 12,
  },
  voiceMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  voiceText: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  timestamp: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 2,
    paddingHorizontal: 4,
  },
  ownTimestamp: {
    textAlign: 'right',
  },
  otherTimestamp: {
    textAlign: 'left',
  },
});

export default ChatBubble;
