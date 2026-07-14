const API_BASE_URL = 'http://localhost:5001/api';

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
 * Helper to generate default bearer token headers for Supabase auth stubs
 */
const getHeaders = () => {
  return {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer mock-supabase-jwt-token-val', // Placeholder for actual user JWT token
  };
};

export async function apiRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any
): Promise<ApiResponse<T>> {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      method,
      headers: getHeaders(),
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
    console.warn(`[API Client Warning] Request to ${endpoint} failed. Using stub data. Error details:`, error.message);
    throw error;
  }
}
