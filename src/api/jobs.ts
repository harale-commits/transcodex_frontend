import { apiClient } from './client';
import { API_BASE_URL, DEFAULT_ALLOWED_EXTENSIONS, DEFAULT_MAX_UPLOAD_BYTES } from '@/lib/constants';
import type { Job, JobListResponse, ProfilesResponse, Task } from '@/types/api';

export async function fetchProfiles(): Promise<ProfilesResponse> {
  const { data } = await apiClient.get<Partial<ProfilesResponse>>('/profiles');
  return {
    profiles: Array.isArray(data?.profiles) ? data.profiles : [],
    default_profiles: Array.isArray(data?.default_profiles)
      ? data.default_profiles
      : ['720p', '480p', '360p'],
    max_upload_bytes: Number(data?.max_upload_bytes ?? DEFAULT_MAX_UPLOAD_BYTES),
    allowed_extensions: Array.isArray(data?.allowed_extensions)
      ? data.allowed_extensions
      : DEFAULT_ALLOWED_EXTENSIONS,
  };
}

export interface FetchJobsParams {
  status?: string;
  limit?: number;
  offset?: number;
}

export async function fetchJobs({
  status = '',
  limit = 20,
  offset = 0,
}: FetchJobsParams = {}): Promise<JobListResponse> {
  const params: Record<string, string | number> = { limit, offset };
  if (status && status !== 'all') {
    params.status = status;
  }
  const { data } = await apiClient.get<Partial<JobListResponse>>('/jobs', { params });
  return {
    jobs: Array.isArray(data?.jobs) ? data.jobs : [],
    total: Number(data?.total ?? 0),
    limit: Number(data?.limit ?? limit),
    offset: Number(data?.offset ?? offset),
  };
}

export async function fetchJob(jobId: string): Promise<Job> {
  const { data } = await apiClient.get<Job>(`/jobs/${encodeURIComponent(jobId)}`);
  return {
    ...data,
    tasks: Array.isArray(data?.tasks) ? data.tasks : [],
    profiles: Array.isArray(data?.profiles) ? data.profiles : [],
  };
}

export async function fetchJobTasks(jobId: string): Promise<{ job_id: string; tasks: Task[] }> {
  const { data } = await apiClient.get<{ job_id?: string; tasks?: Task[] }>(
    `/jobs/${encodeURIComponent(jobId)}/tasks`
  );
  return {
    job_id: data?.job_id || jobId,
    tasks: Array.isArray(data?.tasks) ? data.tasks : [],
  };
}

export interface CreateJobPayload {
  file: File;
  profiles?: string[];
  onUploadProgress?: (progress: { loaded: number; total: number; percent: number }) => void;
  signal?: AbortSignal;
}

export async function createJob({
  file,
  profiles = [],
  onUploadProgress,
  signal,
}: CreateJobPayload): Promise<Job> {
  const formData = new FormData();
  formData.append('file', file);
  if (profiles.length > 0) {
    formData.append('profiles', profiles.join(','));
  }

  const { data } = await apiClient.post<Job>('/jobs', formData, {
    timeout: 600000,
    signal,
    onUploadProgress: (progressEvent) => {
      if (!onUploadProgress) return;
      const total = progressEvent.total || file.size || 0;
      const loaded = progressEvent.loaded || 0;
      const percent = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
      onUploadProgress({ loaded, total, percent });
    },
  });

  return {
    ...data,
    tasks: Array.isArray(data?.tasks) ? data.tasks : [],
    profiles: Array.isArray(data?.profiles) ? data.profiles : [],
  };
}

export async function deleteJob(jobId: string): Promise<{ deleted: boolean; job_id: string }> {
  const { data } = await apiClient.delete<{ deleted: boolean; job_id: string }>(
    `/jobs/${encodeURIComponent(jobId)}`
  );
  return data;
}

export function getDownloadUrl(
  jobId: string,
  profile: string,
  options: { inline?: boolean } = {}
): string {
  const base = `${API_BASE_URL}/jobs/${encodeURIComponent(jobId)}/download/${encodeURIComponent(profile)}`;
  return options.inline ? `${base}?inline=true` : base;
}
