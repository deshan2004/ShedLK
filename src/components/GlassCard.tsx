import React from 'react';
import { Platform, View, type ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

interface GlassCardProps extends ViewProps {
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  children: React.ReactNode;
}

export function GlassCard({
  intensity = 55,
  tint = 'light',
  className = '',
  style,
  children,
  ...rest
}: GlassCardProps) {
  return (
    <View
      className={`overflow-hidden rounded-2xl border border-white/60 shadow-lg ${className}`}
      style={[
        {
          backgroundColor:
            Platform.OS === 'android'
              ? 'rgba(255, 255, 255, 0.88)'
              : 'rgba(255, 255, 255, 0.68)',
        },
        style,
      ]}
      {...rest}
    >
      <BlurView
        intensity={intensity}
        tint={tint}
        style={{ width: '100%' }}
      >
        {children}
      </BlurView>
    </View>
  );
}
