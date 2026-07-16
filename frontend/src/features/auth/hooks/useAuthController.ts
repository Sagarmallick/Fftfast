import { useState } from 'react';
import { Alert } from 'react-native';
import { supabase } from '../../../lib/supabase';

export function useAuthController() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Validation Error', 'Please specify both email and password.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Validation Error', 'Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && !displayName) {
      Alert.alert('Validation Error', 'Please specify your display name.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Warm up the iOS Simulator network stack before the real auth request.
      // iOS 18.4 simulators drop the first fetch after idle periods.
      try {
        const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
        if (supabaseUrl) {
          await fetch(supabaseUrl, { method: 'HEAD' }).catch(() => {});
        }
      } catch {
        // Warm-up failure is fine — continue to the real request
      }

      if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
        Alert.alert('Welcome Back', 'Session verified.');
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
              phone_number: phone,
            },
          },
        });

        if (signUpError) throw signUpError;
        
        if (data.session) {
          Alert.alert('Signup Successful', 'Welcome aboard.');
        } else {
          Alert.alert('Verify Account', 'Registration successful. If email confirmations are enabled, check your inbox.');
        }
      }
    } catch (err: any) {
      const msg = err?.message || 'Authentication failed.';
      console.error('Authentication error:', msg);

      // Give a friendlier message for iOS simulator network issues
      if (msg.includes('network connection was lost') || msg.includes('fetch failed')) {
        setError('Network error — iOS Simulator network may be unstable. Try resetting the simulator (Device > Erase All Content and Settings) or use a physical device.');
        Alert.alert(
          'Network Error',
          'The iOS Simulator network dropped the connection. This is a known iOS 18.4 simulator bug.\n\nTry:\n1. Reset the simulator (Device > Erase All Content and Settings)\n2. Use a different simulator version (e.g. iOS 18.3)\n3. Test on a physical device',
        );
      } else {
        setError(msg);
        Alert.alert('Authentication Failed', msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode((prev) => (prev === 'login' ? 'signup' : 'login'));
    setError(null);
  };

  return {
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
  };
}
