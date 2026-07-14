import React from 'react';
import { View, ScrollView, Image } from 'react-native';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Text } from '../../../components/ui/text';

interface UploadScreenViewProps {
  imageUri: string | null;
  isGeneratingPlan: boolean;
  currentWeightInput: string;
  targetWeightInput: string;
  archetypeInput: string;
  injuriesInput: string;
  setCurrentWeightInput: (v: string) => void;
  setTargetWeightInput: (v: string) => void;
  setArchetypeInput: (v: string) => void;
  setInjuriesInput: (v: string) => void;
  pickImage: () => void;
  captureImage: () => void;
  handleGenerate: () => void;
}

export function UploadScreenView({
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
}: UploadScreenViewProps) {
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 20 }}>
      <Card className="border-border">
        <CardHeader className="border-b border-border/40 pb-4">
          <CardTitle className="text-foreground tracking-widest text-lg font-black uppercase">
            Physique Enrollment
          </CardTitle>
          <CardDescription className="text-muted-foreground tracking-wider text-xs font-semibold uppercase mt-1">
            Constructing a high-contrast physical blueprint
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-5">
          {/* Visual Canvas Display */}
          <View className="items-center justify-center border border-border bg-input h-52 overflow-hidden mb-2 rounded-none">
            {imageUri ? (
              <Image source={{ uri: imageUri }} className="w-full h-full object-cover" />
            ) : (
              <View className="items-center p-6 space-y-4">
                <Text className="text-muted-foreground text-center text-xs tracking-widest font-black uppercase">
                  No Snapshot Configured
                </Text>
                <View className="flex-row space-x-3">
                  <Button variant="outline" size="sm" onPress={pickImage} className="border-border">
                    <Text className="text-xs font-black tracking-widest uppercase">Gallery</Text>
                  </Button>
                  <Button variant="outline" size="sm" onPress={captureImage} className="border-border">
                    <Text className="text-xs font-black tracking-widest uppercase">Camera</Text>
                  </Button>
                </View>
              </View>
            )}
          </View>

          {/* Grid Inputs */}
          <View className="space-y-4">
            <View className="flex-row space-x-3">
              <View className="flex-1">
                <Input
                  label="Current Mass (kg)"
                  keyboardType="numeric"
                  value={currentWeightInput}
                  onChangeText={setCurrentWeightInput}
                />
              </View>
              <View className="flex-1">
                <Input
                  label="Target Mass (kg)"
                  keyboardType="numeric"
                  value={targetWeightInput}
                  onChangeText={setTargetWeightInput}
                />
              </View>
            </View>

            <Input
              label="Target Archetype Profile"
              placeholder="e.g. lean-athletic, bulk"
              value={archetypeInput}
              onChangeText={setArchetypeInput}
            />

            <Input
              label="Orthopedic / Injury Exclusions"
              placeholder="e.g. knee pain, shoulder stiffness"
              value={injuriesInput}
              onChangeText={setInjuriesInput}
            />
          </View>

          {/* Generate Button */}
          <Button
            className="w-full bg-primary border-primary rounded-none h-14 mt-4"
            loading={isGeneratingPlan}
            onPress={handleGenerate}
          >
            <Text className="text-black font-black tracking-widest uppercase text-sm">
              Generate Blueprint
            </Text>
          </Button>
        </CardContent>
      </Card>
    </ScrollView>
  );
}
