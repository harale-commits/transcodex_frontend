import { apiClient } from './client';
import type { DashboardStats } from '@/types/api';

export async function fetchStats(): Promise<DashboardStats> {
  const { data } = await apiClient.get<Partial<DashboardStats>>('/stats');
  return {
    total_jobs: Number(data?.total_jobs ?? 0),
    queued_jobs: Number(data?.queued_jobs ?? 0),
    processing_jobs: Number(data?.processing_jobs ?? 0),
    completed_jobs: Number(data?.completed_jobs ?? 0),
    partial_failed_jobs: Number(data?.partial_failed_jobs ?? 0),
    failed_jobs: Number(data?.failed_jobs ?? 0),
    total_tasks: Number(data?.total_tasks ?? 0),
    completed_tasks: Number(data?.completed_tasks ?? 0),
    failed_tasks: Number(data?.failed_tasks ?? 0),
    active_workers: Number(data?.active_workers ?? 0),
    queue_depth: Number(data?.queue_depth ?? 0),
    pending_tasks: Number(data?.pending_tasks ?? 0),
    total_input_bytes: Number(data?.total_input_bytes ?? 0),
    total_output_bytes: Number(data?.total_output_bytes ?? 0),
    avg_transcode_time_ms: Number(data?.avg_transcode_time_ms ?? 0),
  };
}
