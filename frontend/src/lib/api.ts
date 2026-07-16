import { supabase } from './supabase';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:5001/api';

/**
 * Standard fetch response envelope
 */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  error?: string;
}

/**
 * Custom fetch wrapper with retry capability for transient network losses
 */
async function fetchWithRetry(url: string, init?: RequestInit): Promise<Response> {
  const MAX_RETRIES = 3;
  let lastError: any;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      return await fetch(url, init);
    } catch (err: any) {
      lastError = err;
      const msg = err?.message || '';
      // Retry on network drops or simulator bridges
      if (msg.includes('network connection was lost') || msg.includes('Network request failed')) {
        await new Promise((r) => setTimeout(r, 200 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

/**
 * Helper to generate default bearer token headers dynamically from active Supabase sessions
 */
const getHeaders = async () => {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token || 'mock-supabase-jwt-token-val';
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  } catch {
    return {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer mock-supabase-jwt-token-val',
    };
  }
};

export async function apiRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any
): Promise<ApiResponse<T>> {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = await getHeaders();
    
    const response = await fetchWithRetry(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorJson;
      try {
        errorJson = JSON.parse(errorText);
      } catch {
        // Not JSON
      }
      throw new Error(errorJson?.error || errorJson?.message || `API request failed with status ${response.status}`);
    }

    return (await response.json()) as ApiResponse<T>;
  } catch (error: any) {
    console.warn(`[API Client Warning] Request to ${endpoint} failed. Error details:`, error.message);
    throw error;
  }
}
