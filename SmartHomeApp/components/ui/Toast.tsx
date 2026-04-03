import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, useColorScheme, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/theme';

export interface ToastProps {
  message: string;
  type?: 'success' | 'warning' | 'error' | 'info';
  onHide?: () => void;
  visible: boolean;
}

const { width } = Dimensions.get('window');

export const Toast: React.FC<ToastProps> = ({ message, type = 'info', onHide, visible }) => {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const colorScheme = useColorScheme() ?? 'dark';
  const theme = Colors[colorScheme];

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 50,
          useNativeDriver: true,
          tension: 60,
          friction: 8,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      const timer = setTimeout(() => {
        hide();
      }, 4000); // hide after 4 sec

      return () => clearTimeout(timer);
    } else {
      hide();
    }
  }, [visible]);

  const hide = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished && onHide) {
        onHide();
      }
    });
  };

  let bgColor = theme.card;
  let iconColor = theme.tint;
  let iconName: keyof typeof Ionicons.glyphMap = 'information-circle';

  if (type === 'warning') {
    bgColor = '#332b00';
    iconColor = theme.warning;
    iconName = 'warning';
  } else if (type === 'error') {
    bgColor = '#330000';
    iconColor = theme.error;
    iconName = 'alert-circle';
  } else if (type === 'success') {
    iconColor = theme.success;
    iconName = 'checkmark-circle';
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          borderColor: iconColor,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Ionicons name={iconName} size={24} color={iconColor} style={styles.icon} />
      <Text style={[styles.message, { color: theme.text }]}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    width: width - 40,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  icon: {
    marginRight: 12,
  },
  message: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
});
