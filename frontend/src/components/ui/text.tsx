import * as React from 'react';
import { Text as RNText } from 'react-native';
import { cn } from '../../lib/utils';

export interface TextProps extends React.ComponentPropsWithoutRef<typeof RNText> {
  className?: string;
}

const Text = React.forwardRef<RNText, TextProps>(({ className, ...props }, ref) => {
  return (
    <RNText
      ref={ref}
      className={cn('text-foreground font-sans text-base leading-snug', className)}
      {...props}
    />
  );
});

Text.displayName = 'Text';

export { Text };
