export const queryKeys = {
  health: ['health'] as const,
  profiles: ['profiles'] as const,
  stats: ['stats'] as const,
  workers: ['workers'] as const,
  jobsAll: ['jobs'] as const,
  jobsList: (filters: { status?: string; limit?: number; offset?: number }) =>
    ['jobs', 'list', filters] as const,
  job: (jobId: string) => ['jobs', 'detail', jobId] as const,
  jobTasks: (jobId: string) => ['jobs', 'tasks', jobId] as const,
};
