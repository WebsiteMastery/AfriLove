import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/colors';
import Theme from '../constants/theme';

const GradientButton = ({
  title,
  onPress,
  style,
  textStyle,
  colors = Colors.gradientPrimary,
  disabled = false,
  loading = false,
  icon = null,
  size = 'large',
}) => {
  const buttonHeight = size === 'large' ? 56 : size === 'medium' ? 48 : 40;
  const fontSize = size === 'large' ? Theme.fontSize.lg : size === 'medium' ? Theme.fontSize.md : Theme.fontSize.sm;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[styles.container, { opacity: disabled ? 0.5 : 1 }, style]}
    >
      <LinearGradient
        colors={disabled ? ['#555', '#333'] : colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.gradient, { height: buttonHeight }]}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} size="small" />
        ) : (
          <>
            {icon}
            <Text style={[styles.text, { fontSize }, textStyle]}>{title}</Text>
          </>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: Theme.borderRadius.xl,
    overflow: 'hidden',
    ...Theme.shadow.md,
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.xl,
    gap: 8,
  },
  text: {
    color: Colors.white,
    fontWeight: Theme.fontWeight.bold,
    letterSpacing: 0.5,
  },
});

export default GradientButton;
