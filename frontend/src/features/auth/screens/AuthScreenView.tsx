import React from 'react';
import { View, ScrollView, TouchableOpacity, Dimensions, Keyboard, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, CardContent, CardHeader } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Text } from '../../../components/ui/text';
import { cn } from '../../../lib/utils';

interface AuthScreenViewProps {
  email: string;
  password: string;
  displayName: string;
  phone: string;
  mode: 'login' | 'signup';
  loading: boolean;
  error: string | null;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  setDisplayName: (v: string) => void;
  setPhone: (v: string) => void;
  handleAuth: () => void;
  switchMode: () => void;
}

// Renders a high-fidelity white math grid overlay
function MathGridBackground() {
  const spacing = 28; // Spacing for graph lining
  const linesCount = 45; // Density of grid
  
  return (
    <View style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'transparent', // Transparent canvas to let radial glows shine through
      overflow: 'hidden'
    }}>
      {/* Horizontal grid markings */}
      {Array.from({ length: linesCount }).map((_, i) => (
        <View
          key={`h-${i}`}
          style={{
            position: 'absolute',
            top: i * spacing,
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
          }}
        />
      ))}
      {/* Vertical grid markings */}
      {Array.from({ length: linesCount }).map((_, i) => (
        <View
          key={`v-${i}`}
          style={{
            position: 'absolute',
            left: i * spacing,
            top: 0,
            bottom: 0,
            width: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.22)',
          }}
        />
      ))}
    </View>
  );
}

export function AuthScreenView({
  email,
  password,
  displayName,
  phone,
  mode,
  loading,
  error,
  setEmail,
  setPassword,
  setDisplayName,
  setPhone,
  handleAuth,
  switchMode,
}: AuthScreenViewProps) {
  const isLogin = mode === 'login';

  return (
    <View className="flex-1">
      {/* Green Math grid lining background */}
      <MathGridBackground />

      <SafeAreaView className="flex-1 justify-center z-10">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          
          {/* Header branding */}
          <View className="items-center mb-10 bg-card py-4 px-6 border-2 border-border self-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <Text className="text-2xl font-serif font-bold tracking-[0.2em] text-primary uppercase text-center">
              Fit Fast
            </Text>
            <Text className="text-[9px] text-foreground font-black tracking-widest uppercase mt-1">
              Visual Body Transformation Ledger
            </Text>
          </View>

          {/* High contrast theme-aware card overlay */}
          <Card glow="lime" className="rounded-none shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] border-2">
            
            {/* Flat navigation tabs */}
            <View className="flex-row border-b border-border pb-3 mb-6">
              <TouchableOpacity
                onPress={!isLogin ? switchMode : undefined}
                className={cn(
                  'flex-1 pb-2 items-center border-b-2 transition-all',
                  isLogin ? 'border-primary' : 'border-transparent'
                )}
              >
                <Text
                  className={cn(
                    'text-xs font-black tracking-widest uppercase',
                    isLogin ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  Sign In
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={isLogin ? switchMode : undefined}
                className={cn(
                  'flex-1 pb-2 items-center border-b-2 transition-all',
                  !isLogin ? 'border-primary' : 'border-transparent'
                )}
              >
                <Text
                  className={cn(
                    'text-xs font-black tracking-widest uppercase',
                    !isLogin ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  Enroll
                </Text>
              </TouchableOpacity>
            </View>

            {/* Inputs Section */}
            <View className="space-y-4">
              {!isLogin && (
                <>
                  <Input
                    label="Display Identity"
                    placeholder="e.g. Sagar Mallick"
                    autoCapitalize="words"
                    value={displayName}
                    onChangeText={setDisplayName}
                  />

                  <Input
                    label="Phone Contact Network"
                    placeholder="e.g. +91 98765 43210"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </>
              )}

              <Input
                label="Email Address"
                placeholder="e.g. member@fitfast.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <Input
                label="Password Access Key"
                placeholder="••••••••"
                secureTextEntry
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {error && (
              <Text className="text-xs font-bold text-[#ff007f] uppercase tracking-wider text-center mt-4">
                {error}
              </Text>
            )}

            {/* Premium Mint Green Action Button */}
            <Button
              className="w-full bg-primary border-primary rounded-none h-14 mt-6"
              loading={loading}
              onPress={handleAuth}
            >
              <Text className="text-primary-foreground font-black tracking-widest uppercase text-sm">
                {isLogin ? 'Verify Credentials' : 'Create Account'}
              </Text>
            </Button>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
