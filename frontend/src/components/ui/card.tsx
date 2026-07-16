import * as React from 'react';
import { View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './text';
import { cn } from '../../lib/utils';

export interface CardProps extends React.ComponentPropsWithoutRef<typeof View> {
  glow?: 'lime' | 'violet' | 'coral' | 'platinum' | 'gold' | 'default';
}

/**
 * Card - Upgraded Glassmorphic Card supporting ambient glow backplates and neon border tints.
 */
const Card = React.forwardRef<View, CardProps>(
  ({ className, children, glow = 'default', ...props }, ref) => {
    const getGlowColors = () => {
      switch (glow) {
        case 'lime':
          return ['rgba(0, 255, 102, 0.08)', 'rgba(0, 255, 102, 0.01)', 'transparent'];
        case 'violet':
          return ['rgba(124, 58, 237, 0.1)', 'rgba(124, 58, 237, 0.01)', 'transparent'];
        case 'coral':
          return ['rgba(255, 77, 77, 0.1)', 'rgba(255, 77, 77, 0.01)', 'transparent'];
        case 'platinum':
          return ['rgba(228, 228, 231, 0.08)', 'rgba(228, 228, 231, 0.01)', 'transparent'];
        case 'gold':
          return ['rgba(255, 179, 0, 0.1)', 'rgba(255, 179, 0, 0.01)', 'transparent'];
        default:
          return null;
      }
    };

    const getGlowBorder = () => {
      switch (glow) {
        case 'lime':
          return 'border-[#00FF66]/30';
        case 'violet':
          return 'border-[#7C3AED]/30';
        case 'coral':
          return 'border-[#FF4D4D]/30';
        case 'platinum':
          return 'border-[#E4E4E7]/30';
        case 'gold':
          return 'border-[#ffb300]/30';
        default:
          return 'border-white/10';
      }
    };

    const glowColors = getGlowColors();
    const glowBorder = getGlowBorder();

    return (
      <View
        ref={ref}
        className={cn(
          'overflow-hidden rounded-none border-[0.5px] relative bg-black/20 shadow-2xl shadow-black',
          glowBorder,
          className
        )}
        {...props}
      >
        {/* Subtle linear reflection gradient */}
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.04)', 'rgba(255, 255, 255, 0)']}
          start={{ x: 0.1, y: 0.1 }}
          end={{ x: 0.9, y: 0.9 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Ambient neon color tint backplate */}
        {glowColors && (
          <LinearGradient
            colors={glowColors as any}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 0.8, y: 0.8 }}
            style={StyleSheet.absoluteFill}
          />
        )}
        
        {/* Frosted Glass Blur overlay */}
        <BlurView
          intensity={30}
          tint="dark"
          style={StyleSheet.absoluteFill}
        />
        
        {/* Inner Content layer */}
        <View className="p-5 relative z-10">
          {children}
        </View>
      </View>
    );
  }
);
Card.displayName = 'Card';

const CardHeader = React.forwardRef<View, React.ComponentPropsWithoutRef<typeof View>>(
  ({ className, ...props }, ref) => (
    <View ref={ref} className={cn('flex flex-col space-y-1 pb-3 border-b border-white/10 mb-4', className)} {...props} />
  )
);
CardHeader.displayName = 'CardHeader';

const CardTitle = React.forwardRef<any, React.ComponentPropsWithoutRef<typeof Text>>(
  ({ className, ...props }, ref) => (
    <Text
      ref={ref}
      className={cn('text-lg font-serif font-bold tracking-widest text-[#fafafa] uppercase', className)}
      {...props}
    />
  )
);
CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef<any, React.ComponentPropsWithoutRef<typeof Text>>(
  ({ className, ...props }, ref) => (
    <Text ref={ref} className={cn('text-xs text-[#8a8a93] uppercase tracking-wider', className)} {...props} />
  )
);
CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef<View, React.ComponentPropsWithoutRef<typeof View>>(
  ({ className, ...props }, ref) => (
    <View ref={ref} className={cn('pt-1', className)} {...props} />
  )
);
CardContent.displayName = 'CardContent';

const CardFooter = React.forwardRef<View, React.ComponentPropsWithoutRef<typeof View>>(
  ({ className, ...props }, ref) => (
    <View ref={ref} className={cn('flex flex-row items-center pt-4 border-t border-white/10 mt-4', className)} {...props} />
  )
);
CardFooter.displayName = 'CardFooter';

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
