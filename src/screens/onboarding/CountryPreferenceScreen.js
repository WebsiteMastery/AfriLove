import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import GradientButton from '../../components/GradientButton';
import CountryPicker from '../../components/CountryPicker';
import { useAuth } from '../../context/AuthContext';
import { updateUserProfile } from '../../services/userService';
import { getCountryById } from '../../constants/countries';

const GENDER_PREFERENCES = [
  { id: 'homme', label: 'Homme', icon: 'male' },
  { id: 'femme', label: 'Femme', icon: 'female' },
  { id: 'all', label: 'Tous', icon: 'people' },
];

const CountryPreferenceScreen = ({ navigation }) => {
  const { user, refreshProfile } = useAuth();
  const [preferredGender, setPreferredGender] = useState(null);
  const [preferredCountries, setPreferredCountries] = useState([]);
  const [ageRange, setAgeRange] = useState([18, 50]);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!preferredGender) {
      Alert.alert('', 'Selectionnez le genre recherche');
      return;
    }
    if (preferredCountries.length === 0) {
      Alert.alert('', 'Selectionnez au moins un pays prefere');
      return;
    }

    setLoading(true);
    const result = await updateUserProfile(user.uid, {
      preferredGender,
      preferredCountries,
      preferredAgeMin: ageRange[0],
      preferredAgeMax: ageRange[1],
    });
    setLoading(false);

    if (result.success) {
      await refreshProfile();
    } else {
      Alert.alert('Erreur', 'Impossible de sauvegarder les preferences');
    }
  };

  return (
    <LinearGradient colors={Colors.gradientDark} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Vos preferences</Text>
        <Text style={styles.subtitle}>
          Qui cherchez-vous ? Personnalisez votre recherche
        </Text>

        {/* Gender preference */}
        <Text style={styles.sectionTitle}>Je recherche</Text>
        <View style={styles.genderContainer}>
          {GENDER_PREFERENCES.map((g) => (
            <TouchableOpacity
              key={g.id}
              style={[
                styles.genderCard,
                preferredGender === g.id && styles.genderCardActive,
              ]}
              onPress={() => setPreferredGender(g.id)}
            >
              <Ionicons
                name={g.icon}
                size={28}
                color={preferredGender === g.id ? Colors.primary : Colors.textMuted}
              />
              <Text
                style={[
                  styles.genderLabel,
                  preferredGender === g.id && styles.genderLabelActive,
                ]}
              >
                {g.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Age range */}
        <Text style={styles.sectionTitle}>
          Tranche d'age: {ageRange[0]} - {ageRange[1]} ans
        </Text>
        <View style={styles.ageContainer}>
          <Text style={styles.ageLabel}>Min: {ageRange[0]}</Text>
          <View style={styles.sliderWrapper}>
            <Text style={styles.sliderLabel}>18</Text>
            <View style={styles.sliderContainer} />
            <Text style={styles.sliderLabel}>60+</Text>
          </View>
          <Text style={styles.ageLabel}>Max: {ageRange[1]}</Text>
        </View>

        {/* Country preferences */}
        <Text style={styles.sectionTitle}>
          Pays preferes ({preferredCountries.length} selectionnes)
        </Text>
        <Text style={styles.sectionSubtitle}>
          Choisissez les pays de vos partenaires potentiels
        </Text>

        <TouchableOpacity
          style={styles.countrySelectorButton}
          onPress={() => setShowCountryPicker(true)}
        >
          <Ionicons name="globe-outline" size={24} color={Colors.primary} />
          <Text style={styles.countrySelectorText}>Selectionner des pays</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
        </TouchableOpacity>

        {/* Selected countries preview */}
        {preferredCountries.length > 0 && (
          <View style={styles.selectedCountries}>
            {preferredCountries.map((countryId) => {
              const c = getCountryById(countryId);
              if (!c) return null;
              return (
                <View key={countryId} style={styles.countryTag}>
                  <Text style={styles.countryTagFlag}>{c.flag}</Text>
                  <Text style={styles.countryTagName}>{c.name}</Text>
                  <TouchableOpacity
                    onPress={() =>
                      setPreferredCountries(
                        preferredCountries.filter((id) => id !== countryId)
                      )
                    }
                  >
                    <Ionicons name="close" size={16} color={Colors.textMuted} />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        <CountryPicker
          visible={showCountryPicker}
          onClose={() => setShowCountryPicker(false)}
          onSelect={setPreferredCountries}
          selectedCountries={preferredCountries}
          multiSelect
          title="Pays preferes"
        />

        {/* Save button */}
        <GradientButton
          title="Commencer a decouvrir"
          onPress={handleSave}
          loading={loading}
          colors={Colors.gradientPrimary}
          icon={<Ionicons name="heart" size={20} color={Colors.white} />}
          style={{ marginTop: 30 }}
        />
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Theme.spacing.xl,
    paddingTop: 60,
    paddingBottom: 40,
  },
  title: {
    fontSize: Theme.fontSize.title,
    fontWeight: Theme.fontWeight.extraBold,
    color: Colors.white,
  },
  subtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginTop: 8,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionSubtitle: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginBottom: 12,
    marginTop: -8,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  genderCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    gap: 6,
  },
  genderCardActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(233, 30, 99, 0.1)',
  },
  genderLabel: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.textMuted,
  },
  genderLabelActive: {
    color: Colors.primary,
  },
  ageContainer: {
    gap: 12,
  },
  ageLabel: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textSecondary,
  },
  sliderWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sliderContainer: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.bgCard,
    borderRadius: 2,
  },
  sliderLabel: {
    fontSize: Theme.fontSize.xs,
    color: Colors.textMuted,
  },
  countrySelectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  countrySelectorText: {
    flex: 1,
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
  },
  selectedCountries: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  countryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(233, 30, 99, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(233, 30, 99, 0.3)',
    gap: 6,
  },
  countryTagFlag: {
    fontSize: 18,
  },
  countryTagName: {
    fontSize: Theme.fontSize.sm,
    color: Colors.white,
    fontWeight: Theme.fontWeight.medium,
  },
});

export default CountryPreferenceScreen;
