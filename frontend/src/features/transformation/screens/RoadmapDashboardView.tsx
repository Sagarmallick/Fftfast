import React from 'react';
import { View, ScrollView } from 'react-native';
import { Info, Activity, ArrowRight, List, Calendar } from 'lucide-react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Text } from '../../../components/ui/text';
import { Button } from '../../../components/ui/button';
import { ITransformationPlan } from '../../../hooks/useGeneratePlan';
import { useUserPrefsStore } from '../../../store/useUserPrefsStore';
import { TransformationChart } from '../components/TransformationChart';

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
  const { journeyStartDate } = useUserPrefsStore();

  if (isLoadingActivePlan) {
    return (
      <View className="flex-1 bg-transparent justify-center items-center">
        <Text className="text-muted-foreground text-xs font-black uppercase tracking-widest">
          Syncing Body Blueprint...
        </Text>
      </View>
    );
  }

  if (!activePlan) {
    return (
      <View className="flex-1 justify-center p-6 bg-transparent">
        <Card glow="platinum" className="items-center p-8">
          <Info size={24} color="#00e676" style={{ marginBottom: 12 }} />
          <Text className="text-base font-black text-foreground uppercase tracking-widest text-center">
            No Active Body Ledger
          </Text>
          <Text className="text-xs text-muted-foreground text-center uppercase tracking-wide mt-2 mb-6">
            Configure biometrics to generate your AI body plan
          </Text>
          <Button onPress={onRebuildPlan} className="w-full mt-2 rounded-none">
            <Text className="text-black font-black tracking-widest uppercase">Begin Assessment</Text>
          </Button>
        </Card>
      </View>
    );
  }

  const { dailyMacroTargets, currentWeight, targetWeight, estimatedWeeks, milestones, targetPhysiqueArchetypeId } = activePlan;

  // Calculates chronological date windows matching start date
  const getWeekRangeString = (weekNum: number) => {
    try {
      const baseDate = new Date(journeyStartDate);
      if (isNaN(baseDate.getTime())) return '';

      const start = new Date(baseDate);
      start.setDate(baseDate.getDate() + (weekNum - 1) * 7);

      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      const format = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return `${format(start)} - ${format(end)}`;
    } catch {
      return '';
    }
  };

  return (
    <ScrollView className="flex-1 bg-transparent" contentContainerStyle={{ padding: 20 }}>
      {/* Target Parameters Card */}
      <Card glow="lime" className="mb-6">
        <CardHeader>
          <View className="flex-row items-center">
            <Activity size={14} color="#00e676" style={{ marginRight: 6 }} />
            <CardTitle>System Overview</CardTitle>
          </View>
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
            <View className="justify-center flex-row items-center">
              <ArrowRight size={16} color="#00e676" style={{ marginHorizontal: 8 }} />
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

      {/* Transformation Progression Chart */}
      <View className="mb-6">
        <TransformationChart activePlan={activePlan} />
      </View>

      {/* Chronological Milestone Timeline */}
      <Card glow="violet" className="mb-6">
        <CardHeader>
          <View className="flex-row items-center">
            <List size={14} color="#fafafa" style={{ marginRight: 6 }} />
            <CardTitle>Timeline checkpoints</CardTitle>
          </View>
          <CardDescription>Chronological milestones over {estimatedWeeks} weeks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {milestones.map((m, index) => {
            const rangeStr = getWeekRangeString(m.week);
            return (
              <View key={index} className="flex-row items-center border-l border-primary/40 pl-4 py-2.5 mb-2">
                {/* Dot marker */}
                <View className="absolute -left-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                
                <View className="flex-1">
                  <Text className="text-sm font-black tracking-widest text-foreground uppercase">Week {m.week}</Text>
                  {rangeStr ? (
                    <View className="flex-row items-center mt-0.5">
                      <Calendar size={10} color="#00cc66" style={{ marginRight: 4 }} />
                      <Text className="text-[9px] text-[#00cc66] font-black uppercase tracking-wider">
                        {rangeStr}
                      </Text>
                    </View>
                  ) : null}
                  <Text className="text-xs text-muted-foreground uppercase font-semibold mt-0.5">{m.focusArea}</Text>
                </View>
                <View className="bg-input border border-border/60 px-3 py-1.5 rounded-none">
                  <Text className="font-black text-primary text-xs tracking-wider uppercase">{m.weightTarget} KG</Text>
                </View>
              </View>
            );
          })}
        </CardContent>
      </Card>

      <Button variant="outline" onPress={onRebuildPlan} className="mb-8 rounded-none border-border">
        <Text className="text-foreground text-xs font-black tracking-widest uppercase">Modify Goal Configurations</Text>
      </Button>
    </ScrollView>
  );
}
