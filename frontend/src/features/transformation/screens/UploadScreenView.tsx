import React, { useState } from 'react';
import { View, ScrollView, Image, TouchableOpacity, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Grid, Camera, BarChart2, Target, Clock, Calendar, Save, Unlock, Cpu } from 'lucide-react-native';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Text } from '../../../components/ui/text';
import { ARCHETYPE_PRESETS, ArchetypePreset } from '../hooks/useUploadController';
import { RulerPicker } from '../../../components/ui/ruler-picker';
import { cn } from '../../../lib/utils';

interface UploadScreenViewProps {
  imageUris: string[];
  isGeneratingPlan: boolean;
  ageInput: number;
  heightInput: number;
  currentWeightInput: number;
  currentBodyFatInput: number;
  targetWeightInput: number;
  targetBodyFatInput: number;
  injuriesInput: string;

  genderSelected: 'male' | 'female';
  selectedArchetypeIndex: number;
  handleGenderSwitch: (gender: 'male' | 'female') => void;

  journeyStartDateInput: string;
  breakfastTimeRangeInput: string;
  lunchTimeRangeInput: string;
  workoutTimeRangeInput: string;
  dinnerTimeRangeInput: string;

  isSaved: boolean;
  isSavingProfile: boolean;
  setIsSaved: (v: boolean) => void;
  handleSaveProfile: () => void;

  setAgeInput: (v: number) => void;
  setHeightInput: (v: number) => void;
  setCurrentWeightInput: (v: number) => void;
  setCurrentBodyFatInput: (v: number) => void;
  setTargetWeightInput: (v: number) => void;
  setTargetBodyFatInput: (v: number) => void;
  setInjuriesInput: (v: string) => void;
  selectArchetypePreset: (index: number) => void;

  setJourneyStartDateInput: (v: string) => void;
  setBreakfastTimeRangeInput: (v: string) => void;
  setLunchTimeRangeInput: (v: string) => void;
  setWorkoutTimeRangeInput: (v: string) => void;
  setDinnerTimeRangeInput: (v: string) => void;

  pickImage: () => void;
  captureImage: () => void;
  removeImage: (index: number) => void;
  handleGenerate: () => void;
}

export function UploadScreenView({
  imageUris,
  isGeneratingPlan,
  ageInput,
  heightInput,
  currentWeightInput,
  currentBodyFatInput,
  targetWeightInput,
  targetBodyFatInput,
  injuriesInput,

  genderSelected,
  selectedArchetypeIndex,
  handleGenderSwitch,

  journeyStartDateInput,
  breakfastTimeRangeInput,
  lunchTimeRangeInput,
  workoutTimeRangeInput,
  dinnerTimeRangeInput,

  isSaved,
  isSavingProfile,
  setIsSaved,
  handleSaveProfile,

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
}: UploadScreenViewProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Filter presets based on gender
  const filteredPresets = ARCHETYPE_PRESETS.filter((p) => p.gender === genderSelected);
  const activePreset = filteredPresets[selectedArchetypeIndex] || filteredPresets[0];

  const hMeters = heightInput / 100;
  const currentBmi = hMeters > 0 ? (currentWeightInput / (hMeters * hMeters)) : 0;
  const targetBmi = hMeters > 0 ? (targetWeightInput / (hMeters * hMeters)) : 0;
  const maxHeartRate = 220 - ageInput;
  const targetHrMin = Math.round(maxHeartRate * 0.70);
  const targetHrMax = Math.round(maxHeartRate * 0.85);
  const weightDiff = Math.abs(currentWeightInput - targetWeightInput);
  const estimatedWeeks = Math.max(4, Math.ceil(weightDiff / 0.5));

  const exerciseRegimens: Record<string, string> = {
    'male-lean-athletic': 'Functional Strength Training & Calisthenics (3-4x/week)',
    'male-muscular-bulk': 'Progressive Hypertrophy Heavy Weightlifting (4-5x/week)',
    'male-shredded-aesthetic': 'High Intensity Interval Training (HIIT) & Aerobic Circuits (5x/week)',
    'male-toned-fit': 'Pilates, Resistance Conditioning & Mobility flows (3-4x/week)',
    'male-heavy-power': 'Heavy Strength Compound Powerlifting (3-4x/week)',
    'female-hourglass-tone': 'Lower-Body Resistance Splits & Core Stability (3-4x/week)',
    'female-lean-athletic': 'Toning Resistance Workouts & Steady Cardio (4x/week)',
    'female-slim-fit': 'Full-Body Endurance circuits & Yoga flows (3x/week)',
    'female-curvy-athletic': 'Glute Hypertrophy Splits & HIIT sessions (3-4x/week)',
    'female-muscular-physique': 'Upper/Lower Hypertrophy Splits & Core Work (4-5x/week)',
  };
  const activeRegimen = exerciseRegimens[activePreset.id] || 'General Fitness Circuit Training (3x/week)';

  const triggerPhotoUpload = () => {
    if (imageUris.length >= 4) {
      Alert.alert('Limit Reached', 'You can upload a maximum of 4 photos.');
      return;
    }
    Alert.alert('Upload Physique Snapshot', 'Select source:', [
      { text: '📷 Camera', onPress: captureImage },
      { text: '📁 Photo Gallery', onPress: pickImage },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const primaryColor = '#00e676';
  const bgColor = '#050505';
  const cardBg = '#0f0f12';
  const borderColor = '#202025';
  const textColor = '#fafafa';
  const mutedColor = '#8a8a93';

  return (
    <ScrollView
      className="flex-1 bg-transparent"
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >

      {/* 1. DESIRED BODY ARCHETYPE CAROUSEL */}
      <View className="mb-8">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <Grid size={13} color="#00e676" style={{ marginRight: 6 }} />
            <Text className="text-[10px] font-black tracking-widest text-primary uppercase">
              1. Select Target Archetype
            </Text>
          </View>

          {/* Segmented Gender Toggle Switch */}
          <View className="flex-row border border-white/10 bg-white/5 p-0.5 rounded-none">
            <TouchableOpacity
              onPress={() => handleGenderSwitch('male')}
              className={cn(
                'px-3 py-1 rounded-none transition-all',
                genderSelected === 'male' ? 'bg-primary border-primary' : 'bg-transparent'
              )}
            >
              <Text
                className={cn(
                  'text-[9px] font-black tracking-widest uppercase',
                  genderSelected === 'male' ? 'text-black' : 'text-muted-foreground'
                )}
              >
                Male
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleGenderSwitch('female')}
              className={cn(
                'px-3 py-1 rounded-none transition-all',
                genderSelected === 'female' ? 'bg-primary border-primary' : 'bg-transparent'
              )}
            >
              <Text
                className={cn(
                  'text-[9px] font-black tracking-widest uppercase',
                  genderSelected === 'female' ? 'text-black' : 'text-muted-foreground'
                )}
              >
                Female
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Dynamic Horizontal Image list */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingRight: 20 }}
        >
          {filteredPresets.map((preset, idx) => {
            const isSelected = idx === selectedArchetypeIndex;
            return (
              <TouchableOpacity
                key={preset.id}
                onPress={() => selectArchetypePreset(idx)}
                activeOpacity={0.7}
                style={{
                  width: 128,
                  backgroundColor: bgColor,
                  borderWidth: 2,
                  borderColor: isSelected ? primaryColor : borderColor,
                  padding: 12,
                  alignItems: 'center',
                }}
              >
                <Image
                  source={preset.asset}
                  style={{ width: 80, height: 80, marginBottom: 8, borderRadius: 0 }}
                  resizeMode="cover"
                />
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: '900',
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    textAlign: 'center',
                    color: isSelected ? primaryColor : mutedColor,
                  }}
                  numberOfLines={1}
                >
                  {preset.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Selected Preset Description */}
        <View
          style={{
            marginTop: 12,
            backgroundColor: bgColor,
            borderWidth: 1,
            borderColor: borderColor,
            padding: 12,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: '900', color: textColor, textTransform: 'uppercase', letterSpacing: 1 }}>
            {activePreset.name}:{' '}
            <Text style={{ fontWeight: '400', color: mutedColor, textTransform: 'none', letterSpacing: 0 }}>
              {activePreset.description}
            </Text>
          </Text>
        </View>
      </View>

      {/* 2. USER PROGRESS PHOTOS */}
      <View className="mb-8">
        <View className="flex-row items-center mb-3">
          <Camera size={13} color="#00e676" style={{ marginRight: 6 }} />
          <Text className="text-[10px] font-black tracking-widest text-primary uppercase">
            2. Upload Current Physique Snapshots ({imageUris.length}/4)
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingRight: 20 }}
        >
          {imageUris.map((uri, index) => (
            <View
              key={index}
              style={{
                width: 112, height: 112,
                borderWidth: 1, borderColor: borderColor,
                backgroundColor: bgColor,
                position: 'relative',
              }}
            >
              <Image source={{ uri }} style={{ width: '100%', height: '100%' }} />
              {!isSaved && (
                <TouchableOpacity
                  onPress={() => removeImage(index)}
                  style={{
                    position: 'absolute', top: 4, right: 4,
                    backgroundColor: '#ef4444',
                    width: 20, height: 20,
                    alignItems: 'center', justifyContent: 'center',
                    borderWidth: 1, borderColor: '#000',
                  }}
                >
                  <Text style={{ fontSize: 9, color: '#fff', fontWeight: '900' }}>✕</Text>
                </TouchableOpacity>
              )}
              <View
                style={{
                  position: 'absolute', bottom: 4, left: 4,
                  backgroundColor: 'rgba(0,0,0,0.75)',
                  paddingHorizontal: 4, paddingVertical: 2,
                  borderWidth: 1, borderColor: borderColor,
                }}
              >
                <Text style={{ fontSize: 8, color: '#fff', fontWeight: '700', letterSpacing: 1 }}>
                  View {index + 1}
                </Text>
              </View>
            </View>
          ))}

          {imageUris.length < 4 && !isSaved && (
            <TouchableOpacity
              onPress={triggerPhotoUpload}
              style={{
                width: 112, height: 112,
                borderWidth: 2, borderStyle: 'dashed', borderColor: borderColor,
                backgroundColor: bgColor,
                alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 24, color: primaryColor, fontWeight: '700' }}>+</Text>
              <Text style={{ fontSize: 9, color: mutedColor, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase', marginTop: 4 }}>
                Add Photo
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>

      {/* 3A. CURRENT BASELINE BIOMETRICS */}
      <Card glow="coral" className="mb-6">
        <CardHeader>
          <View className="flex-row items-center">
            <BarChart2 size={14} color="#ff007f" style={{ marginRight: 6 }} />
            <CardTitle className="text-[#ff007f] tracking-widest text-sm font-black uppercase">
              Current Baseline Biometrics
            </CardTitle>
          </View>
          <CardDescription>Slide the ruler wheels to set baseline stats</CardDescription>
        </CardHeader>
        <CardContent style={{ gap: 24 }}>
          <View>
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-2">Age</Text>
            <RulerPicker min={16} max={90} value={ageInput} onChange={setAgeInput} unit="years" disabled={isSaved} />
          </View>
          <View>
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-2">Height</Text>
            <RulerPicker min={120} max={220} value={heightInput} onChange={setHeightInput} unit="cm" disabled={isSaved} />
          </View>
          <View>
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-2">Current Weight</Text>
            <RulerPicker min={40} max={150} value={currentWeightInput} onChange={setCurrentWeightInput} unit="kg" disabled={isSaved} />
          </View>
          <View>
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-2">Current Body Fat</Text>
            <RulerPicker min={3} max={50} value={currentBodyFatInput} onChange={setCurrentBodyFatInput} unit="%" disabled={isSaved} />
          </View>

          {/* BMI Output */}
          <View>
            <Text className="text-[10px] font-black tracking-widest text-muted-foreground uppercase mb-1.5">
              Calculated Baseline BMI
            </Text>
            <View
              style={{
                height: 48, borderWidth: 1, borderColor: borderColor,
                backgroundColor: '#0a0a0c',
                paddingHorizontal: 16, justifyContent: 'center',
              }}
            >
              <Text style={{ color: textColor, fontSize: 16, fontWeight: '700' }}>
                {isNaN(currentBmi) ? '0.0' : currentBmi.toFixed(1)}
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 3B. DESIRED TARGET GOALS */}
      <Card glow="lime" className="mb-6">
        <CardHeader>
          <View className="flex-row items-center">
            <Target size={14} color="#00e676" style={{ marginRight: 6 }} />
            <CardTitle className="text-primary tracking-widest text-sm font-black uppercase">
              Desired Target Goals
            </CardTitle>
          </View>
          <CardDescription>Select targets for the physique blueprint</CardDescription>
        </CardHeader>
        <CardContent style={{ gap: 24 }}>
          <View>
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-2">Target Weight</Text>
            <RulerPicker min={40} max={150} value={targetWeightInput} onChange={setTargetWeightInput} unit="kg" disabled={isSaved} />
          </View>
          <View>
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-2">Target Body Fat</Text>
            <RulerPicker min={3} max={50} value={targetBodyFatInput} onChange={setTargetBodyFatInput} unit="%" disabled={isSaved} />
          </View>

          {/* Target BMI Output */}
          <View>
            <Text className="text-[10px] font-black tracking-widest text-muted-foreground uppercase mb-1.5">
              Projected Target BMI
            </Text>
            <View
              style={{
                height: 48, borderWidth: 1, borderColor: borderColor,
                backgroundColor: '#0a0a0c',
                paddingHorizontal: 16, justifyContent: 'center',
              }}
            >
              <Text style={{ color: primaryColor, fontSize: 16, fontWeight: '700' }}>
                {isNaN(targetBmi) ? '0.0' : targetBmi.toFixed(1)}
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 4. JOURNEY SCHEDULE CONFIGURATION */}
      <Card glow="gold" className="mb-6">
        <CardHeader>
          <View className="flex-row items-center">
            <Clock size={14} color="#fafafa" style={{ marginRight: 6 }} />
            <CardTitle className="text-foreground tracking-widest text-sm font-black uppercase">
              4. Journey Schedule Configuration
            </CardTitle>
          </View>
        </CardHeader>
        <CardContent style={{ gap: 20 }}>
          {/* Journey Start Date */}
          <View>
            <Text className="text-xs font-black tracking-widest text-muted-foreground uppercase mb-1.5">
              Journey Start Date
            </Text>
            <TouchableOpacity
              onPress={() => !isSaved && setShowDatePicker(!showDatePicker)}
              activeOpacity={isSaved ? 1 : 0.7}
              style={{
                height: 48,
                borderWidth: 1, borderColor: borderColor,
                backgroundColor: '#0a0a0c',
                paddingHorizontal: 16,
                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                opacity: isSaved ? 0.5 : 1,
              }}
            >
              <View className="flex-row items-center">
                <Calendar size={12} color="#00e676" style={{ marginRight: 6 }} />
                <Text style={{ color: textColor, fontSize: 12, fontWeight: '700' }}>
                  {(() => {
                    try {
                      const d = new Date(journeyStartDateInput);
                      if (isNaN(d.getTime())) return journeyStartDateInput;
                      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                    } catch { return journeyStartDateInput; }
                  })()}
                </Text>
              </View>
              {!isSaved && (
                <Text style={{ color: primaryColor, fontSize: 10, fontWeight: '900', textTransform: 'uppercase' }}>
                  {showDatePicker ? 'Close' : 'Select'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <View
              style={{
                backgroundColor: cardBg,
                padding: 12,
                borderWidth: 1, borderColor: borderColor,
                gap: 8,
              }}
            >
              <DateTimePicker
                value={(() => {
                  const d = new Date(journeyStartDateInput);
                  return isNaN(d.getTime()) ? new Date() : d;
                })()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event: any, selectedDate?: Date) => {
                  if (Platform.OS === 'android') setShowDatePicker(false);
                  if (selectedDate) {
                    setJourneyStartDateInput(selectedDate.toISOString().split('T')[0]);
                  }
                }}
                textColor="#ffffff"
              />
              {Platform.OS === 'ios' && (
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  style={{
                    backgroundColor: '#1e1e24',
                    borderWidth: 1, borderColor: borderColor,
                    paddingVertical: 10, alignItems: 'center',
                  }}
                >
                  <Text style={{ color: primaryColor, fontSize: 10, fontWeight: '900', textTransform: 'uppercase' }}>
                    Confirm Date
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Input
                label="Breakfast Window"
                placeholder="e.g. 08:00 - 09:00"
                value={breakfastTimeRangeInput}
                onChangeText={setBreakfastTimeRangeInput}
                editable={!isSaved}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="Lunch Window"
                placeholder="e.g. 13:00 - 14:00"
                value={lunchTimeRangeInput}
                onChangeText={setLunchTimeRangeInput}
                editable={!isSaved}
              />
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Input
                label="Workout Window"
                placeholder="e.g. 18:00 - 19:00"
                value={workoutTimeRangeInput}
                onChangeText={setWorkoutTimeRangeInput}
                editable={!isSaved}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label="Dinner Window"
                placeholder="e.g. 20:30 - 21:30"
                value={dinnerTimeRangeInput}
                onChangeText={setDinnerTimeRangeInput}
                editable={!isSaved}
              />
            </View>
          </View>

          <Input
            label="Orthopedic / Injury Exclusions"
            placeholder="e.g. knee pain, lower back stiffness"
            value={injuriesInput}
            onChangeText={setInjuriesInput}
            editable={!isSaved}
          />
        </CardContent>
      </Card>

      {/* Blueprint Gap Assessment Projections */}
      <View
        style={{
          backgroundColor: bgColor,
          borderWidth: 1, borderColor: borderColor,
          padding: 16,
          marginBottom: 24,
          gap: 12,
        }}
      >
        <Text
          style={{
            fontSize: 9, fontWeight: '900', letterSpacing: 3,
            color: primaryColor, textTransform: 'uppercase',
            borderBottomWidth: 1, borderBottomColor: borderColor,
            paddingBottom: 6,
          }}
        >
          Blueprint Gap Assessment Projections
        </Text>

        {[
          { label: 'Projected weight gap difference:', value: `${Math.abs(currentWeightInput - targetWeightInput).toFixed(1)} kg`, accent: false },
          { label: 'Body fat reduction target delta:', value: `${Math.max(0, currentBodyFatInput - targetBodyFatInput).toFixed(1)}%`, accent: true },
          { label: 'Estimated Time to Target:', value: `~${estimatedWeeks} Weeks (@0.5kg/wk)`, accent: true },
          { label: 'Aerobic Heart Rate Zone:', value: `${targetHrMin} - ${targetHrMax} BPM`, accent: false },
        ].map((row, i) => (
          <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 10, color: mutedColor }}>{row.label}</Text>
            <Text style={{ fontSize: 10, color: row.accent ? primaryColor : textColor, fontWeight: '900' }}>{row.value}</Text>
          </View>
        ))}

        <View style={{ borderTopWidth: 1, borderTopColor: borderColor, paddingTop: 8 }}>
          <Text style={{ fontSize: 8, color: mutedColor, fontWeight: '900', textTransform: 'uppercase', marginBottom: 4 }}>
            Recommended Exercise Program
          </Text>
          <Text style={{ fontSize: 11, color: textColor, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>
            {activeRegimen}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={{ gap: 12, marginBottom: 8 }}>
        {!isSaved ? (
          <Button
            variant="default"
            className="w-full rounded-none h-14 flex-row items-center justify-center"
            loading={isSavingProfile}
            onPress={handleSaveProfile}
          >
            <Save size={12} color="#000000" style={{ marginRight: 6 }} />
            <Text className="text-black font-black tracking-widest uppercase text-xs">
              Save Configuration Settings
            </Text>
          </Button>
        ) : (
          <Button
            variant="secondary"
            className="w-full border border-border rounded-none h-14 flex-row items-center justify-center"
            onPress={() => setIsSaved(false)}
          >
            <Unlock size={12} color="#000000" style={{ marginRight: 6 }} />
            <Text className="text-black font-black tracking-widest uppercase text-xs">
              Edit Settings Configuration
            </Text>
          </Button>
        )}

        <Button
          className={cn(
            "w-full rounded-none h-14 border flex-row items-center justify-center",
            isSaved ? "" : "opacity-40"
          )}
          variant={isSaved ? "default" : "outline"}
          disabled={!isSaved}
          loading={isGeneratingPlan}
          onPress={handleGenerate}
        >
          <Cpu
            size={12}
            color={isSaved ? '#000000' : '#8a8a93'}
            style={{ marginRight: 6 }}
          />
          <Text
            className={cn(
              "font-black tracking-widest uppercase text-xs",
              isSaved ? "text-black" : "text-muted-foreground"
            )}
          >
            Generate AI Blueprint Plan
          </Text>
        </Button>
      </View>
    </ScrollView>
  );
}
