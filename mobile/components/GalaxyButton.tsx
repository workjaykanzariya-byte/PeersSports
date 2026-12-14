import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface GalaxyButtonRNProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}

export function GalaxyButton({ title, onPress, disabled, style }: GalaxyButtonRNProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
      style={[styles.wrapper, disabled && styles.disabled, style]}
    >
      <LinearGradient
        colors={['#1D4ED8', '#E11D48']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <Text style={styles.text}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: { borderRadius: 9999, overflow: 'hidden' },
  disabled: { opacity: 0.5 },
  gradient: { paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center' },
  text: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
