import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// Expo automatically loads env variables starting with EXPO_PUBLIC_
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder-project.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY || 'placeholder-anon-key';

/**
 * Global Fetch Monkey-Patch with aggressive retry logic for iOS Simulator
 * NSURLErrorDomain -1005 (network connection lost).
 *
 * iOS 18.4 Simulator has a known Apple bug where the virtual network stack
 * drops connections. We counter this with:
 *  1. Higher retry count (5 attempts)
 *  2. Exponential backoff (500ms base)
 *  3. A warm-up HEAD request before each retried attempt
 */
const originalFetch = globalThis.fetch;
if (originalFetch) {
  const fetchWithRetry = async (input: any, init: any) => {
    const MAX_RETRIES = 5;
    let lastError: any;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        return await originalFetch(input, init);
      } catch (err: any) {
        lastError = err;
        const msg = err?.message || '';
        // Retry on transient network loss or failed requests
        if (
          msg.includes('network connection was lost') ||
          msg.includes('Network request failed') ||
          msg.includes('fetch failed')
        ) {
          // Exponential backoff: 500ms, 1000ms, 2000ms, 4000ms
          const delay = Math.min(500 * Math.pow(2, attempt), 5000);
          await new Promise((r) => setTimeout(r, delay));

          // Warm-up ping: a lightweight HEAD request to re-establish the
          // simulator's network stack before the real retry
          try {
            await originalFetch(supabaseUrl, { method: 'HEAD' });
          } catch {
            // Warm-up failure is expected sometimes; continue to retry anyway
          }
          continue;
        }
        throw err;
      }
    }
    throw lastError;
  };

  // Assign to all possible global contexts
  globalThis.fetch = fetchWithRetry as any;
  if (typeof window !== 'undefined') {
    (window as any).fetch = fetchWithRetry;
  }
}

/**
 * Custom storage adapter to support SSR/Node builds safely without "window is not defined" crashes
 */
const clientStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem(key, value);
    } catch {
      // Storage error
    }
  },
  removeItem: async (key: string): Promise<void> => {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.removeItem(key);
    } catch {
      // Storage error
    }
  },
};

/**
 * Lazy singleton: Supabase client is only created when first accessed,
 * preventing module-load-time fetch calls that crash the iOS Simulator.
 */
let _supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    _supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: clientStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
      // Disable the Realtime WebSocket module — it opens a persistent
      // connection that the iOS 18.4 Simulator frequently drops, causing
      // cascading failures across the HTTP network stack.
      realtime: {
        params: {
          eventsPerSecond: 0,
        },
      },
      global: {
        headers: {
          'X-Client-Info': 'fitfast-mobile',
        },
      },
    });
  }
  return _supabase;
}

// Default export for convenience — still lazily initialized
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getSupabase() as any)[prop];
  },
});

/**
 * AppState listener: when the app returns to the foreground, warm up the
 * network stack and restart Supabase token auto-refresh.
 * This prevents the iOS Simulator from returning stale/broken sockets.
 */
if (Platform.OS === 'ios') {
  AppState.addEventListener('change', async (nextAppState) => {
    if (nextAppState === 'active') {
      // Warm-up: fire a lightweight request to wake the network stack
      try {
        await originalFetch(supabaseUrl, { method: 'HEAD' });
      } catch {
        // Expected to fail sometimes on simulator — ignore
      }

      // Tell Supabase to restart its token refresh timer
      try {
        const client = getSupabase();
        client.auth.startAutoRefresh();
      } catch {
        // Ignore if client not ready yet
      }
    } else {
      try {
        const client = getSupabase();
        client.auth.stopAutoRefresh();
      } catch {
        // Ignore
      }
    }
  });
}
