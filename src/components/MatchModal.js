import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import Theme from '../constants/theme';
import GradientButton from './GradientButton';
import ProfilePhoto from './ProfilePhoto';

const { width, height } = Dimensions.get('window');

const MatchModal = ({ visible, onClose, onSendMessage, currentUser, matchedUser }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const heartAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(heartAnim, {
              toValue: 1,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.timing(heartAnim, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      heartAnim.setValue(0);
      fadeAnim.setValue(0);
    }
  }, [visible]);

  if (!matchedUser) return null;

  const heartScale = heartAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  return (
    <Modal visible={visible} transparent animationType="none">
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <LinearGradient
          colors={['rgba(233,30,99,0.9)', 'rgba(156,39,176,0.9)', 'rgba(103,58,183,0.9)']}
          style={styles.gradient}
        >
          <Animated.View
            style={[
              styles.content,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            {/* Heart icon */}
            <Animated.View style={{ transform: [{ scale: heartScale }] }}>
              <Ionicons name="heart" size={60} color={Colors.white} />
            </Animated.View>

            <Text style={styles.matchText}>C'est un Match !</Text>
            <Text style={styles.subText}>
              Toi et {matchedUser.displayName} vous vous plaisez mutuellement
            </Text>

            {/* Profile photos */}
            <View style={styles.photosContainer}>
              <ProfilePhoto
                uri={currentUser?.photos?.[0] || currentUser?.photoURL}
                size={100}
                showBorder
              />
              <View style={styles.heartBetween}>
                <Ionicons name="heart" size={30} color={Colors.primary} />
              </View>
              <ProfilePhoto
                uri={matchedUser.photos?.[0] || matchedUser.photoURL}
                size={100}
                showBorder
              />
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <GradientButton
                title="Envoyer un message"
                onPress={() => onSendMessage(matchedUser)}
                colors={Colors.gradientPrimary}
                icon={<Ionicons name="chatbubble" size={20} color={Colors.white} />}
              />
              <GradientButton
                title="Continuer"
                onPress={onClose}
                colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                style={{ marginTop: 12 }}
              />
            </View>
          </Animated.View>
        </LinearGradient>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  matchText: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.white,
    marginTop: 20,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subText: {
    fontSize: Theme.fontSize.lg,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 24,
  },
  photosContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    gap: 10,
  },
  heartBetween: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    width: width * 0.8,
    marginTop: 40,
  },
});

export default MatchModal;
