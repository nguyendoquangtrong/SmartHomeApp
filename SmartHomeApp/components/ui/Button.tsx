import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { Colors } from '../../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const theme = Colors.light;

  let backgroundColor = theme.tint;
  let textColor = '#FFFFFF';        // Always white on filled buttons
  let borderColor = 'transparent';
  let shadowColor = theme.tint;

  if (variant === 'secondary') {
    backgroundColor = theme.card;
    textColor = theme.text;         // Near-black on white card
    shadowColor = '#000';
  } else if (variant === 'outline') {
    backgroundColor = 'transparent';
    textColor = theme.tint;
    borderColor = theme.tint;
    shadowColor = 'transparent';
  } else if (variant === 'danger') {
    backgroundColor = theme.error;
    textColor = '#FFFFFF';
    shadowColor = theme.error;
  }

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor, borderColor, borderWidth: variant === 'outline' ? 1.5 : 0 },
        { shadowColor, shadowOpacity: variant === 'outline' ? 0 : 0.25 },
        disabled && { opacity: 0.5 },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.8}
    >
      {isLoading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
