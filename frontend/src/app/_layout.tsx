import '../global.css';
import { DarkTheme, ThemeProvider } from 'expo-router';
import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { View, ActivityIndicator } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthController } from '../features/auth/hooks/useAuthController';
import { AuthScreenView } from '../features/auth/screens/AuthScreenView';
import { RadialGlowBackground } from '../components/ui/RadialGlowBackground';

// Prevent splash screen from auto-hiding until assets are loaded
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const authController = useAuthController();

  useEffect(() => {
    // Hide splash screen after initialization is done
    SplashScreen.hideAsync();

    // Check current active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
    });

    // Listen to live authentication state transitions
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={DarkTheme}>
        <RadialGlowBackground>
          {isAuthenticated === null ? (
            <View style={{ flex: 1, backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="small" color="#00e676" />
            </View>
          ) : isAuthenticated ? (
            <Slot />
          ) : (
            <AuthScreenView {...authController} />
          )}
        </RadialGlowBackground>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
