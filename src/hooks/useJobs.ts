import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createJob,
  deleteJob,
  fetchJob,
  fetchJobs,
  fetchJobTasks,
  fetchProfiles,
  type CreateJobPayload,
  type FetchJobsParams,
} from '@/api/jobs';
import { useSSE } from '@/context/SSEProvider';
import { queryKeys } from './queryKeys';

export function useProfiles() {
  return useQuery({
    queryKey: queryKeys.profiles,
    queryFn: fetchProfiles,
    staleTime: 5 * 60 * 1000,
  });
}

export function useJobs(filters: FetchJobsParams = {}) {
  const { connectionState } = useSSE();
  const sseDisconnected = connectionState !== 'connected';

  return useQuery({
    queryKey: queryKeys.jobsList(filters),
    queryFn: () => fetchJobs(filters),
    refetchInterval: sseDisconnected ? 5000 : 30000,
  });
}

export function useJob(jobId: string | undefined) {
  const { connectionState } = useSSE();
  const sseDisconnected = connectionState !== 'connected';

  return useQuery({
    queryKey: queryKeys.job(jobId || ''),
    queryFn: () => fetchJob(jobId!),
    enabled: Boolean(jobId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === 'completed' || status === 'failed' || status === 'partial_failed') {
        return false;
      }
      return sseDisconnected ? 3000 : 15000;
    },
  });
}

export function useJobTasks(jobId: string | undefined) {
  const { connectionState } = useSSE();
  const sseDisconnected = connectionState !== 'connected';

  return useQuery({
    queryKey: queryKeys.jobTasks(jobId || ''),
    queryFn: () => fetchJobTasks(jobId!),
    enabled: Boolean(jobId),
    refetchInterval: sseDisconnected ? 3000 : false,
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateJobPayload) => createJob(payload),
    onSuccess: (createdJob) => {
      queryClient.setQueryData(queryKeys.job(createdJob.id), createdJob);
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobsAll });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string) => deleteJob(jobId),
    onSuccess: (_data, jobId) => {
      queryClient.removeQueries({ queryKey: queryKeys.job(jobId) });
      queryClient.removeQueries({ queryKey: queryKeys.jobTasks(jobId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.jobsAll });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
    },
  });
}
