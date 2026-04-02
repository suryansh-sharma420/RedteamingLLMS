import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { EvalDetail } from '@/lib/api';

export const useEvalDetail = (id: string | undefined) => {
  return useQuery<EvalDetail>({
    queryKey: ['eval', id],
    queryFn: () => api.getEvalById(id!),
    enabled: !!id,
  });
};

export const useUpdateEvalName = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, description }: { id: string; description: string }) =>
      api.updateEvalName(id, description),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['eval', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['evals'] });
    },
  });
};

export const useDeleteEval = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => api.deleteEval(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['evals'] });
    },
  });
};

export const useRateResult = (evalId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ resultId, data }: { resultId: string; data: any }) =>
      api.rateResult(evalId, resultId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eval', evalId] });
    },
  });
};

export const useCopyEval = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.copyEval(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['evals'] });
    },
  });
};
