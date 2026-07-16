import React from 'react';
import { TouchableOpacity, ActivityIndicator, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Text } from './text';
import { cn } from '../../lib/utils';

interface NeonButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'lime' | 'platinum' | 'violet' | 'coral';
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(TouchableOpacity);

/**
 * NeonButton - A bold, active CTA trigger mimicking CRED's button design.
 */
export function NeonButton({
  children,
  onPress,
  variant = 'lime',
  loading = false,
  disabled = false,
  className,
  ...props
}: NeonButtonProps) {
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    if (disabled || loading) return;
    scale.value = withSpring(0.96, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const getColors = () => {
    switch (variant) {
      case 'lime':
        return {
          bg: 'bg-cred-lime',
          border: 'border-cred-lime',
          text: 'text-black font-black',
          shadow: '#00FF66',
        };
      case 'platinum':
        return {
          bg: 'bg-cred-platinum',
          border: 'border-cred-platinum',
          text: 'text-black font-black',
          shadow: '#E4E4E7',
        };
      case 'violet':
        return {
          bg: 'bg-[#7C3AED]', // electric violet
          border: 'border-[#7C3AED]',
          text: 'text-white font-black',
          shadow: '#7C3AED',
        };
      case 'coral':
        return {
          bg: 'bg-cred-coral',
          border: 'border-cred-coral',
          text: 'text-white font-black',
          shadow: '#FF4D4D',
        };
      default:
        return {
          bg: 'bg-cred-lime',
          border: 'border-cred-lime',
          text: 'text-black font-black',
          shadow: '#00FF66',
        };
    }
  };

  const colors = getColors();

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.9}
      disabled={disabled || loading}
      style={[
        animatedStyle,
        {
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 10,
          elevation: 6,
        },
      ]}
      className={cn(
        'w-full h-14 rounded-none border items-center justify-center flex-row',
        colors.bg,
        colors.border,
        disabled && 'opacity-40',
        className
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'lime' || variant === 'platinum' ? '#000000' : '#ffffff'} />
      ) : (
        <Text
          className={cn(
            'text-xs tracking-[0.25em] uppercase text-center',
            colors.text
          )}
        >
          {children}
        </Text>
      )}
    </AnimatedPressable>
  );
}
