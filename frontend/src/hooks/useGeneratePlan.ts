import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../lib/api';

export interface IMilestone {
  week: number;
  weightTarget: number;
  focusArea: string;
}

export interface ITransformationPlan {
  _id: string;
  userId: string;
  originalImageUrl?: string;
  targetPhysiqueArchetypeId: string;
  currentWeight: number;
  targetWeight: number;
  estimatedWeeks: number;
  dailyMacroTargets: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
  };
  milestones: IMilestone[];
  createdAt: string;
}

interface GeneratePlanPayload {
  currentWeight: number;
  targetWeight: number;
  originalImageUrl?: string;
}

export function useGeneratePlan() {
  const queryClient = useQueryClient();

  // Fetch the active transformation plan
  const activePlanQuery = useQuery<ITransformationPlan | null>({
    queryKey: ['activePlan'],
    queryFn: async () => {
      try {
        const response = await apiRequest<ITransformationPlan>('/transformation/active');
        return response.data;
      } catch (error) {
        // Return null instead of breaking if no plan is set up yet
        return null;
      }
    },
  });

  // Setup user profile settings
  const setupProfileMutation = useMutation({
    mutationFn: async (payload: {
      baselineWeight?: number;
      baselineBodyFat?: number;
      injuries?: string[];
      bloodGroup?: string;
      targetPhysiqueArchetypeId?: string;
    }) => {
      const response = await apiRequest<any>('/transformation/setup', 'POST', payload);
      return response.data;
    },
  });

  // Mutate/generate new transformation blueprint
  const generatePlanMutation = useMutation({
    mutationFn: async (payload: GeneratePlanPayload) => {
      const response = await apiRequest<ITransformationPlan>('/transformation/generate', 'POST', payload);
      return response.data;
    },
    onSuccess: (data) => {
      // Hydrate local cache
      queryClient.setQueryData(['activePlan'], data);
      queryClient.invalidateQueries({ queryKey: ['activePlan'] });
    },
  });

  return {
    activePlan: activePlanQuery.data,
    isLoadingActivePlan: activePlanQuery.isLoading,
    isErrorActivePlan: activePlanQuery.isError,
    refetchActivePlan: activePlanQuery.refetch,
    
    setupProfile: setupProfileMutation.mutateAsync,
    isSettingUpProfile: setupProfileMutation.isPending,
    
    generatePlan: generatePlanMutation.mutateAsync,
    isGeneratingPlan: generatePlanMutation.isPending,
  };
}
