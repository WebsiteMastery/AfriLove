import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';

const ProfilePhoto = ({
  uri,
  size = 100,
  showBorder = true,
  isOnline = false,
  onPress,
  editable = false,
}) => {
  const borderWidth = showBorder ? 3 : 0;

  const content = (
    <View style={[styles.container, { width: size, height: size }]}>
      {showBorder ? (
        <LinearGradient
          colors={Colors.gradientPrimary}
          style={[
            styles.borderGradient,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          <View
            style={[
              styles.innerContainer,
              {
                width: size - borderWidth * 2,
                height: size - borderWidth * 2,
                borderRadius: (size - borderWidth * 2) / 2,
              },
            ]}
          >
            {uri ? (
              <Image
                source={{ uri }}
                style={[
                  styles.image,
                  {
                    width: size - borderWidth * 2 - 4,
                    height: size - borderWidth * 2 - 4,
                    borderRadius: (size - borderWidth * 2 - 4) / 2,
                  },
                ]}
              />
            ) : (
              <Ionicons name="person" size={size * 0.4} color={Colors.textMuted} />
            )}
          </View>
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.noBorderContainer,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          {uri ? (
            <Image
              source={{ uri }}
              style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
            />
          ) : (
            <Ionicons name="person" size={size * 0.4} color={Colors.textMuted} />
          )}
        </View>
      )}

      {isOnline && (
        <View
          style={[
            styles.onlineIndicator,
            {
              width: size * 0.2,
              height: size * 0.2,
              borderRadius: size * 0.1,
              right: size * 0.05,
              bottom: size * 0.05,
            },
          ]}
        />
      )}

      {editable && (
        <View style={[styles.editBadge, { right: -2, bottom: -2 }]}>
          <Ionicons name="camera" size={14} color={Colors.white} />
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  borderGradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerContainer: {
    backgroundColor: Colors.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noBorderContainer: {
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    resizeMode: 'cover',
  },
  onlineIndicator: {
    position: 'absolute',
    backgroundColor: Colors.online,
    borderWidth: 2,
    borderColor: Colors.bgDark,
  },
  editBadge: {
    position: 'absolute',
    backgroundColor: Colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.bgDark,
  },
});

export default ProfilePhoto;
