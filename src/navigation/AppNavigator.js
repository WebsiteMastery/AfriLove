import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import ProfileSetupScreen from '../screens/onboarding/ProfileSetupScreen';
import CountryPreferenceScreen from '../screens/onboarding/CountryPreferenceScreen';
import Colors from '../constants/colors';

const Stack = createNativeStackNavigator();

const LoadingScreen = () => (
  <LinearGradient colors={Colors.gradientDark} style={styles.loading}>
    <ActivityIndicator size="large" color={Colors.primary} />
  </LinearGradient>
);

const AppNavigator = () => {
  const { isAuthenticated, userProfile, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  const needsProfileSetup = isAuthenticated && userProfile && !userProfile.profileComplete;
  const needsPreferences =
    isAuthenticated &&
    userProfile &&
    userProfile.profileComplete &&
    (!userProfile.preferredCountries || userProfile.preferredCountries.length === 0);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : needsProfileSetup ? (
          <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        ) : needsPreferences ? (
          <Stack.Screen name="CountryPreferenceSetup" component={CountryPreferenceScreen} />
        ) : (
          <Stack.Screen name="Main" component={MainNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AppNavigator;
