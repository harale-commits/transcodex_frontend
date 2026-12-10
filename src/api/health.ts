import { apiClient } from './client';
import type { HealthStatus } from '@/types/api';

export async function fetchHealth(): Promise<HealthStatus> {
  const { data } = await apiClient.get<{ status?: string; error?: string }>('/health', {
    timeout: 5000,
  });
  return {
    status: data?.status || 'unknown',
    healthy: data?.status === 'ok',
    error: data?.error || null,
  };
}
