import React from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Text } from '../../../components/ui/text';
import { Button } from '../../../components/ui/button';
import { ITransformationPlan } from '../../../hooks/useGeneratePlan';

interface RoadmapDashboardViewProps {
  activePlan: ITransformationPlan | null;
  isLoadingActivePlan: boolean;
  onRebuildPlan: () => void;
}

export function RoadmapDashboardView({
  activePlan,
  isLoadingActivePlan,
  onRebuildPlan,
}: RoadmapDashboardViewProps) {
  if (isLoadingActivePlan) {
    return (
      <View className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="small" color="#00e676" />
        <Text className="mt-4 text-xs font-black tracking-widest uppercase text-muted-foreground">
          Querying Fitness Ledger...
        </Text>
      </View>
    );
  }

  if (!activePlan) {
    return (
      <View className="flex-1 bg-background justify-center items-center p-6">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Ledger Offline</CardTitle>
            <CardDescription>No active transformation roadmap registered.</CardDescription>
          </CardHeader>
          <CardContent className="items-center">
            <Button onPress={onRebuildPlan} className="w-full mt-2 rounded-none">
              <Text className="text-black font-black tracking-widest uppercase">Begin Assessment</Text>
            </Button>
          </CardContent>
        </Card>
      </View>
    );
  }

  const { dailyMacroTargets, currentWeight, targetWeight, estimatedWeeks, milestones, targetPhysiqueArchetypeId } = activePlan;

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 20 }}>
      {/* Target Parameters Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>System Overview</CardTitle>
          <CardDescription>
            Physique Blueprint delta for {targetPhysiqueArchetypeId}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <View className="flex-row justify-between mb-6 pb-6 border-b border-border/40">
            <View>
              <Text className="text-xs text-muted-foreground tracking-widest font-black uppercase">Start</Text>
              <Text className="text-2xl font-black mt-1 text-foreground">{currentWeight} KG</Text>
            </View>
            <View className="justify-center">
              <Text className="text-primary font-black tracking-widest uppercase">➔</Text>
            </View>
            <View className="items-end">
              <Text className="text-xs text-muted-foreground tracking-widest font-black uppercase">Goal</Text>
              <Text className="text-2xl font-black mt-1 text-primary">{targetWeight} KG</Text>
            </View>
          </View>

          {/* Caloric / Fuel Target Grid */}
          <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-3">
            Daily Budget Allocation
          </Text>
          <View className="flex-row space-x-2">
            <View className="flex-1 bg-input border border-border/60 p-3 items-center">
              <Text className="text-lg font-black text-primary">{dailyMacroTargets.calories}</Text>
              <Text className="text-[10px] text-muted-foreground tracking-wider uppercase font-bold mt-1">Kcal</Text>
            </View>
            <View className="flex-1 bg-input border border-border/60 p-3 items-center">
              <Text className="text-lg font-black text-primary">{dailyMacroTargets.protein}G</Text>
              <Text className="text-[10px] text-muted-foreground tracking-wider uppercase font-bold mt-1">Prot</Text>
            </View>
            <View className="flex-1 bg-input border border-border/60 p-3 items-center">
              <Text className="text-lg font-black">{dailyMacroTargets.carbs}G</Text>
              <Text className="text-[10px] text-muted-foreground tracking-wider uppercase font-bold mt-1">Carb</Text>
            </View>
            <View className="flex-1 bg-input border border-border/60 p-3 items-center">
              <Text className="text-lg font-black">{dailyMacroTargets.fats}G</Text>
              <Text className="text-[10px] text-muted-foreground tracking-wider uppercase font-bold mt-1">Fat</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Chronological Milestone Timeline */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Timeline checkpoints</CardTitle>
          <CardDescription>Chronological milestones over {estimatedWeeks} weeks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {milestones.map((m, index) => (
            <View key={index} className="flex-row items-center border-l border-primary/40 pl-4 py-2.5 mb-2">
              {/* Dot marker */}
              <View className="absolute -left-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
              
              <View className="flex-1">
                <Text className="text-sm font-black tracking-widest text-foreground uppercase">Week {m.week}</Text>
                <Text className="text-xs text-muted-foreground uppercase font-semibold mt-0.5">{m.focusArea}</Text>
              </View>
              <View className="bg-input border border-border/60 px-3 py-1.5 rounded-none">
                <Text className="font-black text-primary text-xs tracking-wider uppercase">{m.weightTarget} KG</Text>
              </View>
            </View>
          ))}
        </CardContent>
      </Card>

      <Button variant="outline" onPress={onRebuildPlan} className="mb-8 rounded-none border-border">
        <Text className="text-foreground text-xs font-black tracking-widest uppercase">Modify Goal Configurations</Text>
      </Button>
    </ScrollView>
  );
}
