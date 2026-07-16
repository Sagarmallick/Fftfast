import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLogMeal, IMealLog } from '../../../hooks/useLogMeal';
import { useGeneratePlan } from '../../../hooks/useGeneratePlan';

export interface IExerciseLog {
  id: string;
  sets: number;
  reps: number;
  completed: boolean;
}

export function useTrackerController(dateString?: string) {
  const activeDate = dateString || new Date().toISOString().split('T')[0];
  
  const { activePlan } = useGeneratePlan();
  const {
    dailySummary,
    isLoadingSummary,
    logMeal,
    isLoggingMeal,
    correctMealFlags,
    isCorrectingMeal,
    deleteMeal,
    isDeletingMeal,
  } = useLogMeal(activeDate);

  // 1. Weight States
  const [actualWeight, setActualWeight] = useState<string | null>(null);
  const [isWeightSkipped, setIsWeightSkipped] = useState(false);

  // 2. Workout Split Logs
  const [actualWorkout, setActualWorkout] = useState<string | null>(null); // 'plan', 'custom', 'rest'
  const [customWorkoutText, setCustomWorkoutText] = useState('');
  const [isWorkoutSkipped, setIsWorkoutSkipped] = useState(false);
  const [loggedExercises, setLoggedExercises] = useState<IExerciseLog[]>([]);
  const [workoutDurationMins, setWorkoutDurationMins] = useState(45); // default 45m

  // 3. Sleep States
  const [actualSleep, setActualSleep] = useState<string | null>(null); // '6', '7', '8', 'custom'
  const [customSleepText, setCustomSleepText] = useState('');
  const [isSleepSkipped, setIsSleepSkipped] = useState(false);

  // 4. Water States
  const [waterVolumeMl, setWaterVolumeMl] = useState(0);
  const [isWaterSkipped, setIsWaterSkipped] = useState(false);

  // AsyncStorage Keys
  const storagePrefix = `@fitfast:schedule:${activeDate}:`;
  const keyWeightVal = `${storagePrefix}actualWeight`;
  const keyWeightSkip = `${storagePrefix}isWeightSkipped`;
  const keyWorkoutVal = `${storagePrefix}actualWorkout`;
  const keyWorkoutTxt = `${storagePrefix}customWorkoutText`;
  const keyWorkoutSkip = `${storagePrefix}isWorkoutSkipped`;
  const keyWorkoutLogs = `${storagePrefix}loggedExercises`;
  const keyWorkoutDur = `${storagePrefix}workoutDurationMins`;
  const keySleepVal = `${storagePrefix}actualSleep`;
  const keySleepTxt = `${storagePrefix}customSleepText`;
  const keySleepSkip = `${storagePrefix}isSleepSkipped`;
  const keyWaterVal = `${storagePrefix}waterVolumeMl`;
  const keyWaterSkip = `${storagePrefix}isWaterSkipped`;

  // Load state on start/date change
  useEffect(() => {
    const loadState = async () => {
      try {
        const wtVal = await AsyncStorage.getItem(keyWeightVal);
        const wtSkip = await AsyncStorage.getItem(keyWeightSkip);
        const wkVal = await AsyncStorage.getItem(keyWorkoutVal);
        const wkTxt = await AsyncStorage.getItem(keyWorkoutTxt);
        const wkSkip = await AsyncStorage.getItem(keyWorkoutSkip);
        const wkLogs = await AsyncStorage.getItem(keyWorkoutLogs);
        const wkDur = await AsyncStorage.getItem(keyWorkoutDur);
        const slVal = await AsyncStorage.getItem(keySleepVal);
        const slTxt = await AsyncStorage.getItem(keySleepTxt);
        const slSkip = await AsyncStorage.getItem(keySleepSkip);
        const waVal = await AsyncStorage.getItem(keyWaterVal);
        const waSkip = await AsyncStorage.getItem(keyWaterSkip);

        setActualWeight(wtVal);
        setIsWeightSkipped(wtSkip === 'true');
        setActualWorkout(wkVal);
        setCustomWorkoutText(wkTxt || '');
        setIsWorkoutSkipped(wkSkip === 'true');
        setLoggedExercises(wkLogs ? JSON.parse(wkLogs) : []);
        setWorkoutDurationMins(wkDur ? parseInt(wkDur) : 45);
        setActualSleep(slVal);
        setCustomSleepText(slTxt || '');
        setIsSleepSkipped(slSkip === 'true');
        setWaterVolumeMl(waVal ? parseInt(waVal) : 0);
        setIsWaterSkipped(waSkip === 'true');
      } catch (error) {
        console.error('Error loading daily tracking states:', error);
      }
    };
    loadState();
  }, [activeDate]);

  // Setters & Actions
  const submitWeight = async (weight: string) => {
    if (!weight.trim()) return;
    setActualWeight(weight);
    setIsWeightSkipped(false);
    await AsyncStorage.setItem(keyWeightVal, weight);
    await AsyncStorage.setItem(keyWeightSkip, 'false');
  };

  const skipWeight = async () => {
    setActualWeight(null);
    setIsWeightSkipped(true);
    await AsyncStorage.setItem(keyWeightVal, '');
    await AsyncStorage.setItem(keyWeightSkip, 'true');
  };

  const unskipWeight = async () => {
    setIsWeightSkipped(false);
    await AsyncStorage.setItem(keyWeightSkip, 'false');
  };

  const submitWorkout = async (type: 'plan' | 'custom' | 'rest', customVal?: string) => {
    setActualWorkout(type);
    setIsWorkoutSkipped(false);
    await AsyncStorage.setItem(keyWorkoutVal, type);
    await AsyncStorage.setItem(keyWorkoutSkip, 'false');
    if (customVal !== undefined) {
      setCustomWorkoutText(customVal);
      await AsyncStorage.setItem(keyWorkoutTxt, customVal);
    }
  };

  const skipWorkout = async () => {
    setActualWorkout(null);
    setIsWorkoutSkipped(true);
    await AsyncStorage.setItem(keyWorkoutVal, '');
    await AsyncStorage.setItem(keyWorkoutSkip, 'true');
  };

  const unskipWorkout = async () => {
    setIsWorkoutSkipped(false);
    await AsyncStorage.setItem(keyWorkoutSkip, 'false');
  };

  const submitExerciseLog = async (id: string, sets: number, reps: number, completed: boolean) => {
    setLoggedExercises((prev) => {
      const existing = prev.find((e) => e.id === id);
      let updated: IExerciseLog[];
      if (existing) {
        updated = prev.map((e) => (e.id === id ? { ...e, sets, reps, completed } : e));
      } else {
        updated = [...prev, { id, sets, reps, completed }];
      }
      AsyncStorage.setItem(keyWorkoutLogs, JSON.stringify(updated));
      return updated;
    });
    // Automatically marks the workout session as 'plan' when first exercise is logged
    if (actualWorkout === null) {
      submitWorkout('plan');
    }
  };

  const submitWorkoutDuration = async (mins: number) => {
    setWorkoutDurationMins(mins);
    await AsyncStorage.setItem(keyWorkoutDur, mins.toString());
  };

  const submitSleep = async (hoursOption: string, customVal?: string) => {
    setActualSleep(hoursOption);
    setIsSleepSkipped(false);
    await AsyncStorage.setItem(keySleepVal, hoursOption);
    await AsyncStorage.setItem(keySleepSkip, 'false');
    if (customVal !== undefined) {
      setCustomSleepText(customVal);
      await AsyncStorage.setItem(keySleepTxt, customVal);
    }
  };

  const skipSleep = async () => {
    setActualSleep(null);
    setIsSleepSkipped(true);
    await AsyncStorage.setItem(keySleepVal, '');
    await AsyncStorage.setItem(keySleepSkip, 'true');
  };

  const unskipSleep = async () => {
    setIsSleepSkipped(false);
    await AsyncStorage.setItem(keySleepSkip, 'false');
  };

  const addWater = async (amountMl: number) => {
    const next = waterVolumeMl + amountMl;
    setWaterVolumeMl(next);
    setIsWaterSkipped(false);
    await AsyncStorage.setItem(keyWaterVal, next.toString());
    await AsyncStorage.setItem(keyWaterSkip, 'false');
  };

  const skipWater = async () => {
    setIsWaterSkipped(true);
    await AsyncStorage.setItem(keyWaterSkip, 'true');
  };

  const resetWater = async () => {
    setWaterVolumeMl(0);
    setIsWaterSkipped(false);
    await AsyncStorage.setItem(keyWaterVal, '0');
    await AsyncStorage.setItem(keyWaterSkip, 'false');
  };

  const pickAndUpload = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera roll access is required.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await processAndLog(result.assets[0].uri);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Unable to pick image.');
    }
  };

  const captureAndUpload = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera access is required.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await processAndLog(result.assets[0].uri);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Unable to open camera.');
    }
  };

  const processAndLog = async (uri: string) => {
    try {
      const manipResult = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 500 } }],
        { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );

      if (manipResult.base64) {
        await logMeal({
          base64Image: manipResult.base64,
          mimeType: 'image/jpeg',
        });
        Alert.alert('Analysis Complete', 'Gemini successfully parsed the plate.');
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert('Upload Failed', error.message || 'Error parsing plate.');
    }
  };

  const toggleFlag = async (meal: IMealLog, flagName: string) => {
    const currentFlags = meal.correctionFlags || {
      brushed_with_ghee: false,
      restaurant_oily: false,
      large_portion: false,
      extra_protein: false,
    };

    const updatedFlags = {
      ...currentFlags,
      [flagName]: !currentFlags[flagName as keyof typeof currentFlags],
    };

    try {
      await correctMealFlags({
        date: activeDate,
        mealId: meal._id,
        flags: updatedFlags,
      });
    } catch (error) {
      console.error('Error updating meal flags:', error);
    }
  };

  const targetCal = activePlan?.dailyMacroTargets?.calories || 2000;
  const loggedCal = dailySummary?.totalMacrosLogged?.calories || 0;
  const progressPercent = Math.min(100, Math.round((loggedCal / targetCal) * 100));

  // Compute daily schedule gauge progress (out of 4 items logged or skipped)
  const totalTasks = 4;
  let completedTasks = 0;
  if (actualWeight !== null || isWeightSkipped) completedTasks++;
  if (actualWorkout !== null || isWorkoutSkipped || loggedExercises.length > 0) completedTasks++;
  if (actualSleep !== null || isSleepSkipped) completedTasks++;
  if (waterVolumeMl > 0 || isWaterSkipped) completedTasks++;
  const scheduleProgressPercent = Math.round((completedTasks / totalTasks) * 100);

  return {
    dailySummary,
    isLoadingSummary,
    isLoggingMeal,
    isCorrectingMeal,
    targetCal,
    loggedCal,
    progressPercent,
    
    // States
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
    
    // Setters / triggers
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
    
    pickAndUpload,
    captureAndUpload,
    toggleFlag,
    
    // Meal logs deletion actions
    deleteMeal,
    isDeletingMeal,
  };
}
