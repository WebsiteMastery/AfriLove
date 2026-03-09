import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import GradientButton from '../../components/GradientButton';
import CountryPicker from '../../components/CountryPicker';
import { useAuth } from '../../context/AuthContext';
import { updateUserProfile, uploadPhoto, uploadVideo } from '../../services/userService';
import { getCountryById } from '../../constants/countries';

const INTERESTS = [
  'Musique', 'Danse', 'Cuisine', 'Voyage', 'Sport', 'Mode',
  'Cinema', 'Lecture', 'Art', 'Photographie', 'Nature', 'Business',
  'Tech', 'Meditation', 'Yoga', 'Fitness', 'Football', 'Basketball',
  'Afrobeat', 'Culture', 'Politique', 'Religion', 'Famille', 'Education',
];

const EditProfileScreen = ({ navigation }) => {
  const { user, userProfile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [bio, setBio] = useState(userProfile?.bio || '');
  const [age, setAge] = useState(userProfile?.age?.toString() || '');
  const [city, setCity] = useState(userProfile?.city || '');
  const [profession, setProfession] = useState(userProfile?.profession || '');
  const [country, setCountry] = useState(userProfile?.country || null);
  const [interests, setInterests] = useState(userProfile?.interests || []);
  const [photos, setPhotos] = useState(() => {
    const existing = userProfile?.photos || [];
    const padded = [...existing];
    while (padded.length < 6) padded.push(null);
    return padded;
  });

  const selectedCountry = country ? getCountryById(country) : null;

  const handlePickPhoto = async (index) => {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permResult.granted) {
      Alert.alert('Permission requise', 'Acces a la galerie requis');
      return;
    }

    Alert.alert('Ajouter un media', 'Choisissez une option', [
      {
        text: 'Photo depuis la galerie',
        onPress: async () => {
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
        },
      },
      {
        text: 'Video depuis la galerie',
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Videos,
            allowsEditing: true,
            quality: 0.7,
            videoMaxDuration: 30,
          });
          if (!result.canceled && result.assets[0]) {
            // Store video URI for upload
            const newPhotos = [...photos];
            newPhotos[index] = result.assets[0].uri;
            setPhotos(newPhotos);
          }
        },
      },
      {
        text: 'Prendre une photo',
        onPress: async () => {
          const camPerm = await ImagePicker.requestCameraPermissionsAsync();
          if (!camPerm.granted) return;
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
        },
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  const toggleInterest = (interest) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter((i) => i !== interest));
    } else if (interests.length < 10) {
      setInterests([...interests, interest]);
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert('', 'Le prenom est requis');
      return;
    }

    setLoading(true);
    try {
      // Upload new photos
      const uploadedPhotos = [];
      for (let i = 0; i < photos.length; i++) {
        if (photos[i]) {
          if (photos[i].startsWith('http')) {
            // Already uploaded
            uploadedPhotos.push(photos[i]);
          } else {
            // New local photo to upload
            const result = await uploadPhoto(user.uid, photos[i], i);
            if (result.success) {
              uploadedPhotos.push(result.url);
            }
          }
        }
      }

      await updateUserProfile(user.uid, {
        displayName: displayName.trim(),
        bio: bio.trim(),
        age: parseInt(age) || null,
        city: city.trim(),
        profession: profession.trim(),
        country,
        interests,
        photos: uploadedPhotos,
        photoURL: uploadedPhotos[0] || null,
      });

      await refreshProfile();
      Alert.alert('Succes', 'Profil mis a jour !');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sauvegarder');
    }
    setLoading(false);
  };

  return (
    <LinearGradient colors={Colors.gradientDark} style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Modifier le profil</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Photos grid */}
        <Text style={styles.sectionTitle}>Photos & Videos</Text>
        <View style={styles.photosGrid}>
          {photos.map((photo, index) => (
            <TouchableOpacity
              key={index}
              style={styles.photoSlot}
              onPress={() => handlePickPhoto(index)}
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
                  <Ionicons name="add" size={28} color={Colors.textMuted} />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Basic info */}
        <Text style={styles.sectionTitle}>Informations</Text>

        <Text style={styles.label}>Prenom</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Votre prenom"
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        <Text style={styles.label}>Age</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={age}
            onChangeText={setAge}
            placeholder="Votre age"
            placeholderTextColor={Colors.textMuted}
            keyboardType="number-pad"
            maxLength={2}
          />
        </View>

        <Text style={styles.label}>Bio</Text>
        <View style={[styles.inputWrapper, { height: 100, alignItems: 'flex-start', paddingTop: 12 }]}>
          <TextInput
            style={[styles.input, { textAlignVertical: 'top', height: 80 }]}
            value={bio}
            onChangeText={setBio}
            placeholder="Decrivez-vous..."
            placeholderTextColor={Colors.textMuted}
            multiline
            maxLength={300}
          />
        </View>
        <Text style={styles.charCount}>{bio.length}/300</Text>

        <Text style={styles.label}>Ville</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="Votre ville"
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        <Text style={styles.label}>Profession</Text>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={profession}
            onChangeText={setProfession}
            placeholder="Votre profession"
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        {/* Country */}
        <Text style={styles.label}>Pays</Text>
        <TouchableOpacity
          style={styles.countrySelector}
          onPress={() => setShowCountryPicker(true)}
        >
          {selectedCountry ? (
            <View style={styles.countryRow}>
              <Text style={styles.flag}>{selectedCountry.flag}</Text>
              <Text style={styles.countryName}>{selectedCountry.name}</Text>
            </View>
          ) : (
            <Text style={styles.placeholderText}>Choisir un pays</Text>
          )}
          <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
        </TouchableOpacity>

        <CountryPicker
          visible={showCountryPicker}
          onClose={() => setShowCountryPicker(false)}
          onSelect={(id) => setCountry(id)}
          selectedCountries={country}
        />

        {/* Interests */}
        <Text style={styles.sectionTitle}>Centres d'interet ({interests.length}/10)</Text>
        <View style={styles.interestsGrid}>
          {INTERESTS.map((interest) => (
            <TouchableOpacity
              key={interest}
              style={[
                styles.interestChip,
                interests.includes(interest) && styles.interestChipActive,
              ]}
              onPress={() => toggleInterest(interest)}
            >
              <Text
                style={[
                  styles.interestText,
                  interests.includes(interest) && styles.interestTextActive,
                ]}
              >
                {interest}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Save button */}
        <GradientButton
          title="Sauvegarder"
          onPress={handleSave}
          loading={loading}
          colors={Colors.gradientPrimary}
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
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: 56,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  sectionTitle: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
    marginTop: 24,
    marginBottom: 12,
  },
  label: {
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.textSecondary,
    marginTop: 14,
    marginBottom: 6,
  },
  inputWrapper: {
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.md,
    height: 50,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  input: {
    color: Colors.white,
    fontSize: Theme.fontSize.md,
  },
  charCount: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    textAlign: 'right',
    marginTop: 4,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoSlot: {
    width: (Theme.screenWidth - Theme.spacing.lg * 2 - 16) / 3,
    height: (Theme.screenWidth - Theme.spacing.lg * 2 - 16) / 3 * 1.3,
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
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bgCard,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.md,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flag: {
    fontSize: 22,
  },
  countryName: {
    fontSize: Theme.fontSize.md,
    color: Colors.white,
  },
  placeholderText: {
    fontSize: Theme.fontSize.md,
    color: Colors.textMuted,
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  interestChipActive: {
    backgroundColor: 'rgba(233, 30, 99, 0.2)',
    borderColor: Colors.primary,
  },
  interestText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
  },
  interestTextActive: {
    color: Colors.primary,
  },
});

export default EditProfileScreen;
