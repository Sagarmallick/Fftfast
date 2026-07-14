import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useLogMeal, IMealLog } from '../../../hooks/useLogMeal';
import { useGeneratePlan } from '../../../hooks/useGeneratePlan';

export function useTrackerController(dateString?: string) {
  const { activePlan } = useGeneratePlan();
  const { dailySummary, isLoadingSummary, logMeal, isLoggingMeal, correctMealFlags, isCorrectingMeal } = useLogMeal(dateString);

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
        date: dailySummary?.date || new Date().toISOString().split('T')[0],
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

  return {
    dailySummary,
    isLoadingSummary,
    isLoggingMeal,
    isCorrectingMeal,
    targetCal,
    loggedCal,
    progressPercent,
    pickAndUpload,
    captureAndUpload,
    toggleFlag,
  };
}
