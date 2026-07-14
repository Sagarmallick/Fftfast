import React from 'react';
import { View } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Text } from '../../../components/ui/text';

interface MealLoggerCardViewProps {
  isLoggingMeal: boolean;
  targetCal: number;
  loggedCal: number;
  progressPercent: number;
  pickAndUpload: () => void;
  captureAndUpload: () => void;
}

export function MealLoggerCardView({
  isLoggingMeal,
  targetCal,
  loggedCal,
  progressPercent,
  pickAndUpload,
  captureAndUpload,
}: MealLoggerCardViewProps) {
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Nutrition Ledger</CardTitle>
        <CardDescription>
          Snap a plate snapshot to evaluate nutrient metrics
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Caloric Intake Gauge */}
        <View className="mb-6">
          <View className="flex-row justify-between mb-2">
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase">
              Accumulated Fuel
            </Text>
            <Text className="text-xs font-black tracking-widest text-primary uppercase">
              {loggedCal} / {targetCal} Kcal
            </Text>
          </View>
          {/* Flat high-contrast border and black container */}
          <View className="w-full h-3 bg-secondary/50 border border-border/80 rounded-none overflow-hidden">
            <View
              className="h-full bg-primary"
              style={{ width: `${progressPercent}%` }}
            />
          </View>
          <Text className="text-[10px] text-muted-foreground font-black tracking-widest uppercase mt-2 text-right">
            {progressPercent}% Budget Exhausted
          </Text>
        </View>

        {/* Action Blocks */}
        <View className="flex-row space-x-3">
          <Button
            className="flex-1 bg-primary border-primary rounded-none h-12"
            loading={isLoggingMeal}
            onPress={captureAndUpload}
          >
            <Text className="text-black font-black tracking-widest uppercase text-xs">📷 Snap Plate</Text>
          </Button>
          <Button
            className="flex-1 rounded-none h-12"
            variant="secondary"
            loading={isLoggingMeal}
            onPress={pickAndUpload}
          >
            <Text className="text-foreground font-black tracking-widest uppercase text-xs">📁 Upload File</Text>
          </Button>
        </View>
      </CardContent>
    </Card>
  );
}
