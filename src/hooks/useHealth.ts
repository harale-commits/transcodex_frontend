import { useQuery } from '@tanstack/react-query';
import { fetchHealth } from '@/api/health';
import { queryKeys } from './queryKeys';

export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: fetchHealth,
    refetchInterval: 15000,
    retry: 1,
  });
}
