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
        default: 'bg-primary border-primary text-primary-foreground',
        secondary: 'bg-secondary border-border text-secondary-foreground',
        outline: 'border-border bg-transparent text-foreground active:bg-secondary/40',
        destructive: 'bg-destructive border-destructive text-destructive-foreground',
      },
      size: {
        default: 'h-12',
        sm: 'h-9 px-3',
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
            <ActivityIndicator color="currentColor" />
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
