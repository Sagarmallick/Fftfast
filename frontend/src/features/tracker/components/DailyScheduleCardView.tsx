import React, { useState } from 'react';
import { View, TouchableOpacity, TextInput } from 'react-native';
import { Calendar, Scale, Dumbbell, Moon, Droplet, Clock, Sun, Check, Plus, Minus } from 'lucide-react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Text } from '../../../components/ui/text';
import { RulerPicker } from '../../../components/ui/ruler-picker';
import { cn } from '../../../lib/utils';
import { useGeneratePlan } from '../../../hooks/useGeneratePlan';
import { useUserPrefsStore } from '../../../store/useUserPrefsStore';
import { IExerciseLog } from '../hooks/useTrackerController';

interface DailyScheduleCardViewProps {
  actualWeight: string | null;
  isWeightSkipped: boolean;
  actualWorkout: string | null;
  customWorkoutText: string;
  isWorkoutSkipped: boolean;
  loggedExercises: IExerciseLog[];
  workoutDurationMins: number;
  actualSleep: string | null;
  customSleepText: string;
  isSleepSkipped: boolean;
  waterVolumeMl: number;
  isWaterSkipped: boolean;
  scheduleProgressPercent: number;

  submitWeight: (w: string) => void;
  skipWeight: () => void;
  unskipWeight: () => void;
  submitWorkout: (type: 'plan' | 'custom' | 'rest', customVal?: string) => void;
  skipWorkout: () => void;
  unskipWorkout: () => void;
  submitExerciseLog: (id: string, sets: number, reps: number, completed: boolean) => void;
  submitWorkoutDuration: (mins: number) => void;
  submitSleep: (hours: string, customVal?: string) => void;
  skipSleep: () => void;
  unskipSleep: () => void;
  addWater: (amount: number) => void;
  skipWater: () => void;
  resetWater: () => void;
}

// Complete Weekly Split Database based on archetype presets
const ROUTINE_SPLITS: Record<string, Record<string, { title: string; exercises: { id: string; name: string; sets: number; reps: number }[] }>> = {
  'muscular-bulk': {
    Monday: {
      title: 'Chest Hypertrophy Split',
      exercises: [
        { id: 'mb-mon-1', name: 'Flat Barbell Bench Press', sets: 3, reps: 12 },
        { id: 'mb-mon-2', name: 'Incline Dumbbell Press', sets: 3, reps: 12 },
        { id: 'mb-mon-3', name: 'Decline Chest Press', sets: 3, reps: 10 },
        { id: 'mb-mon-4', name: 'Cable Flyes / Crossovers', sets: 3, reps: 15 },
      ],
    },
    Tuesday: {
      title: 'Back Width & Thickness',
      exercises: [
        { id: 'mb-tue-1', name: 'Seated Lat Pulldown', sets: 3, reps: 12 },
        { id: 'mb-tue-2', name: 'Bent Over Barbell Row', sets: 3, reps: 10 },
        { id: 'mb-tue-3', name: 'Heavy Barbell Deadlift', sets: 3, reps: 8 },
        { id: 'mb-tue-4', name: 'Seated Cable Row', sets: 3, reps: 12 },
      ],
    },
    Wednesday: {
      title: 'Legs Power & Quadriceps',
      exercises: [
        { id: 'mb-wed-1', name: 'Barbell Back Squat', sets: 4, reps: 10 },
        { id: 'mb-wed-2', name: 'Leg Press Plate Loaded', sets: 3, reps: 12 },
        { id: 'mb-wed-3', name: 'Lying Hamstring Leg Curl', sets: 3, reps: 15 },
        { id: 'mb-wed-4', name: 'Standing Calf Raise', sets: 4, reps: 20 },
      ],
    },
    Thursday: {
      title: 'Shoulders & Arm Hypertrophy',
      exercises: [
        { id: 'mb-thu-1', name: 'Dumbbell Shoulder Press', sets: 3, reps: 10 },
        { id: 'mb-thu-2', name: 'Dumbbell Lateral Raise', sets: 3, reps: 12 },
        { id: 'mb-thu-3', name: 'Barbell Bicep Curl', sets: 3, reps: 12 },
        { id: 'mb-thu-4', name: 'Tricep Cable Pressdown', sets: 3, reps: 15 },
      ],
    },
    Friday: {
      title: 'Chest & Back Hypertrophy',
      exercises: [
        { id: 'mb-fri-1', name: 'Incline Dumbbell Bench Press', sets: 3, reps: 10 },
        { id: 'mb-fri-2', name: 'Underhand Cable Lat Pulldown', sets: 3, reps: 12 },
        { id: 'mb-fri-3', name: 'Cable Crossover Pressout', sets: 3, reps: 15 },
        { id: 'mb-fri-4', name: 'Chest Supported Dumbbell Row', sets: 3, reps: 12 },
      ],
    },
    Saturday: {
      title: 'Legs Posterior & Arms Workout',
      exercises: [
        { id: 'mb-sat-1', name: 'Romanian Dumbbell Deadlift', sets: 3, reps: 12 },
        { id: 'mb-sat-2', name: 'Leg Press (Wide stance)', sets: 3, reps: 12 },
        { id: 'mb-sat-3', name: 'Incline Bicep Dumbbell Curl', sets: 3, reps: 12 },
        { id: 'mb-sat-4', name: 'Dumbbell Overhead Tricep Extension', sets: 3, reps: 12 },
      ],
    },
    Sunday: {
      title: 'Active Recovery Split',
      exercises: [],
    },
  },
  'lean-athletic': {
    Monday: {
      title: 'Upper Body Pull Routine',
      exercises: [
        { id: 'la-mon-1', name: 'Wide Grip Pullups', sets: 3, reps: 8 },
        { id: 'la-mon-2', name: 'Single Arm Dumbbell Row', sets: 3, reps: 12 },
        { id: 'la-mon-3', name: 'Face Pulls for Rear Delts', sets: 3, reps: 15 },
        { id: 'la-mon-4', name: 'Dumbbell Hammer Curl', sets: 3, reps: 12 },
      ],
    },
    Tuesday: {
      title: 'Lower Body Athletic Split',
      exercises: [
        { id: 'la-tue-1', name: 'Goblet Squat (Kettlebell)', sets: 3, reps: 12 },
        { id: 'la-tue-2', name: 'Dumbbell Walking Lunges', sets: 3, reps: 10 },
        { id: 'la-tue-3', name: 'Leg Extensions Machine', sets: 3, reps: 15 },
        { id: 'la-tue-4', name: 'Hanging Knee Raises', sets: 3, reps: 15 },
      ],
    },
    Wednesday: {
      title: 'Upper Body Push Split',
      exercises: [
        { id: 'la-wed-1', name: 'Flat Dumbbell Press', sets: 3, reps: 10 },
        { id: 'la-wed-2', name: 'Overhead Barbell Military Press', sets: 3, reps: 10 },
        { id: 'la-wed-3', name: 'Bodyweight Dips', sets: 3, reps: 12 },
        { id: 'la-wed-4', name: 'Lateral Dumbbell Raise', sets: 3, reps: 15 },
      ],
    },
    Thursday: {
      title: 'Core Stability & HIIT',
      exercises: [
        { id: 'la-thu-1', name: 'Kettlebell Swings (High Intensity)', sets: 4, reps: 20 },
        { id: 'la-thu-2', name: 'Bicycle Crunches', sets: 3, reps: 20 },
        { id: 'la-thu-3', name: 'Plank Hold (Elbows)', sets: 3, reps: 60 },
        { id: 'la-thu-4', name: 'Box Jumps (Plyometric)', sets: 3, reps: 12 },
      ],
    },
    Friday: {
      title: 'Functional Conditioning Pull',
      exercises: [
        { id: 'la-fri-1', name: 'Lat Pulldown (Neutral grip)', sets: 3, reps: 12 },
        { id: 'la-fri-2', name: 'Cable Facepulls', sets: 3, reps: 15 },
        { id: 'la-fri-3', name: 'Incline Bicep Dumbbell Curl', sets: 3, reps: 12 },
        { id: 'la-fri-4', name: 'Russian Twist Core Twist', sets: 3, reps: 20 },
      ],
    },
    Saturday: {
      title: 'Full Body Endurance Flow',
      exercises: [
        { id: 'la-sat-1', name: 'Barbell Romanian Deadlift', sets: 3, reps: 12 },
        { id: 'la-sat-2', name: 'Pushups to Failure', sets: 3, reps: 15 },
        { id: 'la-sat-3', name: 'Bodyweight Air Squats', sets: 3, reps: 20 },
        { id: 'la-sat-4', name: 'Dumbbell Hammer Curls', sets: 3, reps: 12 },
      ],
    },
    Sunday: {
      title: 'Active Recovery Split',
      exercises: [],
    },
  },
};

export function DailyScheduleCardView({
  actualWeight,
  isWeightSkipped,
  actualWorkout,
  customWorkoutText,
  isWorkoutSkipped,
  loggedExercises,
  workoutDurationMins,
  actualSleep,
  customSleepText,
  isSleepSkipped,
  waterVolumeMl,
  isWaterSkipped,
  scheduleProgressPercent,

  submitWeight,
  skipWeight,
  unskipWeight,
  submitWorkout,
  skipWorkout,
  unskipWorkout,
  submitExerciseLog,
  submitWorkoutDuration,
  submitSleep,
  skipSleep,
  unskipSleep,
  addWater,
  skipWater,
  resetWater,
}: DailyScheduleCardViewProps) {
  const { activePlan } = useGeneratePlan();
  const { breakfastTimeRange, lunchTimeRange, workoutTimeRange, dinnerTimeRange } = useUserPrefsStore();

  // Local states for RulerPicker selectors
  const [weightSelect, setWeightSelect] = useState(70);
  const [isEnteringCustomWorkout, setIsEnteringCustomWorkout] = useState(false);
  const [customWorkoutName, setCustomWorkoutName] = useState('');
  
  const [sleepSelect, setSleepSelect] = useState(8);
  const [isEnteringCustomSleep, setIsEnteringCustomSleep] = useState(false);

  const [waterSelect, setWaterSelect] = useState(500);

  // Fallback defaults if no active plan exists
  const activePreset = activePlan?.targetPhysiqueArchetypeId || 'lean-athletic';
  const currentWeekday = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const weeklySplit = ROUTINE_SPLITS[activePreset] || ROUTINE_SPLITS['lean-athletic'];
  const todaysRoutine = weeklySplit[currentWeekday] || { title: 'Rest split', exercises: [] };

  const waterTargetMl = 3000;
  const waterProgressPercent = Math.min(100, Math.round((waterVolumeMl / waterTargetMl) * 100));

  return (
    <Card glow="violet" className="mb-8">
      <CardHeader className="pb-4">
        <View className="flex-row items-center">
          <Calendar size={14} color="#fafafa" style={{ marginRight: 6 }} />
          <CardTitle>Daily Schedule Ledger</CardTitle>
        </View>
        <CardDescription>Slide the rulers to log metrics or skip tasks for today</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* Visual Daily Scoreboard Gauge */}
        <View className="mb-2">
          <View className="flex-row justify-between mb-2">
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase">
              Schedule Completion
            </Text>
            <Text className="text-xs font-black tracking-widest text-primary uppercase">
              {scheduleProgressPercent}%
            </Text>
          </View>
          <View className="w-full h-3 bg-secondary/50 border border-border/80 rounded-none overflow-hidden">
            <View
              className="h-full bg-primary"
              style={{ width: `${scheduleProgressPercent}%` }}
            />
          </View>
        </View>

        {/* 1. MORNING WEIGHT LOG WINDOW */}
        <View className="pt-6 border-t border-border space-y-3">
          <View className="flex-row items-center">
            <Scale size={13} color="#8a8a93" style={{ marginRight: 6 }} />
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase">
              Morning Fasting Weight
            </Text>
          </View>

          {actualWeight !== null ? (
            <View className="flex-row justify-between items-center bg-background border border-primary/40 p-3">
              <Text className="text-xs text-primary font-bold">Logged: {actualWeight} kg</Text>
              <TouchableOpacity onPress={() => submitWeight('')} className="bg-secondary border border-border px-3 py-1.5">
                <Text className="text-[9px] text-muted-foreground font-bold uppercase">Change</Text>
              </TouchableOpacity>
            </View>
          ) : isWeightSkipped ? (
            <View className="flex-row justify-between items-center bg-background border border-border p-3">
              <Text className="text-xs text-muted-foreground font-bold italic">Skipped for today</Text>
              <TouchableOpacity onPress={unskipWeight} className="bg-secondary border border-border px-3 py-1.5">
                <Text className="text-[9px] text-foreground font-bold uppercase">Record</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="space-y-3">
              <Text className="text-[10px] text-muted-foreground">Slide to select your weight today:</Text>
              <RulerPicker min={40} max={150} value={weightSelect} onChange={setWeightSelect} unit="kg" />
              <View className="flex-row gap-3 mt-1">
                <TouchableOpacity
                  onPress={() => submitWeight(weightSelect.toString())}
                  className="flex-1 bg-primary h-11 justify-center items-center"
                >
                  <Text className="text-black text-xs font-black uppercase">Confirm Weight</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={skipWeight}
                  className="bg-muted border border-border px-6 h-11 justify-center items-center"
                >
                  <Text className="text-muted-foreground text-xs font-black uppercase">Skip</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* 2. WORKOUT ROUTINE & EXERCISE SPLIT LOGGER */}
        <View className="pt-6 border-t border-border space-y-4">
          <View className="flex-row items-center">
            <Dumbbell size={13} color="#8a8a93" style={{ marginRight: 6 }} />
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase">
              Daily Exercise Split
            </Text>
          </View>

          {isWorkoutSkipped ? (
            <View className="flex-row justify-between items-center bg-background border border-border p-3">
              <Text className="text-xs text-muted-foreground font-bold italic">Workout skipped for today</Text>
              <TouchableOpacity onPress={unskipWorkout} className="bg-secondary border border-border px-3 py-1.5">
                <Text className="text-[9px] text-foreground font-bold uppercase">Record</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="space-y-4">
              {/* Routine header details */}
              <View className="bg-background border border-border p-3 flex-row justify-between items-center">
                <View>
                  <Text className="text-[10px] text-primary font-black uppercase tracking-widest">
                    {currentWeekday}'s Program:
                  </Text>
                  <Text className="text-xs text-foreground font-black uppercase mt-0.5">
                    {todaysRoutine.title}
                  </Text>
                </View>
                {todaysRoutine.exercises.length > 0 && (
                  <TouchableOpacity
                    onPress={skipWorkout}
                    className="border border-border bg-secondary px-3 py-1.5"
                  >
                    <Text className="text-muted-foreground text-[8px] font-black uppercase">Skip All</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Dynamic exercise split list */}
              {todaysRoutine.exercises.length > 0 ? (
                <View className="space-y-3">
                  {todaysRoutine.exercises.map((ex) => {
                    const log = loggedExercises.find((e) => e.id === ex.id);
                    const isCompleted = log ? log.completed : false;
                    const currentSets = log ? log.sets : ex.sets;
                    const currentReps = log ? log.reps : ex.reps;

                    return (
                      <View key={ex.id} className="bg-background border border-border p-3 space-y-3">
                        <View className="flex-row justify-between items-center">
                          <View className="flex-1 pr-2">
                            <Text className="text-[11px] font-black text-foreground uppercase">{ex.name}</Text>
                            <Text className="text-[9px] text-muted-foreground uppercase mt-0.5">
                              Target Split: {ex.sets} Sets × {ex.reps} Reps
                            </Text>
                          </View>
                          {isCompleted && (
                            <View className="bg-primary/10 border border-primary px-2.5 py-0.5 rounded-none flex-row items-center">
                              <Check size={10} color="#00e676" style={{ marginRight: 4 }} />
                              <Text className="text-[8px] text-primary font-black uppercase tracking-wider">Completed</Text>
                            </View>
                          )}
                        </View>

                        {/* Interactive Rotator Steppers */}
                        <View className="flex-row items-center justify-between">
                          <View className="flex-row gap-2">
                            {/* Sets Stepper */}
                            <View className="flex-row items-center border border-border bg-background">
                              <TouchableOpacity
                                onPress={() => submitExerciseLog(ex.id, Math.max(1, currentSets - 1), currentReps, isCompleted)}
                                className="w-8 h-8 items-center justify-center bg-secondary border-r border-border"
                              >
                                <Minus size={12} color="#8a8a93" />
                              </TouchableOpacity>
                              <View className="px-2">
                                <Text className="text-[9px] text-foreground font-black tracking-widest uppercase">{currentSets} S</Text>
                              </View>
                              <TouchableOpacity
                                onPress={() => submitExerciseLog(ex.id, currentSets + 1, currentReps, isCompleted)}
                                className="w-8 h-8 items-center justify-center bg-secondary border-l border-border"
                              >
                                <Plus size={12} color="#8a8a93" />
                              </TouchableOpacity>
                            </View>

                            {/* Reps Stepper */}
                            <View className="flex-row items-center border border-border bg-background">
                              <TouchableOpacity
                                onPress={() => submitExerciseLog(ex.id, currentSets, Math.max(1, currentReps - 1), isCompleted)}
                                className="w-8 h-8 items-center justify-center bg-secondary border-r border-border"
                              >
                                <Minus size={12} color="#8a8a93" />
                              </TouchableOpacity>
                              <View className="px-2">
                                <Text className="text-[9px] text-foreground font-black tracking-widest uppercase">{currentReps} R</Text>
                              </View>
                              <TouchableOpacity
                                onPress={() => submitExerciseLog(ex.id, currentSets, currentReps + 1, isCompleted)}
                                className="w-8 h-8 items-center justify-center bg-secondary border-l border-border"
                              >
                                <Plus size={12} color="#8a8a93" />
                              </TouchableOpacity>
                            </View>
                          </View>

                          {/* Log Button */}
                          <TouchableOpacity
                            onPress={() => submitExerciseLog(ex.id, currentSets, currentReps, !isCompleted)}
                            className={cn(
                              'px-4 h-8 justify-center items-center border transition-all',
                              isCompleted ? 'bg-primary border-primary' : 'bg-secondary border-border'
                            )}
                          >
                            <Text className={cn('text-[9px] font-black uppercase tracking-wider', isCompleted ? 'text-black font-black' : 'text-muted-foreground')}>
                              {isCompleted ? '✓ Logged' : 'Log Vol'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}

                  {/* Workout Duration Logger using RulerPicker */}
                  <View className="bg-background border border-border p-3 space-y-3 mt-2">
                    <Text className="text-[9px] text-muted-foreground font-bold uppercase tracking-wider">
                      Log Active Training Duration
                    </Text>
                    <RulerPicker
                      min={10}
                      max={180}
                      step={5}
                      value={workoutDurationMins}
                      onChange={submitWorkoutDuration}
                      unit="minutes"
                    />
                  </View>
                </View>
              ) : (
                <View className="bg-background p-4 border border-border items-center justify-center">
                  <View className="flex-row items-center mb-1">
                    <Sun size={13} color="#00e676" style={{ marginRight: 6 }} />
                    <Text className="text-xs text-primary font-black uppercase tracking-widest">
                      Sunday Rest & Active Recovery
                    </Text>
                  </View>
                  <Text className="text-[9px] text-muted-foreground text-center uppercase tracking-wide">
                    Stretch, Hydrate, and fuel muscles for growth
                  </Text>
                </View>
              )}

              {/* Custom workout entry toggle option */}
              {todaysRoutine.exercises.length === 0 && (
                <View className="space-y-3">
                  {!isEnteringCustomWorkout ? (
                    <TouchableOpacity
                      onPress={() => setIsEnteringCustomWorkout(true)}
                      className="bg-background border border-border py-3 items-center"
                    >
                      <Text className="text-primary text-xs font-black uppercase">Log Custom Activity Instead</Text>
                    </TouchableOpacity>
                  ) : (
                    <View className="bg-background p-4 border border-border space-y-4">
                      <Text className="text-[10px] text-muted-foreground font-bold uppercase">Log Custom Routine</Text>
                      <TextInput
                        placeholder="Activity name (e.g. Jogging, Swimming)"
                        value={customWorkoutName}
                        onChangeText={setCustomWorkoutName}
                        className="h-10 border border-border bg-input px-3 text-xs text-foreground"
                        placeholderTextColor="#8a8a93"
                      />
                      <View className="flex-row gap-3 pt-2">
                        <TouchableOpacity
                          onPress={() => {
                            submitWorkout('custom', `${customWorkoutName || 'Custom'} - ${workoutDurationMins}m`);
                            setCustomWorkoutName('');
                            setIsEnteringCustomWorkout(false);
                          }}
                          className="flex-1 bg-primary h-10 justify-center items-center"
                        >
                          <Text className="text-black text-[10px] font-black uppercase">Confirm Workout</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => setIsEnteringCustomWorkout(false)}
                          className="bg-secondary border border-border px-4 h-10 justify-center items-center"
                        >
                          <Text className="text-muted-foreground text-[10px] font-black uppercase">Cancel</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </View>

        {/* 3. SLEEP RECOVERY LOG WINDOW */}
        <View className="pt-6 border-t border-border space-y-3">
          <View className="flex-row items-center">
            <Moon size={13} color="#8a8a93" style={{ marginRight: 6 }} />
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase">
              Rest & Sleep Recovery
            </Text>
          </View>

          {actualSleep !== null ? (
            <View className="flex-row justify-between items-center bg-background border border-primary/40 p-3">
              <Text className="text-xs text-primary font-bold">
                Logged: {actualSleep === 'custom' ? `${customSleepText} hours` : `${actualSleep} hours`}
              </Text>
              <TouchableOpacity onPress={() => submitSleep('')} className="bg-secondary border border-border px-3 py-1.5">
                <Text className="text-[9px] text-muted-foreground font-bold uppercase">Change</Text>
              </TouchableOpacity>
            </View>
          ) : isSleepSkipped ? (
            <View className="flex-row justify-between items-center bg-background border border-border p-3">
              <Text className="text-xs text-muted-foreground font-bold italic">Skipped for today</Text>
              <TouchableOpacity onPress={unskipSleep} className="bg-secondary border border-border px-3 py-1.5">
                <Text className="text-[9px] text-foreground font-bold uppercase">Record</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="space-y-3">
              <Text className="text-[10px] text-muted-foreground">Slide to select hours slept last night:</Text>
              
              {!isEnteringCustomSleep ? (
                <View className="flex-row flex-wrap gap-3">
                  {['6', '7', '8'].map((hr) => (
                    <TouchableOpacity
                      key={hr}
                      onPress={() => submitSleep(hr)}
                      className="flex-1 bg-background border border-border py-3 items-center justify-center min-w-[70px]"
                    >
                      <Text className="text-foreground text-[10px] font-black uppercase">{hr} Hours</Text>
                    </TouchableOpacity>
                  ))}

                  <TouchableOpacity
                    onPress={() => setIsEnteringCustomSleep(true)}
                    className="flex-1 bg-background border border-border py-3 items-center justify-center min-w-[80px]"
                  >
                    <Text className="text-primary text-[10px] font-black uppercase">Custom</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={skipSleep}
                    className="flex-1 bg-muted border border-border py-3 items-center justify-center min-w-[60px]"
                  >
                    <Text className="text-muted-foreground text-[10px] font-black uppercase">Skip</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View className="space-y-3 bg-background p-4 border border-border">
                  <Text className="text-[10px] text-muted-foreground font-bold uppercase">Sleep Scale</Text>
                  <RulerPicker min={2} max={16} step={1} value={sleepSelect} onChange={setSleepSelect} unit="hours" />
                  
                  <View className="flex-row gap-3 pt-2">
                    <TouchableOpacity
                      onPress={() => {
                        submitSleep('custom', sleepSelect.toString());
                        setIsEnteringCustomSleep(false);
                      }}
                      className="flex-1 bg-primary h-10 justify-center items-center"
                    >
                      <Text className="text-black text-[10px] font-black uppercase">Confirm Sleep</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setIsEnteringCustomSleep(false)}
                      className="bg-secondary border border-border px-4 h-10 justify-center items-center"
                    >
                      <Text className="text-muted-foreground text-[10px] font-black uppercase">Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          )}
        </View>

        {/* 4. WATER INTAKE HYDRATION LOG WINDOW */}
        <View className="pt-6 border-t border-border space-y-4">
          <View className="flex-row justify-between">
            <View className="flex-row items-center">
              <Droplet size={13} color="#3b82f6" style={{ marginRight: 6 }} />
              <Text className="text-xs font-black tracking-widest text-foreground uppercase">
                Hydration Tracker
              </Text>
            </View>
            <Text className="text-xs font-black tracking-widest text-primary uppercase">
              {waterVolumeMl / 1000}L / {waterTargetMl / 1000}L
            </Text>
          </View>

          {isWaterSkipped ? (
            <View className="flex-row justify-between items-center bg-background border border-border p-3">
              <Text className="text-xs text-muted-foreground font-bold italic">Skipped for today</Text>
              <TouchableOpacity onPress={() => resetWater()} className="bg-secondary border border-border px-3 py-1.5">
                <Text className="text-[9px] text-foreground font-bold uppercase">Record</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="space-y-4">
              {/* Progress bar */}
              <View className="w-full h-2.5 bg-secondary/50 border border-border/80 rounded-none overflow-hidden">
                <View
                  className="h-full bg-blue-500"
                  style={{ width: `${waterProgressPercent}%` }}
                />
              </View>

              {/* Quick Options */}
              <View className="flex-row flex-wrap gap-2">
                {[
                  { label: '500ml Glass', amount: 500 },
                  { label: '800ml Bottle', amount: 800 },
                  { label: '1.0L Shaker', amount: 1000 },
                ].map((opt) => (
                  <TouchableOpacity
                    key={opt.label}
                    onPress={() => addWater(opt.amount)}
                    className="flex-1 bg-background border border-border py-3 flex-row items-center justify-center min-w-[90px]"
                  >
                    <Droplet size={10} color="#3b82f6" style={{ marginRight: 4 }} />
                    <Text className="text-blue-500 text-[9px] font-black uppercase">{opt.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Ruler volume select */}
              <View className="space-y-3 bg-background p-4 border border-border">
                <Text className="text-[9px] text-muted-foreground uppercase tracking-wider">Slide to log specific amount:</Text>
                <RulerPicker min={100} max={2000} step={50} value={waterSelect} onChange={setWaterSelect} unit="ml" />
                
                <View className="flex-row gap-3 pt-2">
                  <TouchableOpacity
                    onPress={() => {
                      addWater(waterSelect);
                    }}
                    className="flex-1 bg-primary h-11 justify-center items-center"
                  >
                    <Text className="text-black text-xs font-black uppercase">Log Hydration</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={skipWater}
                    className="bg-secondary border border-border px-4 h-11 justify-center items-center"
                  >
                    <Text className="text-muted-foreground text-[10px] font-black uppercase">Skip</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={resetWater}
                    className="bg-secondary border border-border px-4 h-11 justify-center items-center"
                  >
                    <Text className="text-muted-foreground text-[10px] font-black uppercase">Reset</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* 5. DOCK TIMINGS AND MEAL REMINDERS */}
        <View className="pt-6 border-t border-border space-y-3">
          <View className="flex-row items-center mb-1">
            <Clock size={13} color="#00e676" style={{ marginRight: 6 }} />
            <Text className="text-xs font-black tracking-widest text-primary uppercase">
              Active Reminder Target Windows
            </Text>
          </View>

          <View className="space-y-2">
            {[
              { label: 'Breakfast Target', time: breakfastTimeRange },
              { label: 'Lunch Target', time: lunchTimeRange },
              { label: 'Exercise Window', time: workoutTimeRange },
              { label: 'Dinner Target', time: dinnerTimeRange },
            ].map((slot, index) => (
              <View key={index} className="flex-row justify-between items-center bg-background/40 border border-border p-3">
                <View>
                  <Text className="text-[10px] text-foreground font-bold uppercase">{slot.label}</Text>
                  <Text className="text-[9px] text-muted-foreground uppercase mt-0.5">Alerts active: {slot.time}</Text>
                </View>
                <View className="bg-secondary px-2.5 py-1 border border-border">
                  <Text className="text-[8px] text-primary font-black uppercase tracking-wider">Target Configured</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </CardContent>
    </Card>
  );
}
