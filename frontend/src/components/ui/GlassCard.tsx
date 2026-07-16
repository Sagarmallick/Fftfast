import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  tint?: 'dark' | 'light' | 'default';
}

/**
 * GlassCard - A premium frosted glass container with a subtle reflection border.
 */
export function GlassCard({
  children,
  className,
  intensity = 30,
  tint = 'dark',
  ...props
}: GlassCardProps) {
  return (
    <View
      className={`overflow-hidden rounded-none border-[0.5px] border-white/10 relative ${className || ''}`}
      {...props}
    >
      {/* Dynamic reflection radial gradient overlay */}
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.04)', 'rgba(255, 255, 255, 0)']}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 0.9, y: 0.9 }}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Frosted Glass Blur overlay */}
      <BlurView
        intensity={intensity}
        tint={tint}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Content wrapper with base padding */}
      <View className="p-5 relative z-10">
        {children}
      </View>
    </View>
  );
}
