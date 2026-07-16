import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Map, Activity, ChevronLeft, Settings } from 'lucide-react-native';
import { Text } from '../components/ui/text';
import { UploadScreenView } from '../features/transformation/screens/UploadScreenView';
import { RoadmapDashboardView } from '../features/transformation/screens/RoadmapDashboardView';
import { MealLoggerCardView } from '../features/tracker/components/MealLoggerCardView';
import { InteractiveConfirmationsView } from '../features/tracker/components/InteractiveConfirmationsView';
import { DailyScheduleCardView } from '../features/tracker/components/DailyScheduleCardView';
import { useUploadController } from '../features/transformation/hooks/useUploadController';
import { useTrackerController } from '../features/tracker/hooks/useTrackerController';
import { useGeneratePlan } from '../hooks/useGeneratePlan';
import { useUserPrefsStore } from '../store/useUserPrefsStore';
import { cn } from '../lib/utils';
import { AvatarDropdown } from '../components/AvatarDropdown';

export default function IndexPage() {
  const { activePlan, isLoadingActivePlan, userProfile } = useGeneratePlan();
  const hydratePrefs = useUserPrefsStore((state) => state.hydratePrefs);

  const [activeTab, setActiveTab] = useState<'roadmap' | 'tracker'>('roadmap');
  const [isBuildingNewPlan, setIsBuildingNewPlan] = useState(false);

  // Hydrate user preferences from backend database on mount
  useEffect(() => {
    if (userProfile) {
      hydratePrefs({
        age: userProfile.age !== undefined ? userProfile.age : 25,
        height: userProfile.height !== undefined ? userProfile.height : 175,
        currentWeight: userProfile.baselineWeight !== undefined ? userProfile.baselineWeight : 75,
        baselineBodyFat: userProfile.baselineBodyFat !== undefined ? userProfile.baselineBodyFat : 18,
        targetWeight: userProfile.targetWeight !== undefined ? userProfile.targetWeight : 70,
        targetBodyFat: userProfile.targetBodyFat !== undefined ? userProfile.targetBodyFat : 12,
        injuries: userProfile.injuries || [],
        targetPhysiqueArchetypeId: userProfile.targetPhysiqueArchetypeId || 'lean-athletic',
        journeyStartDate: userProfile.journeyStartDate || new Date().toISOString().split('T')[0],
        breakfastTimeRange: userProfile.breakfastTimeRange || '08:00 - 09:00',
        lunchTimeRange: userProfile.lunchTimeRange || '13:00 - 14:00',
        workoutTimeRange: userProfile.workoutTimeRange || '18:00 - 19:00',
        dinnerTimeRange: userProfile.dinnerTimeRange || '20:30 - 21:30',
      });
    }
  }, [userProfile]);

  // Initialize the visual enrollment controller hook
  const uploadController = useUploadController(() => {
    setIsBuildingNewPlan(false);
  });

  // Initialize the tracker controller hook
  const trackerController = useTrackerController();

  const showWizard = !activePlan || isBuildingNewPlan;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <View className="flex-1 bg-transparent">
        {/* CRED-Style Premium Header */}
        <View className="px-4 py-4 border-b border-white/5 flex-row justify-between items-center bg-transparent">
          <View>
            <Text className="text-base font-serif font-bold tracking-[0.2em] text-foreground uppercase">
              Fit Fast
            </Text>
            <Text className="text-[9px] text-primary font-black tracking-widest uppercase mt-0.5">
              AI Body Ledger
            </Text>
          </View>

          <View className="flex-row items-center">
            {showWizard && activePlan ? (
              <TouchableOpacity
                onPress={() => setIsBuildingNewPlan(false)}
                className="border border-primary/50 px-2.5 py-1.5 rounded-none mr-2 bg-primary/10 flex-row items-center"
              >
                <ChevronLeft size={10} color="#00e676" style={{ marginRight: 4 }} />
                <Text className="text-[9px] font-black tracking-widest uppercase text-primary">Back</Text>
              </TouchableOpacity>
            ) : (
              !showWizard && (
                <TouchableOpacity
                  onPress={() => setIsBuildingNewPlan(true)}
                  className="bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-none mr-2 flex-row items-center"
                >
                  <Settings size={10} color="#fafafa" style={{ marginRight: 4 }} />
                  <Text className="text-[9px] font-black tracking-widest uppercase text-foreground">Reconfigure</Text>
                </TouchableOpacity>
              )
            )}

            <AvatarDropdown />
          </View>
        </View>

        {showWizard ? (
          <View className="flex-1">
            <UploadScreenView {...uploadController} />
          </View>
        ) : (
          <View className="flex-1">
            {/* Custom Tabs Navigation */}
            <View className="flex-row border-b border-white/5 bg-white/5 px-4 py-2">
              <TouchableOpacity
                onPress={() => setActiveTab('roadmap')}
                className={cn(
                  'flex-1 py-3 items-center rounded-none border border-transparent transition-all flex-row justify-center',
                  activeTab === 'roadmap' ? 'bg-white/5 border-white/10' : 'bg-transparent'
                )}
              >
                <Map size={13} color={activeTab === 'roadmap' ? '#00e676' : '#8a8a93'} style={{ marginRight: 6 }} />
                <Text
                  className={cn(
                    'text-xs font-black tracking-widest uppercase',
                    activeTab === 'roadmap' ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  Roadmap
                </Text>
              </TouchableOpacity>

              <View className="w-2" />

              <TouchableOpacity
                onPress={() => setActiveTab('tracker')}
                className={cn(
                  'flex-1 py-3 items-center rounded-none border border-transparent transition-all flex-row justify-center',
                  activeTab === 'tracker' ? 'bg-white/5 border-white/10' : 'bg-transparent'
                )}
              >
                <Activity size={13} color={activeTab === 'tracker' ? '#00e676' : '#8a8a93'} style={{ marginRight: 6 }} />
                <Text
                  className={cn(
                    'text-xs font-black tracking-widest uppercase',
                    activeTab === 'tracker' ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  Tracker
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
                <ScrollView
                  className="flex-1 p-5"
                  contentContainerStyle={{ gap: 24, paddingBottom: 32 }}
                  keyboardShouldPersistTaps="handled"
                >
                  <DailyScheduleCardView {...trackerController} />
                  <MealLoggerCardView {...trackerController} />
                  <InteractiveConfirmationsView {...trackerController} />
                </ScrollView>
              )}
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
