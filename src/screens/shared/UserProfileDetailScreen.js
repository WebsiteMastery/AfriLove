import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import GradientButton from '../../components/GradientButton';
import { getCountryById } from '../../constants/countries';
import { useAuth } from '../../context/AuthContext';
import { likeUser, blockUser } from '../../services/userService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const UserProfileDetailScreen = ({ route, navigation }) => {
  const { profile } = route.params;
  const { user } = useAuth();
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const flatListRef = useRef(null);

  const country = getCountryById(profile.country);
  const allPhotos = profile.photos?.length > 0 ? profile.photos : (profile.photoURL ? [profile.photoURL] : []);

  const handleLike = async () => {
    const result = await likeUser(user.uid, profile.uid);
    if (result.success && result.isMatch) {
      // Navigate to chat
      navigation.navigate('Chat', { otherUser: profile });
    } else {
      navigation.goBack();
    }
  };

  const handleBlock = () => {
    blockUser(user.uid, profile.uid);
    navigation.goBack();
  };

  const renderPhotoIndicator = () => (
    <View style={styles.photoIndicator}>
      {allPhotos.map((_, index) => (
        <View
          key={index}
          style={[
            styles.indicatorDot,
            index === currentPhotoIndex && styles.indicatorDotActive,
          ]}
        />
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Photo carousel */}
        <View style={styles.photoContainer}>
          {allPhotos.length > 0 ? (
            <>
              <FlatList
                ref={flatListRef}
                data={allPhotos}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(_, index) => index.toString()}
                renderItem={({ item }) => (
                  <Image source={{ uri: item }} style={styles.photo} />
                )}
                onMomentumScrollEnd={(e) => {
                  const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                  setCurrentPhotoIndex(index);
                }}
              />
              {allPhotos.length > 1 && renderPhotoIndicator()}
            </>
          ) : (
            <LinearGradient
              colors={['#2D1B4E', '#1A0A2E']}
              style={styles.noPhoto}
            >
              <Ionicons name="person" size={80} color={Colors.textMuted} />
            </LinearGradient>
          )}

          {/* Back button overlay */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* Profile info */}
        <LinearGradient
          colors={Colors.gradientDark}
          style={styles.infoContainer}
        >
          {/* Name and age */}
          <View style={styles.nameSection}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>
                {profile.displayName}, {profile.age}
              </Text>
              {profile.verified && (
                <Ionicons name="checkmark-circle" size={24} color={Colors.info} />
              )}
            </View>

            {country && (
              <View style={styles.locationRow}>
                <Text style={styles.flag}>{country.flag}</Text>
                <Text style={styles.location}>
                  {profile.city ? `${profile.city}, ` : ''}{country.name}
                </Text>
              </View>
            )}

            {profile.profession && (
              <View style={styles.professionRow}>
                <Ionicons name="briefcase-outline" size={16} color={Colors.textSecondary} />
                <Text style={styles.profession}>{profile.profession}</Text>
              </View>
            )}
          </View>

          {/* Bio */}
          {profile.bio && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>A propos</Text>
              <Text style={styles.bioText}>{profile.bio}</Text>
            </View>
          )}

          {/* Languages */}
          {country?.languages && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Langues</Text>
              <View style={styles.tagsContainer}>
                {country.languages.map((lang, index) => (
                  <View key={index} style={styles.languageTag}>
                    <Ionicons name="chatbubble-outline" size={12} color={Colors.info} />
                    <Text style={styles.languageText}>{lang}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Interests */}
          {profile.interests?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Centres d'interet</Text>
              <View style={styles.tagsContainer}>
                {profile.interests.map((interest, index) => (
                  <View key={index} style={styles.interestTag}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Country info */}
          {country && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Pays</Text>
              <View style={styles.countryCard}>
                <Text style={styles.countryFlag}>{country.flag}</Text>
                <View style={styles.countryInfo}>
                  <Text style={styles.countryName}>{country.name}</Text>
                  <Text style={styles.countryRegion}>{country.region}</Text>
                  <Text style={styles.countryCapital}>Capitale: {country.capital}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Actions */}
          <View style={styles.actionsSection}>
            <TouchableOpacity style={styles.reportButton} onPress={handleBlock}>
              <Ionicons name="flag-outline" size={16} color={Colors.error} />
              <Text style={styles.reportText}>Signaler / Bloquer</Text>
            </TouchableOpacity>
          </View>

          {/* Padding for action buttons */}
          <View style={{ height: 100 }} />
        </LinearGradient>
      </ScrollView>

      {/* Fixed bottom action buttons */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.passButton]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="close" size={28} color={Colors.error} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.likeActionButton} onPress={handleLike}>
          <LinearGradient
            colors={Colors.gradientPrimary}
            style={styles.likeGradient}
          >
            <Ionicons name="heart" size={28} color={Colors.white} />
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.superButton]}
          onPress={handleLike}
        >
          <Ionicons name="star" size={24} color={Colors.info} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
  },
  photoContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.55,
    position: 'relative',
  },
  photo: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.55,
    resizeMode: 'cover',
  },
  noPhoto: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.55,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 52,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoIndicator: {
    position: 'absolute',
    top: 52,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  indicatorDot: {
    width: (SCREEN_WIDTH - 80) / 6,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  indicatorDotActive: {
    backgroundColor: Colors.white,
  },
  infoContainer: {
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: 24,
  },
  nameSection: {
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: Theme.fontSize.xxxl,
    fontWeight: Theme.fontWeight.extraBold,
    color: Colors.white,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flag: {
    fontSize: 20,
  },
  location: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
  },
  professionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profession: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
    marginBottom: 10,
  },
  bioText: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestTag: {
    backgroundColor: 'rgba(233, 30, 99, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(233, 30, 99, 0.4)',
  },
  interestText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.medium,
  },
  languageTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,176,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  languageText: {
    color: Colors.info,
    fontSize: Theme.fontSize.sm,
  },
  countryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  countryFlag: {
    fontSize: 40,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  countryRegion: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  countryCapital: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  actionsSection: {
    marginTop: 30,
    alignItems: 'center',
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  reportText: {
    color: Colors.error,
    fontSize: Theme.fontSize.sm,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    ...Theme.shadow.md,
  },
  passButton: {
    borderColor: 'rgba(255,23,68,0.3)',
  },
  superButton: {
    borderColor: 'rgba(0,176,255,0.3)',
  },
  likeActionButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    overflow: 'hidden',
    ...Theme.shadow.glow,
  },
  likeGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default UserProfileDetailScreen;
