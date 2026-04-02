import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { EvalSummary } from '@/lib/api';
import { mockEvals } from '@/data/mockEvals';

export const useEvals = () => {
  return useQuery<{ data: EvalSummary[]; isMock: boolean }>({
    queryKey: ['evals'],
    queryFn: async () => {
      try {
        const data = await api.getResults();
        return { data, isMock: false };
      } catch (error) {
        console.warn('API fetch failed, falling back to mock data:', error);
        return { data: mockEvals, isMock: true };
      }
    },
    // We want the fallback to be robust, so we don't treat a fetch failure as an "error" for React Query
    // if we have mock data to show instead.
    retry: false,
  });
};
