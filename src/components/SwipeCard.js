import React, { useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import Theme from '../constants/theme';
import { getCountryById } from '../constants/countries';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.92;
const CARD_HEIGHT = SCREEN_HEIGHT * 0.65;

const SwipeCard = ({ profile, onPress }) => {
  const country = getCountryById(profile.country);

  const renderInterests = useCallback(() => {
    if (!profile.interests || profile.interests.length === 0) return null;
    return (
      <View style={styles.interestsContainer}>
        {profile.interests.slice(0, 4).map((interest, index) => (
          <View key={index} style={styles.interestTag}>
            <Text style={styles.interestText}>{interest}</Text>
          </View>
        ))}
        {profile.interests.length > 4 && (
          <View style={styles.interestTag}>
            <Text style={styles.interestText}>+{profile.interests.length - 4}</Text>
          </View>
        )}
      </View>
    );
  }, [profile.interests]);

  const mainPhoto = profile.photos && profile.photos.length > 0
    ? profile.photos[0]
    : profile.photoURL;

  return (
    <TouchableOpacity
      activeOpacity={0.95}
      onPress={() => onPress && onPress(profile)}
      style={styles.card}
    >
      <View style={styles.imageContainer}>
        {mainPhoto ? (
          <Image source={{ uri: mainPhoto }} style={styles.image} />
        ) : (
          <LinearGradient
            colors={['#2D1B4E', '#1A0A2E']}
            style={styles.placeholderImage}
          >
            <Ionicons name="person" size={80} color={Colors.textMuted} />
          </LinearGradient>
        )}

        {/* Top info bar */}
        <LinearGradient
          colors={['rgba(0,0,0,0.6)', 'transparent']}
          style={styles.topGradient}
        >
          <View style={styles.topBar}>
            {profile.verified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={16} color={Colors.info} />
                <Text style={styles.verifiedText}>Vérifié</Text>
              </View>
            )}
            {profile.isOnline && (
              <View style={styles.onlineBadge}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>En ligne</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* Bottom info */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          style={styles.bottomGradient}
        >
          <View style={styles.infoContainer}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>
                {profile.displayName}, {profile.age}
              </Text>
            </View>

            {country && (
              <View style={styles.locationRow}>
                <Text style={styles.flag}>{country.flag}</Text>
                <Text style={styles.location}>
                  {profile.city ? `${profile.city}, ` : ''}{country.name}
                </Text>
              </View>
            )}

            {profile.profession ? (
              <View style={styles.professionRow}>
                <Ionicons name="briefcase-outline" size={14} color={Colors.textSecondary} />
                <Text style={styles.profession}>{profile.profession}</Text>
              </View>
            ) : null}

            {profile.bio ? (
              <Text style={styles.bio} numberOfLines={2}>
                {profile.bio}
              </Text>
            ) : null}

            {renderInterests()}

            {/* Photo count indicator */}
            {profile.photos && profile.photos.length > 1 && (
              <View style={styles.photoCount}>
                <Ionicons name="images-outline" size={14} color={Colors.white} />
                <Text style={styles.photoCountText}>{profile.photos.length}</Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: Theme.borderRadius.xl,
    overflow: 'hidden',
    backgroundColor: Colors.bgCard,
    ...Theme.shadow.lg,
  },
  imageContainer: {
    flex: 1,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    paddingTop: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,176,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  verifiedText: {
    color: Colors.info,
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.semiBold,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,230,118,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.online,
  },
  onlineText: {
    color: Colors.online,
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.semiBold,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: CARD_HEIGHT * 0.5,
    justifyContent: 'flex-end',
    paddingBottom: Theme.spacing.lg,
    paddingHorizontal: Theme.spacing.lg,
  },
  infoContainer: {
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: Theme.fontSize.xxxl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flag: {
    fontSize: 18,
  },
  location: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    fontWeight: Theme.fontWeight.medium,
  },
  professionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profession: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  bio: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  interestTag: {
    backgroundColor: 'rgba(233, 30, 99, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(233, 30, 99, 0.5)',
  },
  interestText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.medium,
  },
  photoCount: {
    position: 'absolute',
    top: -CARD_HEIGHT * 0.5 + 20,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  photoCountText: {
    color: Colors.white,
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.semiBold,
  },
});

export default SwipeCard;
