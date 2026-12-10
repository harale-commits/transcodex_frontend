import { useQuery } from '@tanstack/react-query';
import { fetchStats } from '@/api/stats';
import { useSSE } from '@/context/SSEProvider';
import { queryKeys } from './queryKeys';

export function useStats() {
  const { connectionState } = useSSE();
  const sseDisconnected = connectionState !== 'connected';

  return useQuery({
    queryKey: queryKeys.stats,
    queryFn: fetchStats,
    // Poll every 5s when SSE is down; otherwise rely on SSE invalidations + gentle 30s safety sync
    refetchInterval: sseDisconnected ? 5000 : 30000,
  });
}
