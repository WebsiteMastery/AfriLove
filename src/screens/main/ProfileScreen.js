import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import GradientButton from '../../components/GradientButton';
import ProfilePhoto from '../../components/ProfilePhoto';
import { useAuth } from '../../context/AuthContext';
import { logoutUser } from '../../services/authService';
import { getCountryById } from '../../constants/countries';

const ProfileScreen = ({ navigation }) => {
  const { user, userProfile, refreshProfile } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const country = userProfile?.country ? getCountryById(userProfile.country) : null;
  const mainPhoto = userProfile?.photos?.[0] || userProfile?.photoURL;

  const handleLogout = () => {
    Alert.alert(
      'Deconnexion',
      'Voulez-vous vraiment vous deconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Se deconnecter',
          style: 'destructive',
          onPress: async () => {
            await logoutUser();
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'person-outline',
      title: 'Modifier le profil',
      subtitle: 'Photos, bio, interets',
      onPress: () => navigation.navigate('EditProfile'),
      color: Colors.primary,
    },
    {
      icon: 'globe-outline',
      title: 'Preferences de recherche',
      subtitle: 'Pays, age, genre',
      onPress: () => navigation.navigate('CountryPreference'),
      color: Colors.secondary,
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Verification du profil',
      subtitle: userProfile?.verified ? 'Profil verifie' : 'Verifier mon identite',
      onPress: () => Alert.alert('Verification', 'La verification sera disponible prochainement'),
      color: Colors.success,
    },
    {
      icon: 'diamond-outline',
      title: 'AfriLove Premium',
      subtitle: userProfile?.premium ? 'Actif' : 'Debloquer des fonctionnalites',
      onPress: () => Alert.alert('Premium', 'L\'abonnement premium sera disponible prochainement'),
      color: Colors.gold,
    },
    {
      icon: 'lock-closed-outline',
      title: 'Confidentialite',
      subtitle: 'Parametres de confidentialite',
      onPress: () => {},
      color: Colors.info,
    },
    {
      icon: 'help-circle-outline',
      title: 'Aide & Support',
      subtitle: 'FAQ, signaler un probleme',
      onPress: () => {},
      color: Colors.textSecondary,
    },
  ];

  const profileCompleteness = () => {
    if (!userProfile) return 0;
    let score = 0;
    if (userProfile.displayName) score += 10;
    if (userProfile.photos?.length > 0) score += 20;
    if (userProfile.photos?.length >= 3) score += 10;
    if (userProfile.bio) score += 15;
    if (userProfile.country) score += 15;
    if (userProfile.interests?.length >= 3) score += 10;
    if (userProfile.profession) score += 10;
    if (userProfile.city) score += 10;
    return Math.min(score, 100);
  };

  const completeness = profileCompleteness();

  return (
    <LinearGradient colors={Colors.gradientDark} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mon Profil</Text>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => {}}
          >
            <Ionicons name="settings-outline" size={22} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* Profile card */}
        <View style={styles.profileCard}>
          <LinearGradient
            colors={['rgba(233,30,99,0.1)', 'rgba(103,58,183,0.1)']}
            style={styles.profileCardGradient}
          >
            <ProfilePhoto
              uri={mainPhoto}
              size={100}
              showBorder
              editable
              onPress={() => navigation.navigate('EditProfile')}
            />

            <Text style={styles.profileName}>
              {userProfile?.displayName || 'Votre nom'}{userProfile?.age ? `, ${userProfile.age}` : ''}
            </Text>

            {country && (
              <View style={styles.countryRow}>
                <Text style={styles.countryFlag}>{country.flag}</Text>
                <Text style={styles.countryName}>
                  {userProfile?.city ? `${userProfile.city}, ` : ''}{country.name}
                </Text>
              </View>
            )}

            {userProfile?.bio ? (
              <Text style={styles.bio} numberOfLines={2}>{userProfile.bio}</Text>
            ) : null}

            {/* Profile completeness */}
            <View style={styles.completenessContainer}>
              <View style={styles.completenessHeader}>
                <Text style={styles.completenessLabel}>Profil complete a</Text>
                <Text style={styles.completenessValue}>{completeness}%</Text>
              </View>
              <View style={styles.completenessBar}>
                <LinearGradient
                  colors={completeness === 100 ? [Colors.success, Colors.success] : Colors.gradientPrimary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.completenessFill, { width: `${completeness}%` }]}
                />
              </View>
              {completeness < 100 && (
                <Text style={styles.completenessHint}>
                  Completez votre profil pour recevoir plus de matchs
                </Text>
              )}
            </View>
          </LinearGradient>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userProfile?.likes?.length || 0}</Text>
            <Text style={styles.statLabel}>Likes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userProfile?.matches?.length || 0}</Text>
            <Text style={styles.statLabel}>Matchs</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userProfile?.photos?.length || 0}</Text>
            <Text style={styles.statLabel}>Photos</Text>
          </View>
        </View>

        {/* Menu items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={[styles.menuIcon, { backgroundColor: `${item.color}20` }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <View style={styles.menuInfo}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Notifications toggle */}
        <View style={styles.notificationRow}>
          <View style={[styles.menuIcon, { backgroundColor: 'rgba(255,171,0,0.2)' }]}>
            <Ionicons name="notifications-outline" size={22} color={Colors.warning} />
          </View>
          <View style={styles.menuInfo}>
            <Text style={styles.menuTitle}>Notifications</Text>
            <Text style={styles.menuSubtitle}>Matchs, messages, likes</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: Colors.bgCard, true: Colors.primary }}
            thumbColor={Colors.white}
          />
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Se deconnecter</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={styles.version}>AfriLove v1.0.0</Text>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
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
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    marginHorizontal: Theme.spacing.lg,
    borderRadius: Theme.borderRadius.xl,
    overflow: 'hidden',
    marginBottom: 20,
  },
  profileCardGradient: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: Theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  profileName: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
    marginTop: 12,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  countryFlag: {
    fontSize: 18,
  },
  countryName: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
  },
  bio: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  completenessContainer: {
    width: '100%',
    marginTop: 16,
  },
  completenessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  completenessLabel: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  completenessValue: {
    fontSize: Theme.fontSize.sm,
    color: Colors.primary,
    fontWeight: Theme.fontWeight.bold,
  },
  completenessBar: {
    height: 6,
    backgroundColor: Colors.bgCard,
    borderRadius: 3,
    overflow: 'hidden',
  },
  completenessFill: {
    height: '100%',
    borderRadius: 3,
  },
  completenessHint: {
    fontSize: Theme.fontSize.xs,
    color: Colors.textMuted,
    marginTop: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    marginHorizontal: Theme.spacing.lg,
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.lg,
    paddingVertical: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  statLabel: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  menuContainer: {
    marginHorizontal: Theme.spacing.lg,
    gap: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuInfo: {
    flex: 1,
  },
  menuTitle: {
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.white,
  },
  menuSubtitle: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginTop: 1,
  },
  notificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: Theme.spacing.lg,
    gap: 14,
    marginTop: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    marginHorizontal: Theme.spacing.lg,
    paddingVertical: 14,
    backgroundColor: 'rgba(255,23,68,0.1)',
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,23,68,0.2)',
  },
  logoutText: {
    color: Colors.error,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semiBold,
  },
  version: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    marginTop: 20,
  },
});

export default ProfileScreen;
