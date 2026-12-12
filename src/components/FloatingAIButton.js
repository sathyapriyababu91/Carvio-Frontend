import React from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

const isWeb = Platform.OS === 'web';

export default function FloatingAIButton({ onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.button, pressed && s.pressed]}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Open CARVIO AI assistant"
    >
      <Text style={s.icon}>✨</Text>
      <Text style={s.text}>AI</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 8,
    bottom: 12,
    zIndex: 999,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#5B2A86',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    ...(isWeb
      ? {
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(91,42,134,0.30)',
          backgroundImage: 'linear-gradient(120deg,#6D36A0,#A566D3)',
        }
      : {
          elevation: 6,
          shadowColor: '#5B2A86',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        }),
  },
  icon: { fontSize: 15, lineHeight: 18 },
  text: {
    color: '#FFFFFF',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  pressed: { opacity: 0.88, transform: [{ scale: 0.95 }] },
});