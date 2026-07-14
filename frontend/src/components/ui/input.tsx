import * as React from 'react';
import { TextInput, View } from 'react-native';
import { Text } from './text';
import { cn } from '../../lib/utils';

export interface InputProps extends React.ComponentPropsWithoutRef<typeof TextInput> {
  label?: string;
  error?: string;
  className?: string;
}

const Input = React.forwardRef<TextInput, InputProps>(
  ({ className, label, error, onFocus, onBlur, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);

    return (
      <View className="flex flex-col space-y-1.5 w-full">
        {label && (
          <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase ml-0.5">
            {label}
          </Text>
        )}
        <TextInput
          ref={ref}
          onFocus={(e) => {
            setIsFocused(true);
            if (onFocus) onFocus(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            if (onBlur) onBlur(e);
          }}
          placeholderTextColor="#64748b" // slate-500
          className={cn(
            'w-full h-12 rounded-none border border-border/80 bg-input px-4 text-foreground font-sans text-base leading-snug',
            isFocused && 'border-primary',
            error && 'border-destructive',
            className
          )}
          {...props}
        />
        {error && (
          <Text className="text-xs font-bold text-destructive uppercase tracking-wide ml-0.5">
            {error}
          </Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';

export { Input };
