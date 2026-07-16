import React, { useState, useRef, useEffect } from 'react';
import { View, FlatList, Dimensions, TouchableOpacity } from 'react-native';
import { Text } from './text';

interface RulerPickerProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (val: number) => void;
  unit: string;
  disabled?: boolean;
}

const itemWidth = 50;

export function RulerPicker({
  min,
  max,
  step = 1,
  value,
  onChange,
  unit,
  disabled = false,
}: RulerPickerProps) {
  const flatListRef = useRef<FlatList>(null);
  const [containerWidth, setContainerWidth] = useState(Dimensions.get('window').width - 32);
  const spacerWidth = (containerWidth - itemWidth) / 2;

  // Generate ticks data
  const stepsCount = Math.round((max - min) / step);
  const ticks = Array.from({ length: stepsCount + 1 }, (_, i) => min + i * step);

  const listItems = [
    { type: 'spacer', key: 'start-spacer' },
    ...ticks.map((val) => ({ type: 'tick', value: val, key: `tick-${val}` })),
    { type: 'spacer', key: 'end-spacer' },
  ];

  // Sync scroll position if value changes externally
  useEffect(() => {
    if (disabled) return;
    const timer = setTimeout(() => {
      const index = Math.round((value - min) / step);
      if (index >= 0 && index <= stepsCount) {
        flatListRef.current?.scrollToOffset({
          offset: index * itemWidth,
          animated: true,
        });
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [value, min, step, stepsCount, disabled]);

  const onScroll = (event: any) => {
    const x = event.nativeEvent.contentOffset.x;
    const index = Math.round(x / itemWidth);
    const val = min + index * step;
    if (val >= min && val <= max && val !== value) {
      onChange(val);
    }
  };

  const handleIncrement = () => {
    if (value < max) onChange(value + step);
  };

  const handleDecrement = () => {
    if (value > min) onChange(value - step);
  };

  if (disabled) {
    return (
      <View className="bg-background/40 border border-border py-4 px-4 justify-between flex-row items-center w-full">
        <Text className="text-muted-foreground text-[9px] font-black uppercase tracking-widest">Locked Parameter</Text>
        <View className="flex-row items-baseline">
          <Text className="text-base font-black text-primary">{value}</Text>
          <Text className="text-[9px] text-muted-foreground font-bold uppercase ml-1">{unit}</Text>
        </View>
      </View>
    );
  }

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      className="bg-background border border-border py-3 relative w-full overflow-hidden"
    >
      {/* Central Indicator Pointer */}
      <View
        className="absolute top-0 bottom-0 bg-primary w-0.5 z-10 pointer-events-none"
        style={{ left: containerWidth / 2 - 0.25 }}
      />

      {/* Top Value Display with manual +/- steppers */}
      <View className="flex-row justify-between items-center px-4 mb-2">
        <TouchableOpacity
          onPress={handleDecrement}
          className="w-8 h-8 border border-border bg-secondary items-center justify-center rounded-none active:bg-muted"
        >
          <Text className="text-foreground font-black text-sm">-</Text>
        </TouchableOpacity>

        <View className="flex-row items-baseline">
          <Text className="text-2xl font-black text-primary">{value}</Text>
          <Text className="text-[10px] text-muted-foreground font-bold uppercase ml-1 tracking-wider">
            {unit}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleIncrement}
          className="w-8 h-8 border border-border bg-secondary items-center justify-center rounded-none active:bg-muted"
        >
          <Text className="text-foreground font-black text-sm">+</Text>
        </TouchableOpacity>
      </View>

      {/* Snap Scroll Ruler */}
      <FlatList
        ref={flatListRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth}
        decelerationRate="fast"
        data={listItems}
        keyExtractor={(item) => item.key}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentOffset={{ x: ((value - min) / step) * itemWidth, y: 0 }}
        renderItem={({ item }) => {
          if (item.type === 'spacer') {
            return <View style={{ width: spacerWidth }} />;
          }

          const val = item.value as number;
          const isMajor = val % 5 === 0;

          return (
            <View
              style={{ width: itemWidth }}
              className="items-center justify-end h-14 pb-1"
            >
              {/* Tick Mark */}
              <View
                className={cn(
                  'w-0.5 bg-border rounded-full',
                  isMajor ? 'h-6 bg-muted-foreground' : 'h-3.5 bg-border'
                )}
              />
              {/* Ticks text label */}
              {isMajor ? (
                <Text className="text-[8px] text-muted-foreground font-black tracking-tighter mt-1">
                  {val}
                </Text>
              ) : (
                <View className="h-3" />
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

// Utility class merger helper inside ruler-picker
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
