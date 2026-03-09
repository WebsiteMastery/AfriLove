import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/colors';
import Theme from '../../constants/theme';
import GradientButton from '../../components/GradientButton';

const { width, height } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const heartBeat = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Heart beat animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(heartBeat, {
          toValue: 1.15,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(heartBeat, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0D0D1A', '#1A0A2E', '#2D1B4E']}
        style={styles.background}
      >
        {/* Decorative circles */}
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />
        <View style={styles.decorCircle3} />

        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Logo area */}
          <Animated.View
            style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}
          >
            <LinearGradient
              colors={Colors.gradientPrimary}
              style={styles.logoCircle}
            >
              <Animated.View style={{ transform: [{ scale: heartBeat }] }}>
                <Ionicons name="heart" size={50} color={Colors.white} />
              </Animated.View>
            </LinearGradient>

            <Text style={styles.appName}>AfriLove</Text>
            <Text style={styles.tagline}>L'amour sans frontieres</Text>
          </Animated.View>

          {/* Features */}
          <View style={styles.featuresContainer}>
            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name="globe-outline" size={22} color={Colors.primary} />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>26 Pays Francophones</Text>
                <Text style={styles.featureDesc}>
                  Connectez-vous avec l'Afrique francophone
                </Text>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name="heart-outline" size={22} color={Colors.secondary} />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Matching Intelligent</Text>
                <Text style={styles.featureDesc}>
                  Trouvez votre partenaire par pays et affinites
                </Text>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name="shield-checkmark-outline" size={22} color={Colors.success} />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Profils Verifies</Text>
                <Text style={styles.featureDesc}>
                  Securite et authenticite garanties
                </Text>
              </View>
            </View>
          </View>

          {/* CTA Buttons */}
          <View style={styles.buttonsContainer}>
            <GradientButton
              title="Commencer"
              onPress={() => navigation.navigate('Register')}
              colors={Colors.gradientPrimary}
              icon={<Ionicons name="sparkles" size={20} color={Colors.white} />}
            />

            <GradientButton
              title="J'ai deja un compte"
              onPress={() => navigation.navigate('Login')}
              colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
              style={{ marginTop: 12 }}
            />
          </View>

          <Text style={styles.termsText}>
            En continuant, vous acceptez nos Conditions d'utilisation et notre Politique de confidentialite
          </Text>
        </Animated.View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    overflow: 'hidden',
  },
  decorCircle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(233, 30, 99, 0.08)',
    top: -50,
    right: -80,
  },
  decorCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 109, 0, 0.06)',
    top: height * 0.3,
    left: -60,
  },
  decorCircle3: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(233, 30, 99, 0.05)',
    bottom: -30,
    right: -40,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Theme.spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    ...Theme.shadow.glow,
  },
  appName: {
    fontSize: Theme.fontSize.hero,
    fontWeight: Theme.fontWeight.extraBold,
    color: Colors.white,
    marginTop: 16,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: Theme.fontSize.lg,
    color: Colors.textSecondary,
    marginTop: 4,
    fontStyle: 'italic',
  },
  featuresContainer: {
    marginBottom: 40,
    gap: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.white,
  },
  featureDesc: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  buttonsContainer: {
    marginBottom: 20,
  },
  termsText: {
    fontSize: Theme.fontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 20,
  },
});

export default WelcomeScreen;
