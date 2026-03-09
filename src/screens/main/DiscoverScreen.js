import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import SwipeCard from '../../components/SwipeCard';
import MatchModal from '../../components/MatchModal';
import { useAuth } from '../../context/AuthContext';
import { getDiscoverProfiles, likeUser, passUser } from '../../services/userService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const SWIPE_OUT_DURATION = 250;

const DiscoverScreen = ({ navigation }) => {
  const { user, userProfile } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState(null);

  const position = useRef(new Animated.ValueXY()).current;

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    if (!userProfile) return;
    setLoading(true);
    const result = await getDiscoverProfiles(userProfile);
    if (result.success) {
      setProfiles(result.profiles);
      setCurrentIndex(0);
    }
    setLoading(false);
  };

  const resetPosition = useCallback(() => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 5,
      useNativeDriver: false,
    }).start();
  }, [position]);

  const swipeRight = useCallback(async () => {
    const currentProfile = profiles[currentIndex];
    if (!currentProfile) return;

    Animated.timing(position, {
      toValue: { x: SCREEN_WIDTH + 100, y: 0 },
      duration: SWIPE_OUT_DURATION,
      useNativeDriver: false,
    }).start(async () => {
      const result = await likeUser(user.uid, currentProfile.uid);
      if (result.success && result.isMatch) {
        setMatchedProfile(currentProfile);
        setShowMatchModal(true);
      }
      advanceToNext();
    });
  }, [currentIndex, profiles, position, user]);

  const swipeLeft = useCallback(() => {
    const currentProfile = profiles[currentIndex];
    if (!currentProfile) return;

    Animated.timing(position, {
      toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
      duration: SWIPE_OUT_DURATION,
      useNativeDriver: false,
    }).start(() => {
      passUser(user.uid, currentProfile.uid);
      advanceToNext();
    });
  }, [currentIndex, profiles, position, user]);

  const superLike = useCallback(async () => {
    const currentProfile = profiles[currentIndex];
    if (!currentProfile) return;

    Animated.timing(position, {
      toValue: { x: 0, y: -SCREEN_WIDTH },
      duration: SWIPE_OUT_DURATION,
      useNativeDriver: false,
    }).start(async () => {
      const result = await likeUser(user.uid, currentProfile.uid);
      if (result.success && result.isMatch) {
        setMatchedProfile(currentProfile);
        setShowMatchModal(true);
      }
      advanceToNext();
    });
  }, [currentIndex, profiles, position, user]);

  const advanceToNext = useCallback(() => {
    setCurrentIndex((prev) => prev + 1);
    position.setValue({ x: 0, y: 0 });
  }, [position]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          swipeRight();
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          swipeLeft();
        } else if (gesture.dy < -SWIPE_THRESHOLD) {
          superLike();
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const getCardStyle = () => {
    const rotate = position.x.interpolate({
      inputRange: [-SCREEN_WIDTH * 1.5, 0, SCREEN_WIDTH * 1.5],
      outputRange: ['-15deg', '0deg', '15deg'],
    });

    return {
      ...position.getLayout(),
      transform: [{ rotate }],
    };
  };

  const getLikeOpacity = () => {
    return position.x.interpolate({
      inputRange: [0, SCREEN_WIDTH / 4],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });
  };

  const getNopeOpacity = () => {
    return position.x.interpolate({
      inputRange: [-SCREEN_WIDTH / 4, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });
  };

  const getSuperLikeOpacity = () => {
    return position.y.interpolate({
      inputRange: [-SCREEN_WIDTH / 4, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });
  };

  const renderNoMoreCards = () => (
    <View style={styles.noMoreCards}>
      <Ionicons name="globe-outline" size={80} color={Colors.textMuted} />
      <Text style={styles.noMoreTitle}>Plus de profils</Text>
      <Text style={styles.noMoreSubtitle}>
        Revenez plus tard ou elargissez vos preferences
      </Text>
      <TouchableOpacity style={styles.refreshButton} onPress={loadProfiles}>
        <Ionicons name="refresh" size={20} color={Colors.primary} />
        <Text style={styles.refreshText}>Actualiser</Text>
      </TouchableOpacity>
    </View>
  );

  const currentProfile = profiles[currentIndex];
  const nextProfile = profiles[currentIndex + 1];

  return (
    <LinearGradient colors={Colors.gradientDark} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <LinearGradient colors={Colors.gradientPrimary} style={styles.logoIcon}>
            <Ionicons name="heart" size={18} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.headerTitle}>Decouvrir</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => navigation.navigate('CountryPreference')}
          >
            <Ionicons name="options-outline" size={22} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Cards */}
      <View style={styles.cardsContainer}>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.primary} />
        ) : !currentProfile ? (
          renderNoMoreCards()
        ) : (
          <>
            {/* Next card (behind) */}
            {nextProfile && (
              <View style={[styles.cardWrapper, { transform: [{ scale: 0.95 }], opacity: 0.7 }]}>
                <SwipeCard profile={nextProfile} />
              </View>
            )}

            {/* Current card (front) */}
            <Animated.View
              style={[styles.cardWrapper, getCardStyle()]}
              {...panResponder.panHandlers}
            >
              {/* LIKE stamp */}
              <Animated.View
                style={[styles.stamp, styles.likeStamp, { opacity: getLikeOpacity() }]}
              >
                <Text style={styles.likeStampText}>LIKE</Text>
              </Animated.View>

              {/* NOPE stamp */}
              <Animated.View
                style={[styles.stamp, styles.nopeStamp, { opacity: getNopeOpacity() }]}
              >
                <Text style={styles.nopeStampText}>NOPE</Text>
              </Animated.View>

              {/* SUPER LIKE stamp */}
              <Animated.View
                style={[styles.stamp, styles.superLikeStamp, { opacity: getSuperLikeOpacity() }]}
              >
                <Text style={styles.superLikeStampText}>SUPER</Text>
              </Animated.View>

              <SwipeCard
                profile={currentProfile}
                onPress={() => navigation.navigate('UserDetail', { profile: currentProfile })}
              />
            </Animated.View>
          </>
        )}
      </View>

      {/* Action buttons */}
      {currentProfile && !loading && (
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.nopeButton]}
            onPress={swipeLeft}
          >
            <Ionicons name="close" size={30} color={Colors.error} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.superLikeButton]}
            onPress={superLike}
          >
            <Ionicons name="star" size={26} color={Colors.info} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.likeButton]}
            onPress={swipeRight}
          >
            <Ionicons name="heart" size={30} color={Colors.success} />
          </TouchableOpacity>
        </View>
      )}

      {/* Match Modal */}
      <MatchModal
        visible={showMatchModal}
        onClose={() => setShowMatchModal(false)}
        onSendMessage={(matchUser) => {
          setShowMatchModal(false);
          navigation.navigate('Chat', { otherUser: matchUser });
        }}
        currentUser={userProfile}
        matchedUser={matchedProfile}
      />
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    position: 'absolute',
  },
  stamp: {
    position: 'absolute',
    zIndex: 10,
    padding: 10,
    borderWidth: 4,
    borderRadius: 10,
  },
  likeStamp: {
    top: 40,
    left: 30,
    borderColor: Colors.success,
    transform: [{ rotate: '-15deg' }],
  },
  likeStampText: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.success,
  },
  nopeStamp: {
    top: 40,
    right: 30,
    borderColor: Colors.error,
    transform: [{ rotate: '15deg' }],
  },
  nopeStampText: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.error,
  },
  superLikeStamp: {
    bottom: 80,
    alignSelf: 'center',
    left: '30%',
    borderColor: Colors.info,
  },
  superLikeStampText: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.info,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 20,
    gap: 20,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    ...Theme.shadow.md,
  },
  nopeButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.bgCard,
    borderColor: 'rgba(255, 23, 68, 0.3)',
  },
  superLikeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.bgCard,
    borderColor: 'rgba(0, 176, 255, 0.3)',
  },
  likeButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.bgCard,
    borderColor: 'rgba(0, 230, 118, 0.3)',
  },
  noMoreCards: {
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  noMoreTitle: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  noMoreSubtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  refreshText: {
    color: Colors.primary,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semiBold,
  },
});

export default DiscoverScreen;
