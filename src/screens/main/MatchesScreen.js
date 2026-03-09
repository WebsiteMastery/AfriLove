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
import ProfilePhoto from '../../components/ProfilePhoto';
import { useAuth } from '../../context/AuthContext';
import { getUserMatches } from '../../services/userService';
import { getCountryById } from '../../constants/countries';

const MatchesScreen = ({ navigation }) => {
  const { userProfile } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatches();
  }, [userProfile?.matches]);

  const loadMatches = async () => {
    if (!userProfile?.matches || userProfile.matches.length === 0) {
      setMatches([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await getUserMatches(userProfile.matches);
    if (result.success) {
      setMatches(result.matches);
    }
    setLoading(false);
  };

  const renderMatchItem = ({ item }) => {
    const country = getCountryById(item.country);
    const mainPhoto = item.photos?.[0] || item.photoURL;

    return (
      <TouchableOpacity
        style={styles.matchCard}
        onPress={() => navigation.navigate('Chat', { otherUser: item })}
        activeOpacity={0.8}
      >
        <View style={styles.matchImageContainer}>
          {mainPhoto ? (
            <Image source={{ uri: mainPhoto }} style={styles.matchImage} />
          ) : (
            <View style={styles.matchPlaceholder}>
              <Ionicons name="person" size={30} color={Colors.textMuted} />
            </View>
          )}
          {item.isOnline && <View style={styles.onlineDot} />}
        </View>
        <Text style={styles.matchName} numberOfLines={1}>
          {item.displayName}
        </Text>
        {country && <Text style={styles.matchCountry}>{country.flag}</Text>}
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name="heart-outline" size={60} color={Colors.textMuted} />
      </View>
      <Text style={styles.emptyTitle}>Pas encore de matchs</Text>
      <Text style={styles.emptySubtitle}>
        Commencez a swiper pour trouver votre partenaire ideal !
      </Text>
      <TouchableOpacity
        style={styles.discoverButton}
        onPress={() => navigation.navigate('Discover')}
      >
        <LinearGradient
          colors={Colors.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.discoverGradient}
        >
          <Ionicons name="search" size={18} color={Colors.white} />
          <Text style={styles.discoverText}>Decouvrir</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient colors={Colors.gradientDark} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Matchs</Text>
        <View style={styles.matchCount}>
          <Ionicons name="heart" size={14} color={Colors.primary} />
          <Text style={styles.matchCountText}>{matches.length}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : matches.length === 0 ? (
        renderEmptyState()
      ) : (
        <View style={styles.content}>
          {/* New matches horizontal scroll */}
          <Text style={styles.sectionTitle}>Nouveaux matchs</Text>
          <FlatList
            horizontal
            data={matches}
            keyExtractor={(item) => item.uid}
            renderItem={renderMatchItem}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          />

          {/* All matches grid */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Tous les matchs</Text>
          <FlatList
            data={matches}
            keyExtractor={(item) => item.uid}
            numColumns={2}
            renderItem={({ item }) => {
              const country = getCountryById(item.country);
              const mainPhoto = item.photos?.[0] || item.photoURL;

              return (
                <TouchableOpacity
                  style={styles.gridCard}
                  onPress={() => navigation.navigate('Chat', { otherUser: item })}
                  activeOpacity={0.8}
                >
                  {mainPhoto ? (
                    <Image source={{ uri: mainPhoto }} style={styles.gridImage} />
                  ) : (
                    <LinearGradient
                      colors={['#2D1B4E', '#1A0A2E']}
                      style={styles.gridImage}
                    >
                      <Ionicons name="person" size={40} color={Colors.textMuted} />
                    </LinearGradient>
                  )}
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.gridOverlay}
                  >
                    <Text style={styles.gridName}>{item.displayName}, {item.age}</Text>
                    {country && (
                      <View style={styles.gridCountryRow}>
                        <Text style={styles.gridFlag}>{country.flag}</Text>
                        <Text style={styles.gridCountry}>{country.name}</Text>
                      </View>
                    )}
                  </LinearGradient>
                  {item.isOnline && <View style={styles.gridOnline} />}
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.gridList}
            columnWrapperStyle={styles.gridRow}
            showsVerticalScrollIndicator={false}
          />
        </View>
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
  matchCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(233,30,99,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  matchCountText: {
    color: Colors.primary,
    fontWeight: Theme.fontWeight.bold,
    fontSize: Theme.fontSize.sm,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
    paddingHorizontal: Theme.spacing.lg,
    marginBottom: 12,
  },
  horizontalList: {
    paddingHorizontal: Theme.spacing.lg,
    gap: 16,
  },
  matchCard: {
    alignItems: 'center',
    width: 80,
  },
  matchImageContainer: {
    position: 'relative',
    marginBottom: 6,
  },
  matchImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  matchPlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.online,
    borderWidth: 2,
    borderColor: Colors.bgDark,
  },
  matchName: {
    fontSize: Theme.fontSize.sm,
    color: Colors.white,
    fontWeight: Theme.fontWeight.medium,
  },
  matchCountry: {
    fontSize: 14,
  },
  gridList: {
    paddingHorizontal: Theme.spacing.lg,
    paddingBottom: 100,
  },
  gridRow: {
    gap: 10,
    marginBottom: 10,
  },
  gridCard: {
    flex: 1,
    height: 220,
    borderRadius: Theme.borderRadius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    justifyContent: 'flex-end',
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  gridName: {
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  gridCountryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  gridFlag: {
    fontSize: 12,
  },
  gridCountry: {
    fontSize: Theme.fontSize.xs,
    color: Colors.textSecondary,
  },
  gridOnline: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.online,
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
    lineHeight: 22,
  },
  discoverButton: {
    marginTop: 24,
    borderRadius: 24,
    overflow: 'hidden',
  },
  discoverGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  discoverText: {
    color: Colors.white,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold,
  },
});

export default MatchesScreen;
