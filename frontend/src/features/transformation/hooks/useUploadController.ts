import React, { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useUserPrefsStore } from '../../../store/useUserPrefsStore';
import { useGeneratePlan } from '../../../hooks/useGeneratePlan';

export interface ArchetypePreset {
  id: string;
  name: string;
  description: string;
  targetBodyFat: string;
  targetWeight: string;
  asset: any;
  gender: 'male' | 'female';
}

// Expanded male and female photorealistic body presets
export const ARCHETYPE_PRESETS: ArchetypePreset[] = [
  // ─── MALE PRESETS ──────────────────────────
  {
    id: 'male-lean-athletic',
    name: 'Lean & Athletic',
    description: 'Sleek, highly functional toned athletic body shape.',
    targetBodyFat: '12',
    targetWeight: '70',
    asset: require('../../../../assets/images/archetypes/male_lean_athletic.png'),
    gender: 'male',
  },
  {
    id: 'male-muscular-bulk',
    name: 'Muscular Bulk',
    description: 'Heavy, powerful hypertrophic bodybuilder physique.',
    targetBodyFat: '16',
    targetWeight: '82',
    asset: require('../../../../assets/images/archetypes/male_muscular_bulk.png'),
    gender: 'male',
  },
  {
    id: 'male-shredded-aesthetic',
    name: 'Shredded Aesthetic',
    description: 'Low body fat, highly defined aesthetic fitness look.',
    targetBodyFat: '8',
    targetWeight: '67',
    asset: require('../../../../assets/images/archetypes/male_shredded_aesthetic.png'),
    gender: 'male',
  },
  {
    id: 'male-toned-fit',
    name: 'Toned Fit',
    description: 'Slim, active, fit look with athletic stamina.',
    targetBodyFat: '14',
    targetWeight: '72',
    asset: require('../../../../assets/images/archetypes/male_toned_fit.png'),
    gender: 'male',
  },
  {
    id: 'male-heavy-power',
    name: 'Heavy Powerlifter',
    description: 'Thick, powerful strength-focused large physique.',
    targetBodyFat: '20',
    targetWeight: '90',
    asset: require('../../../../assets/images/archetypes/male_heavy_power.png'),
    gender: 'male',
  },
  // ─── FEMALE PRESETS ────────────────────────
  {
    id: 'female-hourglass-tone',
    name: 'Hourglass Tone',
    description: 'Toned waist-to-hip athletic curves shape.',
    targetBodyFat: '18',
    targetWeight: '56',
    asset: require('../../../../assets/images/archetypes/female_hourglass_tone.png'),
    gender: 'female',
  },
  {
    id: 'female-lean-athletic',
    name: 'Lean Athletic',
    description: 'Slim core and defined athletic posture.',
    targetBodyFat: '16',
    targetWeight: '54',
    asset: require('../../../../assets/images/archetypes/female_lean_athletic.png'),
    gender: 'female',
  },
  {
    id: 'female-slim-fit',
    name: 'Slim Fit',
    description: 'Sleek, healthy tone and slender proportions.',
    targetBodyFat: '15',
    targetWeight: '50',
    asset: require('../../../../assets/images/archetypes/female_slim_fit.png'),
    gender: 'female',
  },
  {
    id: 'female-curvy-athletic',
    name: 'Curvy Athletic',
    description: 'Robust posture with defined lower body proportions.',
    targetBodyFat: '22',
    targetWeight: '62',
    asset: require('../../../../assets/images/archetypes/female_curvy_athletic.png'),
    gender: 'female',
  },
  {
    id: 'female-muscular-physique',
    name: 'Muscular Physique',
    description: 'Strong, defined arms, shoulders and firm midsection.',
    targetBodyFat: '14',
    targetWeight: '60',
    asset: require('../../../../assets/images/archetypes/female_muscular_physique.png'),
    gender: 'female',
  },
];

export function useUploadController(onPlanGenerated: () => void) {
  const {
    currentWeight,
    targetWeight,
    targetPhysiqueArchetypeId,
    injuries,
    journeyStartDate,
    breakfastTimeRange,
    lunchTimeRange,
    workoutTimeRange,
    dinnerTimeRange,
    age,
    height,
    baselineBodyFat,
    targetBodyFat,
    setWeights,
    setTargetPhysiqueArchetypeId,
    setInjuries,
    setJourneyStartDate,
    setTimeRanges,
    setBiometrics,
  } = useUserPrefsStore();

  const { generatePlan, isGeneratingPlan, setupProfile, userProfile } = useGeneratePlan();

  // Multi-image list (up to 4 snapshots)
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [base64Images, setBase64Images] = useState<string[]>([]);

  // Biometrics (managed as numbers)
  const [ageInput, setAgeInput] = useState(age);
  const [heightInput, setHeightInput] = useState(height);
  const [currentWeightInput, setCurrentWeightInput] = useState(currentWeight > 0 ? currentWeight : 75);
  const [currentBodyFatInput, setCurrentBodyFatInput] = useState(baselineBodyFat);
  
  const [targetWeightInput, setTargetWeightInput] = useState(targetWeight > 0 ? targetWeight : 70);
  const [targetBodyFatInput, setTargetBodyFatInput] = useState(targetBodyFat);
  const [injuriesInput, setInjuriesInput] = useState(injuries.join(', '));

  // Date and Time Range inputs
  const [journeyStartDateInput, setJourneyStartDateInput] = useState(journeyStartDate);
  const [breakfastTimeRangeInput, setBreakfastTimeRangeInput] = useState(breakfastTimeRange);
  const [lunchTimeRangeInput, setLunchTimeRangeInput] = useState(lunchTimeRange);
  const [workoutTimeRangeInput, setWorkoutTimeRangeInput] = useState(workoutTimeRange);
  const [dinnerTimeRangeInput, setDinnerTimeRangeInput] = useState(dinnerTimeRange);

  // Lock States
  const [isSaved, setIsSaved] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Gender filter state
  const [genderSelected, setGenderSelected] = useState<'male' | 'female'>('male');
  const [selectedArchetypeIndex, setSelectedArchetypeIndex] = useState(0);

  // Sync local inputs when Zustand store hydrates from database profile
  useEffect(() => {
    setAgeInput(age);
    setHeightInput(height);
    setCurrentWeightInput(currentWeight);
    setCurrentBodyFatInput(baselineBodyFat);
    setTargetWeightInput(targetWeight);
    setTargetBodyFatInput(targetBodyFat);
    setInjuriesInput(injuries.join(', '));
    setJourneyStartDateInput(journeyStartDate);
    setBreakfastTimeRangeInput(breakfastTimeRange);
    setLunchTimeRangeInput(lunchTimeRange);
    setWorkoutTimeRangeInput(workoutTimeRange);
    setDinnerTimeRangeInput(dinnerTimeRange);
    if (currentWeight > 0) {
      setIsSaved(true);
    }
  }, [
    age,
    height,
    currentWeight,
    baselineBodyFat,
    targetWeight,
    targetBodyFat,
    injuries,
    journeyStartDate,
    breakfastTimeRange,
    lunchTimeRange,
    workoutTimeRange,
    dinnerTimeRange,
  ]);

  // Sync index and gender on user profile mount
  useEffect(() => {
    if (userProfile?.targetPhysiqueArchetypeId) {
      const activeId = userProfile.targetPhysiqueArchetypeId;
      const isFemale = activeId.startsWith('female-');
      const gender = isFemale ? 'female' : 'male';
      setGenderSelected(gender);

      const filtered = ARCHETYPE_PRESETS.filter((p) => p.gender === gender);
      const index = filtered.findIndex((p) => p.id === activeId);
      if (index !== -1) {
        setSelectedArchetypeIndex(index);
      }
    }
  }, [userProfile]);

  // Selector helper that automatically prefills target metrics from filtered list
  const selectArchetypePreset = (filteredIndex: number) => {
    const filtered = ARCHETYPE_PRESETS.filter((p) => p.gender === genderSelected);
    if (filteredIndex < 0 || filteredIndex >= filtered.length) return;
    setSelectedArchetypeIndex(filteredIndex);
    const preset = filtered[filteredIndex];
    setTargetWeightInput(parseFloat(preset.targetWeight));
    setTargetBodyFatInput(parseFloat(preset.targetBodyFat));
  };

  // Gender switch helper
  const handleGenderSwitch = (gender: 'male' | 'female') => {
    setGenderSelected(gender);
    setSelectedArchetypeIndex(0);
    const filtered = ARCHETYPE_PRESETS.filter((p) => p.gender === gender);
    if (filtered.length > 0) {
      setTargetWeightInput(parseFloat(filtered[0].targetWeight));
      setTargetBodyFatInput(parseFloat(filtered[0].targetBodyFat));
    }
  };

  const pickImage = async () => {
    if (imageUris.length >= 4) {
      Alert.alert('Limit Reached', 'You can upload a maximum of 4 images.');
      return;
    }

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
        quality: 0.6,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        // Resize and compress visual for database ledger
        const manipResult = await ImageManipulator.manipulateAsync(
          uri,
          [{ resize: { width: 500 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
        );

        setImageUris((prev) => [...prev, manipResult.uri]);
        if (manipResult.base64) {
          setBase64Images((prev) => [...prev, manipResult.base64 as string]);
        }
      }
    } catch (e: any) {
      Alert.alert('Error Picking Image', e.message || 'Image picker failed.');
    }
  };

  const captureImage = async () => {
    if (imageUris.length >= 4) {
      Alert.alert('Limit Reached', 'You can upload a maximum of 4 images.');
      return;
    }

    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera permissions are required.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.6,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        const manipResult = await ImageManipulator.manipulateAsync(
          uri,
          [{ resize: { width: 500 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
        );

        setImageUris((prev) => [...prev, manipResult.uri]);
        if (manipResult.base64) {
          setBase64Images((prev) => [...prev, manipResult.base64 as string]);
        }
      }
    } catch (e: any) {
      Alert.alert('Error Capturing Image', e.message || 'Camera launch failed.');
    }
  };

  const removeImage = (index: number) => {
    setImageUris((prev) => prev.filter((_, i) => i !== index));
    setBase64Images((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveProfile = async () => {
    const cWt = currentWeightInput;
    const tWt = targetWeightInput;

    if (isNaN(cWt) || isNaN(tWt)) {
      Alert.alert('Validation Error', 'Please enter valid weights.');
      return;
    }

    try {
      setIsSavingProfile(true);
      const injuryList = injuriesInput
        .split(',')
        .map((i) => i.trim())
        .filter((i) => i.length > 0);

      const filtered = ARCHETYPE_PRESETS.filter((p) => p.gender === genderSelected);
      const activePreset = filtered[selectedArchetypeIndex];

      // Save custom inputs to Zustand store
      setWeights(cWt, tWt);
      setBiometrics(ageInput, heightInput, currentBodyFatInput, targetBodyFatInput);
      setTargetPhysiqueArchetypeId(activePreset.id);
      setInjuries(injuryList);
      setJourneyStartDate(journeyStartDateInput);
      setTimeRanges(
        breakfastTimeRangeInput,
        lunchTimeRangeInput,
        workoutTimeRangeInput,
        dinnerTimeRangeInput
      );

      // Save user profile to backend database
      await setupProfile({
        baselineWeight: cWt,
        baselineBodyFat: currentBodyFatInput,
        targetWeight: tWt,
        targetBodyFat: targetBodyFatInput,
        injuries: injuryList,
        targetPhysiqueArchetypeId: activePreset.id,
        age: ageInput,
        height: heightInput,
        journeyStartDate: journeyStartDateInput,
        breakfastTimeRange: breakfastTimeRangeInput,
        lunchTimeRange: lunchTimeRangeInput,
        workoutTimeRange: workoutTimeRangeInput,
        dinnerTimeRange: dinnerTimeRangeInput,
      });

      setIsSaved(true);
      Alert.alert('Configuration Saved', 'Setup parameters successfully persisted to the database.');
    } catch (error: any) {
      Alert.alert('Save Failure', error.message || 'Error saving profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleGenerate = async () => {
    const cWt = currentWeightInput;
    const tWt = targetWeightInput;

    if (!isSaved) {
      Alert.alert('Validation Error', 'Please lock and save configuration settings first.');
      return;
    }

    try {
      await generatePlan({
        currentWeight: cWt,
        targetWeight: tWt,
        originalImageUrl: imageUris[0] || '', // primary visual
      });

      Alert.alert('Blueprint Generated', 'Transformation roadmap generated successfully.');
      onPlanGenerated();
    } catch (error: any) {
      Alert.alert('Generation Failure', error.message || 'Error generating blueprint.');
    }
  };

  return {
    imageUris,
    isGeneratingPlan,
    ageInput,
    heightInput,
    currentWeightInput,
    currentBodyFatInput,
    targetWeightInput,
    targetBodyFatInput,
    injuriesInput,
    
    // Gendered Archetypes
    genderSelected,
    selectedArchetypeIndex,
    handleGenderSwitch,
    
    // Lock States
    isSaved,
    isSavingProfile,
    setIsSaved,
    handleSaveProfile,
    
    // Config states
    journeyStartDateInput,
    breakfastTimeRangeInput,
    lunchTimeRangeInput,
    workoutTimeRangeInput,
    dinnerTimeRangeInput,
    
    setAgeInput,
    setHeightInput,
    setCurrentWeightInput,
    setCurrentBodyFatInput,
    setTargetWeightInput,
    setTargetBodyFatInput,
    setInjuriesInput,
    selectArchetypePreset,
    
    setJourneyStartDateInput,
    setBreakfastTimeRangeInput,
    setLunchTimeRangeInput,
    setWorkoutTimeRangeInput,
    setDinnerTimeRangeInput,
    
    pickImage,
    captureImage,
    removeImage,
    handleGenerate,
  };
}
