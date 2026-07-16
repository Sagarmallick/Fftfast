import React from 'react';
import { View } from 'react-native';
import { PieChart, Camera, Image } from 'lucide-react-native';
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
    <Card glow="coral" className="mb-6">
      <CardHeader>
        <View className="flex-row items-center">
          <PieChart size={14} color="#fafafa" style={{ marginRight: 6 }} />
          <CardTitle>Nutrition Ledger</CardTitle>
        </View>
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
        <View className="flex-row gap-3">
          <Button
            className="flex-1 rounded-none h-12 flex-row items-center justify-center bg-cred-lime border-cred-lime"
            loading={isLoggingMeal}
            onPress={captureAndUpload}
          >
            <Camera size={12} color="#000000" style={{ marginRight: 6 }} />
            <Text className="text-black font-black tracking-widest uppercase text-[10px]">
              Take Photo
            </Text>
          </Button>
          <Button
            variant="outline"
            className="flex-1 rounded-none h-12 flex-row items-center justify-center"
            loading={isLoggingMeal}
            onPress={pickAndUpload}
          >
            <Image size={12} color="#fafafa" style={{ marginRight: 6 }} />
            <Text className="text-[#fafafa] font-black tracking-widest uppercase text-[10px]">
              Gallery
            </Text>
          </Button>
        </View>
      </CardContent>
    </Card>
  );
}
