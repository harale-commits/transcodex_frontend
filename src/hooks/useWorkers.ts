import { useQuery } from '@tanstack/react-query';
import { fetchWorkers } from '@/api/workers';
import { useSSE } from '@/context/SSEProvider';
import { queryKeys } from './queryKeys';

export function useWorkers() {
  const { connectionState } = useSSE();
  const sseDisconnected = connectionState !== 'connected';

  return useQuery({
    queryKey: queryKeys.workers,
    queryFn: fetchWorkers,
    // Worker heartbeats update every 10s on the backend
    refetchInterval: sseDisconnected ? 5000 : 10000,
  });
}
