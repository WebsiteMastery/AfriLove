import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import GradientButton from '../../components/GradientButton';
import CountryPicker from '../../components/CountryPicker';
import { useAuth } from '../../context/AuthContext';
import { updateUserProfile, uploadPhoto } from '../../services/userService';
import { getCountryById } from '../../constants/countries';

const INTERESTS = [
  'Musique', 'Danse', 'Cuisine', 'Voyage', 'Sport', 'Mode',
  'Cinema', 'Lecture', 'Art', 'Photographie', 'Nature', 'Business',
  'Tech', 'Meditation', 'Yoga', 'Fitness', 'Football', 'Basketball',
  'Afrobeat', 'Culture', 'Politique', 'Religion', 'Famille', 'Education',
];

const GENDERS = [
  { id: 'homme', label: 'Homme', icon: 'male' },
  { id: 'femme', label: 'Femme', icon: 'female' },
];

const ProfileSetupScreen = ({ navigation }) => {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1: Basic info
  const [gender, setGender] = useState(null);
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [profession, setProfession] = useState('');

  // Step 2: Country
  const [country, setCountry] = useState(null);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  // Step 3: Bio & interests
  const [bio, setBio] = useState('');
  const [selectedInterests, setSelectedInterests] = useState([]);

  // Step 4: Photos
  const [photos, setPhotos] = useState([null, null, null, null, null, null]);

  const totalSteps = 4;

  const pickImage = async (index) => {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permResult.granted) {
      Alert.alert('Permission requise', 'Nous avons besoin d\'acceder a vos photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const newPhotos = [...photos];
      newPhotos[index] = result.assets[0].uri;
      setPhotos(newPhotos);
    }
  };

  const takePhoto = async (index) => {
    const permResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permResult.granted) {
      Alert.alert('Permission requise', 'Nous avons besoin d\'acceder a votre camera');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const newPhotos = [...photos];
      newPhotos[index] = result.assets[0].uri;
      setPhotos(newPhotos);
    }
  };

  const showPhotoOptions = (index) => {
    Alert.alert(
      'Ajouter une photo',
      'Choisissez une option',
      [
        { text: 'Camera', onPress: () => takePhoto(index) },
        { text: 'Galerie', onPress: () => pickImage(index) },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const validateStep = () => {
    switch (step) {
      case 1:
        if (!gender) { Alert.alert('', 'Selectionnez votre genre'); return false; }
        if (!age || parseInt(age) < 18 || parseInt(age) > 99) {
          Alert.alert('', 'Entrez un age valide (18-99)');
          return false;
        }
        return true;
      case 2:
        if (!country) { Alert.alert('', 'Selectionnez votre pays'); return false; }
        return true;
      case 3:
        if (selectedInterests.length < 3) {
          Alert.alert('', 'Selectionnez au moins 3 centres d\'interet');
          return false;
        }
        return true;
      case 4:
        if (!photos[0]) {
          Alert.alert('', 'Ajoutez au moins une photo');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleSaveProfile();
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      // Upload photos
      const uploadedPhotos = [];
      for (let i = 0; i < photos.length; i++) {
        if (photos[i]) {
          const result = await uploadPhoto(user.uid, photos[i], i);
          if (result.success) {
            uploadedPhotos.push(result.url);
          }
        }
      }

      // Update profile
      await updateUserProfile(user.uid, {
        gender,
        age: parseInt(age),
        city: city.trim(),
        profession: profession.trim(),
        country,
        bio: bio.trim(),
        interests: selectedInterests,
        photos: uploadedPhotos,
        photoURL: uploadedPhotos[0] || null,
        profileComplete: true,
      });

      await refreshProfile();
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sauvegarder le profil. Reessayez.');
    }
    setLoading(false);
  };

  const toggleInterest = (interest) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else if (selectedInterests.length < 10) {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const selectedCountry = country ? getCountryById(country) : null;

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Parlez-nous de vous</Text>
            <Text style={styles.stepSubtitle}>Informations de base</Text>

            {/* Gender selection */}
            <Text style={styles.label}>Vous etes</Text>
            <View style={styles.genderContainer}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.genderCard, gender === g.id && styles.genderCardActive]}
                  onPress={() => setGender(g.id)}
                >
                  <Ionicons
                    name={g.icon}
                    size={32}
                    color={gender === g.id ? Colors.primary : Colors.textMuted}
                  />
                  <Text style={[styles.genderLabel, gender === g.id && styles.genderLabelActive]}>
                    {g.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Age */}
            <Text style={styles.label}>Age</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="calendar-outline" size={20} color={Colors.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="Votre age"
                placeholderTextColor={Colors.textMuted}
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>

            {/* City */}
            <Text style={styles.label}>Ville (optionnel)</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="location-outline" size={20} color={Colors.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="Votre ville"
                placeholderTextColor={Colors.textMuted}
                value={city}
                onChangeText={setCity}
              />
            </View>

            {/* Profession */}
            <Text style={styles.label}>Profession (optionnel)</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="briefcase-outline" size={20} color={Colors.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="Votre profession"
                placeholderTextColor={Colors.textMuted}
                value={profession}
                onChangeText={setProfession}
              />
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>D'ou venez-vous ?</Text>
            <Text style={styles.stepSubtitle}>Selectionnez votre pays d'origine</Text>

            <TouchableOpacity
              style={styles.countrySelector}
              onPress={() => setShowCountryPicker(true)}
            >
              {selectedCountry ? (
                <View style={styles.selectedCountry}>
                  <Text style={styles.countryFlag}>{selectedCountry.flag}</Text>
                  <View>
                    <Text style={styles.countryName}>{selectedCountry.name}</Text>
                    <Text style={styles.countryRegion}>{selectedCountry.region}</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.placeholderCountry}>
                  <Ionicons name="globe-outline" size={28} color={Colors.textMuted} />
                  <Text style={styles.placeholderText}>Choisir mon pays</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={24} color={Colors.textMuted} />
            </TouchableOpacity>

            <CountryPicker
              visible={showCountryPicker}
              onClose={() => setShowCountryPicker(false)}
              onSelect={(id) => setCountry(id)}
              selectedCountries={country}
            />
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Vos centres d'interet</Text>
            <Text style={styles.stepSubtitle}>
              Choisissez au moins 3 ({selectedInterests.length}/10)
            </Text>

            {/* Bio */}
            <Text style={styles.label}>Bio</Text>
            <View style={[styles.inputWrapper, { height: 100, alignItems: 'flex-start', paddingTop: 12 }]}>
              <TextInput
                style={[styles.input, { textAlignVertical: 'top', height: 80 }]}
                placeholder="Decrivez-vous en quelques mots..."
                placeholderTextColor={Colors.textMuted}
                value={bio}
                onChangeText={setBio}
                multiline
                maxLength={300}
              />
            </View>
            <Text style={styles.charCount}>{bio.length}/300</Text>

            {/* Interests grid */}
            <View style={styles.interestsGrid}>
              {INTERESTS.map((interest) => (
                <TouchableOpacity
                  key={interest}
                  style={[
                    styles.interestChip,
                    selectedInterests.includes(interest) && styles.interestChipActive,
                  ]}
                  onPress={() => toggleInterest(interest)}
                >
                  <Text
                    style={[
                      styles.interestChipText,
                      selectedInterests.includes(interest) && styles.interestChipTextActive,
                    ]}
                  >
                    {interest}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Vos photos</Text>
            <Text style={styles.stepSubtitle}>
              Ajoutez au moins 1 photo (jusqu'a 6)
            </Text>

            <View style={styles.photosGrid}>
              {photos.map((photo, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.photoSlot}
                  onPress={() => showPhotoOptions(index)}
                >
                  {photo ? (
                    <View style={styles.photoFilled}>
                      <Image source={{ uri: photo }} style={styles.photoImage} />
                      <TouchableOpacity
                        style={styles.removePhoto}
                        onPress={() => {
                          const newPhotos = [...photos];
                          newPhotos[index] = null;
                          setPhotos(newPhotos);
                        }}
                      >
                        <Ionicons name="close-circle" size={24} color={Colors.error} />
                      </TouchableOpacity>
                      {index === 0 && (
                        <View style={styles.mainBadge}>
                          <Text style={styles.mainBadgeText}>Principale</Text>
                        </View>
                      )}
                    </View>
                  ) : (
                    <View style={styles.photoEmpty}>
                      <Ionicons
                        name={index === 0 ? 'camera' : 'add'}
                        size={28}
                        color={Colors.textMuted}
                      />
                      {index === 0 && (
                        <Text style={styles.photoAddText}>Photo principale</Text>
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.photoTip}>
              Conseil : Les profils avec 3+ photos recoivent 5x plus de matchs !
            </Text>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <LinearGradient colors={Colors.gradientDark} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <LinearGradient
              colors={Colors.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${(step / totalSteps) * 100}%` }]}
            />
          </View>
          <Text style={styles.progressText}>Etape {step}/{totalSteps}</Text>
        </View>

        {/* Step content */}
        {renderStep()}

        {/* Navigation buttons */}
        <View style={styles.navButtons}>
          {step > 1 && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setStep(step - 1)}
            >
              <Ionicons name="arrow-back" size={24} color={Colors.white} />
            </TouchableOpacity>
          )}
          <View style={styles.nextButtonContainer}>
            <GradientButton
              title={step === totalSteps ? 'Terminer' : 'Suivant'}
              onPress={handleNext}
              loading={loading}
              colors={Colors.gradientPrimary}
              icon={
                step === totalSteps
                  ? <Ionicons name="checkmark" size={20} color={Colors.white} />
                  : <Ionicons name="arrow-forward" size={20} color={Colors.white} />
              }
            />
          </View>
        </View>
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
  progressContainer: {
    marginBottom: 30,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.bgCard,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.sm,
    marginTop: 6,
    textAlign: 'right',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: Theme.fontSize.xxxl,
    fontWeight: Theme.fontWeight.extraBold,
    color: Colors.white,
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: Theme.fontSize.md,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  label: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.textSecondary,
    marginBottom: 8,
    marginTop: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.md,
    height: 56,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
  },
  input: {
    flex: 1,
    color: Colors.white,
    fontSize: Theme.fontSize.md,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    gap: 8,
  },
  genderCardActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(233, 30, 99, 0.1)',
  },
  genderLabel: {
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.textMuted,
  },
  genderLabelActive: {
    color: Colors.primary,
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.lg,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 16,
  },
  selectedCountry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  countryFlag: {
    fontSize: 40,
  },
  countryName: {
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  countryRegion: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  placeholderCountry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  placeholderText: {
    fontSize: Theme.fontSize.lg,
    color: Colors.textMuted,
  },
  charCount: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    textAlign: 'right',
    marginTop: 4,
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  interestChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  interestChipActive: {
    backgroundColor: 'rgba(233, 30, 99, 0.2)',
    borderColor: Colors.primary,
  },
  interestChipText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.medium,
  },
  interestChipTextActive: {
    color: Colors.primary,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  photoSlot: {
    width: (Theme.screenWidth - Theme.spacing.xl * 2 - 20) / 3,
    height: (Theme.screenWidth - Theme.spacing.xl * 2 - 20) / 3 * 1.3,
    borderRadius: Theme.borderRadius.md,
    overflow: 'hidden',
  },
  photoFilled: {
    flex: 1,
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: Theme.borderRadius.md,
  },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  mainBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  mainBadgeText: {
    color: Colors.white,
    fontSize: 9,
    fontWeight: Theme.fontWeight.bold,
  },
  photoEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    gap: 4,
  },
  photoAddText: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  photoTip: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 16,
    fontStyle: 'italic',
  },
  navButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    gap: 12,
  },
  backButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  nextButtonContainer: {
    flex: 1,
  },
});

export default ProfileSetupScreen;
