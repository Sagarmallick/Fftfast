import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

interface RadialGlowBackgroundProps {
  children: React.ReactNode;
  className?: string;
}

const { width, height } = Dimensions.get('window');

/**
 * RadialGlowBackground - Sets deep black canvas with soft, blurred neon/violet background light fields.
 */
export function RadialGlowBackground({ children, className, ...props }: RadialGlowBackgroundProps) {
  return (
    <View className={`flex-1 bg-cred-dark relative ${className || ''}`} {...props}>
      {/* ─── Ambient Glow Fields ─── */}
      
      {/* Top Right Neon Green Light field */}
      <View
        style={{
          position: 'absolute',
          top: -height * 0.15,
          right: -width * 0.25,
          width: width * 0.9,
          height: width * 0.9,
          borderRadius: (width * 0.9) / 2,
          overflow: 'hidden',
          opacity: 0.35,
        }}
      >
        <LinearGradient
          colors={['#00FF66', 'rgba(0, 0, 0, 0)']}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Middle Left Electric Violet Light field */}
      <View
        style={{
          position: 'absolute',
          top: height * 0.35,
          left: -width * 0.35,
          width: width * 1.0,
          height: width * 1.0,
          borderRadius: (width * 1.0) / 2,
          overflow: 'hidden',
          opacity: 0.28,
        }}
      >
        <LinearGradient
          colors={['#7C3AED', 'rgba(0, 0, 0, 0)']}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 0, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Volumetric Frosted Filter to turn hard gradients into soft glow spheres */}
      <BlurView
        intensity={90}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />

      {/* ─── Child Content Overlay ─── */}
      <View className="flex-1 relative z-20">
        {children}
      </View>
    </View>
  );
}
