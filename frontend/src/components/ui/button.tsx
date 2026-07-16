import * as React from 'react';
import { Pressable, ActivityIndicator, GestureResponderEvent, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'active:opacity-90 flex-row items-center justify-center rounded-none py-3 px-4 focus:outline-none border',
  {
    variants: {
      variant: {
        default: 'bg-cred-lime border-cred-lime text-black font-black tracking-[0.2em] uppercase text-xs',
        secondary: 'bg-cred-platinum border-cred-platinum text-black font-black tracking-[0.2em] uppercase text-xs',
        outline: 'border-white/15 bg-white/5 text-[#fafafa] font-black tracking-[0.2em] uppercase text-xs active:bg-white/10',
        destructive: 'bg-cred-coral border-cred-coral text-white font-black tracking-[0.2em] uppercase text-xs',
      },
      size: {
        default: 'h-12',
        sm: 'h-9 py-1 px-3',
        lg: 'h-14 px-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ComponentPropsWithoutRef<typeof Pressable>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  textClassName?: string;
}

const Button = React.forwardRef<View, ButtonProps>(
  ({ className, variant, size, children, loading, onPressIn, onPressOut, ...props }, ref) => {
    const scale = useSharedValue(1);

    const handlePressIn = (event: GestureResponderEvent) => {
      scale.value = withSpring(0.96, { damping: 15, stiffness: 200 });
      if (onPressIn) onPressIn(event);
    };

    const handlePressOut = (event: GestureResponderEvent) => {
      scale.value = withSpring(1, { damping: 15, stiffness: 200 });
      if (onPressOut) onPressOut(event);
    };

    const animatedStyle = useAnimatedStyle(() => {
      return {
        transform: [{ scale: scale.value }],
      };
    });

    const loaderColor = variant === 'default' || variant === 'secondary' || !variant
      ? '#000000'
      : '#ffffff';

    return (
      <Pressable
        ref={ref as any}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={loading || props.disabled}
        {...props}
      >
        <Animated.View
          style={[animatedStyle, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%' }]}
        >
          {loading ? (
            <ActivityIndicator color={loaderColor} />
          ) : (
            children as any
          )}
        </Animated.View>
      </Pressable>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
