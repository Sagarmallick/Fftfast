import React, { useState } from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../components/ui/text';
import { UploadScreenView } from '../features/transformation/screens/UploadScreenView';
import { RoadmapDashboardView } from '../features/transformation/screens/RoadmapDashboardView';
import { MealLoggerCardView } from '../features/tracker/components/MealLoggerCardView';
import { InteractiveConfirmationsView } from '../features/tracker/components/InteractiveConfirmationsView';
import { useUploadController } from '../features/transformation/hooks/useUploadController';
import { useTrackerController } from '../features/tracker/hooks/useTrackerController';
import { useGeneratePlan } from '../hooks/useGeneratePlan';
import { cn } from '../lib/utils';

export default function IndexPage() {
  const { activePlan, isLoadingActivePlan } = useGeneratePlan();
  const [activeTab, setActiveTab] = useState<'roadmap' | 'tracker'>('roadmap');
  const [isBuildingNewPlan, setIsBuildingNewPlan] = useState(false);

  // Initialize the visual enrollment controller hook
  const uploadController = useUploadController(() => {
    setIsBuildingNewPlan(false);
  });

  // Initialize the tracker controller hook
  const trackerController = useTrackerController();

  const showWizard = !activePlan || isBuildingNewPlan;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#050505' }}>
      <View className="flex-1 bg-background">
        {/* CRED-Style Premium Header */}
      <View className="px-6 py-5 border-b border-border/80 flex-row justify-between items-center bg-card">
        <View>
          <Text className="text-lg font-serif font-bold tracking-[0.25em] text-foreground uppercase">
            Antigravity Fit
          </Text>
          <Text className="text-[10px] text-primary font-black tracking-widest uppercase mt-0.5">
            AI Body Ledger
          </Text>
        </View>

        {!showWizard && (
          <TouchableOpacity
            onPress={() => setIsBuildingNewPlan(true)}
            className="bg-secondary border border-border/80 px-3 py-1.5 rounded-none"
          >
            <Text className="text-[10px] font-black tracking-widest uppercase text-foreground">Reconfigure</Text>
          </TouchableOpacity>
        )}
      </View>

      {showWizard ? (
        <View className="flex-1">
          {activePlan && (
            <View className="px-5 pt-4">
              <TouchableOpacity
                onPress={() => setIsBuildingNewPlan(false)}
                className="bg-secondary/40 border border-border/60 py-2.5 rounded-none items-center"
              >
                <Text className="text-xs font-black tracking-widest uppercase text-muted-foreground">
                  ◀ Return to Active Ledger
                </Text>
              </TouchableOpacity>
            </View>
          )}
          <UploadScreenView {...uploadController} />
        </View>
      ) : (
        <View className="flex-1">
          {/* Custom Tabs Navigation (CRED flat rectangular styling) */}
          <View className="flex-row border-b border-border/60 bg-card/60 px-4 py-2">
            <TouchableOpacity
              onPress={() => setActiveTab('roadmap')}
              className={cn(
                'flex-1 py-3 items-center rounded-none border border-transparent transition-all',
                activeTab === 'roadmap' ? 'bg-primary/10 border-primary/40' : 'bg-transparent'
              )}
            >
              <Text
                className={cn(
                  'text-xs font-black tracking-widest uppercase',
                  activeTab === 'roadmap' ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                🏆 Roadmap
              </Text>
            </TouchableOpacity>

            <View className="w-2" />

            <TouchableOpacity
              onPress={() => setActiveTab('tracker')}
              className={cn(
                'flex-1 py-3 items-center rounded-none border border-transparent transition-all',
                activeTab === 'tracker' ? 'bg-primary/10 border-primary/40' : 'bg-transparent'
              )}
            >
              <Text
                className={cn(
                  'text-xs font-black tracking-widest uppercase',
                  activeTab === 'tracker' ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                🥗 tracker
              </Text>
            </TouchableOpacity>
          </View>

          {/* Active Screen Section */}
          <View className="flex-1">
            {activeTab === 'roadmap' ? (
              <RoadmapDashboardView
                activePlan={activePlan}
                isLoadingActivePlan={isLoadingActivePlan}
                onRebuildPlan={() => setIsBuildingNewPlan(true)}
              />
            ) : (
              <ScrollView className="flex-1 p-5 space-y-6">
                <MealLoggerCardView {...trackerController} />
                <InteractiveConfirmationsView {...trackerController} />
                <View className="h-8" />
              </ScrollView>
            )}
          </View>
        </View>
      )}
      </View>
    </SafeAreaView>
  );
}
