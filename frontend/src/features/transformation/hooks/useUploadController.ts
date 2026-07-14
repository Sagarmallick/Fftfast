import { useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useUserPrefsStore } from '../../../store/useUserPrefsStore';
import { useGeneratePlan } from '../../../hooks/useGeneratePlan';

export function useUploadController(onPlanGenerated: () => void) {
  const {
    currentWeight,
    targetWeight,
    targetPhysiqueArchetypeId,
    injuries,
    setWeights,
    setTargetPhysiqueArchetypeId,
    setInjuries,
  } = useUserPrefsStore();

  const { generatePlan, isGeneratingPlan, setupProfile } = useGeneratePlan();

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [currentWeightInput, setCurrentWeightInput] = useState(currentWeight.toString());
  const [targetWeightInput, setTargetWeightInput] = useState(targetWeight.toString());
  const [archetypeInput, setArchetypeInput] = useState(targetPhysiqueArchetypeId);
  const [injuriesInput, setInjuriesInput] = useState(injuries.join(', '));

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera roll permissions are required.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Unable to pick image.');
    }
  };

  const captureImage = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera permissions are required.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Unable to capture image.');
    }
  };

  const processImage = async (uri: string) => {
    try {
      const manipResult = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 640 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );

      setImageUri(manipResult.uri);
      if (manipResult.base64) {
        setBase64Image(manipResult.base64);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Image compression failed.');
    }
  };

  const handleGenerate = async () => {
    const cWt = parseFloat(currentWeightInput);
    const tWt = parseFloat(targetWeightInput);

    if (isNaN(cWt) || isNaN(tWt)) {
      Alert.alert('Validation Error', 'Please enter valid weights.');
      return;
    }

    try {
      const injuryList = injuriesInput
        .split(',')
        .map((i) => i.trim())
        .filter((i) => i.length > 0);

      setWeights(cWt, tWt);
      setTargetPhysiqueArchetypeId(archetypeInput);
      setInjuries(injuryList);

      await setupProfile({
        baselineWeight: cWt,
        targetPhysiqueArchetypeId: archetypeInput,
        injuries: injuryList,
      });

      await generatePlan({
        currentWeight: cWt,
        targetWeight: tWt,
        originalImageUrl: imageUri || '',
      });

      Alert.alert('Plan Generated', 'CRED-style visual timeline created.');
      onPlanGenerated();
    } catch (error: any) {
      Alert.alert('Failure', error.message || 'Error occurred.');
    }
  };

  return {
    imageUri,
    isGeneratingPlan,
    currentWeightInput,
    targetWeightInput,
    archetypeInput,
    injuriesInput,
    setCurrentWeightInput,
    setTargetWeightInput,
    setArchetypeInput,
    setInjuriesInput,
    pickImage,
    captureImage,
    handleGenerate,
  };
}
