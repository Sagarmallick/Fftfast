import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../lib/api';

export interface IMacros {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface ICorrectionFlags {
  brushed_with_ghee: boolean;
  restaurant_oily: boolean;
  large_portion: boolean;
  extra_protein: boolean;
}

export interface IMealLog {
  _id: string;
  mealName: string;
  imageUrl?: string;
  estimatedMacros: IMacros;
  userOverriddenMacros?: IMacros;
  correctionFlags: ICorrectionFlags;
  corrected: boolean;
  loggedAt: string;
}

export interface IDailySummary {
  userId: string;
  date: string;
  meals: IMealLog[];
  totalMacrosLogged: IMacros;
}

interface LogMealPayload {
  base64Image: string;
  mimeType?: string;
  date?: string;
}

interface CorrectMealPayload {
  date: string;
  mealId: string;
  flags: Partial<ICorrectionFlags>;
}

export function useLogMeal(dateString?: string) {
  const queryClient = useQueryClient();
  const targetDate = dateString || new Date().toISOString().split('T')[0];

  // Fetch the daily nutrition summary
  const dailySummaryQuery = useQuery<IDailySummary>({
    queryKey: ['dailySummary', targetDate],
    queryFn: async () => {
      const response = await apiRequest<IDailySummary>(`/tracker/summary?date=${targetDate}`);
      return response.data;
    },
  });

  // Log a new meal from base64 image data
  const logMealMutation = useMutation({
    mutationFn: async (payload: LogMealPayload) => {
      const response = await apiRequest<{ log: IDailySummary; latestMeal: IMealLog }>(
        '/tracker/meal',
        'POST',
        { date: targetDate, ...payload }
      );
      return response.data;
    },
    onSuccess: (data) => {
      // Optimistically overwrite the cache
      queryClient.setQueryData(['dailySummary', targetDate], data.log);
      queryClient.invalidateQueries({ queryKey: ['dailySummary', targetDate] });
    },
  });

  // Adjust meal correction toggles
  const correctMealFlagsMutation = useMutation({
    mutationFn: async (payload: CorrectMealPayload) => {
      const response = await apiRequest<{ log: IDailySummary; updatedMeal: IMealLog }>(
        '/tracker/correct',
        'POST',
        payload
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['dailySummary', targetDate], data.log);
      queryClient.invalidateQueries({ queryKey: ['dailySummary', targetDate] });
    },
  });

  // Delete a logged meal
  const deleteMealMutation = useMutation({
    mutationFn: async (mealId: string) => {
      const response = await apiRequest<{ log: IDailySummary }>(
        '/tracker/meal',
        'DELETE',
        { mealId }
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['dailySummary', targetDate], data.log);
      queryClient.invalidateQueries({ queryKey: ['dailySummary', targetDate] });
    },
  });

  return {
    dailySummary: dailySummaryQuery.data,
    isLoadingSummary: dailySummaryQuery.isLoading,
    refetchSummary: dailySummaryQuery.refetch,

    logMeal: logMealMutation.mutateAsync,
    isLoggingMeal: logMealMutation.isPending,

    correctMealFlags: correctMealFlagsMutation.mutateAsync,
    isCorrectingMeal: correctMealFlagsMutation.isPending,

    deleteMeal: deleteMealMutation.mutateAsync,
    isDeletingMeal: deleteMealMutation.isPending,
  };
}
