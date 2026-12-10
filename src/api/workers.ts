import { apiClient } from './client';
import type { WorkerInfo } from '@/types/api';

export async function fetchWorkers(): Promise<WorkerInfo[]> {
  const { data } = await apiClient.get<{ workers?: WorkerInfo[] }>('/workers');
  const rawList = Array.isArray(data?.workers) ? data.workers : [];
  return rawList.map((w) => ({
    id: w.id,
    status: w.status || (w.online ? 'idle' : 'offline'),
    online: Boolean(w.online),
    current_job_id: w.current_job_id || '',
    current_task_id: w.current_task_id || '',
    current_profile: w.current_profile || '',
    last_heartbeat: w.last_heartbeat || '',
  }));
}
