import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { API_BASE_URL, MAX_EVENT_BUFFER, SSE_EVENT_TYPES } from '@/lib/constants';
import { queryKeys } from '@/hooks/queryKeys';
import type {
  Job,
  JobListResponse,
  SSEConnectionState,
  Task,
  TranscodeEvent,
} from '@/types/api';

interface SSEContextValue {
  connectionState: SSEConnectionState;
  events: TranscodeEvent[];
  lastEvent: TranscodeEvent | null;
  clearEvents: () => void;
  isPaused: boolean;
  togglePaused: () => void;
}

const SSEContext = createContext<SSEContextValue | null>(null);

interface ProgressPatch {
  jobId: string;
  taskId: string;
  progress: number;
  workerId?: string;
}

export function SSEProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [connectionState, setConnectionState] = useState<SSEConnectionState>('connecting');
  const [events, setEvents] = useState<TranscodeEvent[]>([]);
  const [lastEvent, setLastEvent] = useState<TranscodeEvent | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false);
  isPausedRef.current = isPaused;

  const seenIdsRef = useRef<Set<string>>(new Set());
  const seenQueueRef = useRef<string[]>([]);
  const hasConnectedOnceRef = useRef(false);
  const wasDisconnectedRef = useRef(false);

  const pendingProgressRef = useRef<Map<string, ProgressPatch>>(new Map());
  const flushTimerRef = useRef<number | null>(null);

  const flushProgressPatches = useCallback(() => {
    flushTimerRef.current = null;
    const patches = Array.from(pendingProgressRef.current.values());
    pendingProgressRef.current.clear();
    if (patches.length === 0) return;

    const byJob = new Map<string, Map<string, ProgressPatch>>();
    for (const p of patches) {
      let taskMap = byJob.get(p.jobId);
      if (!taskMap) {
        taskMap = new Map();
        byJob.set(p.jobId, taskMap);
      }
      taskMap.set(p.taskId, p);
    }

    for (const [jobId, taskPatches] of byJob.entries()) {
      queryClient.setQueryData<Job>(queryKeys.job(jobId), (oldJob) => {
        if (!oldJob || !Array.isArray(oldJob.tasks) || oldJob.tasks.length === 0) return oldJob;
        let changed = false;
        const nextTasks = oldJob.tasks.map((t) => {
          const patch = taskPatches.get(t.id);
          if (!patch || t.status === 'completed' || t.status === 'failed') return t;
          changed = true;
          return {
            ...t,
            status: 'processing' as const,
            progress: patch.progress,
            worker_id: patch.workerId || t.worker_id,
          };
        });
        if (!changed) return oldJob;

        const sumProgress = nextTasks.reduce((acc, t) => acc + (t.progress || 0), 0);
        const avgProgress = Math.round((sumProgress / nextTasks.length) * 100) / 100;
        return {
          ...oldJob,
          status: oldJob.status === 'queued' ? 'processing' : oldJob.status,
          progress: avgProgress,
          tasks: nextTasks,
        };
      });

      queryClient.setQueryData<{ job_id: string; tasks: Task[] }>(
        queryKeys.jobTasks(jobId),
        (oldData) => {
          if (!oldData || !Array.isArray(oldData.tasks)) return oldData;
          let changed = false;
          const nextTasks = oldData.tasks.map((t) => {
            const patch = taskPatches.get(t.id);
            if (!patch || t.status === 'completed' || t.status === 'failed') return t;
            changed = true;
            return {
              ...t,
              status: 'processing' as const,
              progress: patch.progress,
              worker_id: patch.workerId || t.worker_id,
            };
          });
          return changed ? { ...oldData, tasks: nextTasks } : oldData;
        }
      );
    }

    // Also update matching jobs inside list caches in-place
    queryClient.setQueriesData<JobListResponse>(
      { queryKey: queryKeys.jobsAll },
      (oldList) => {
        if (!oldList || !Array.isArray(oldList.jobs)) return oldList;
        let listChanged = false;
        const nextJobs = oldList.jobs.map((job) => {
          const taskPatches = byJob.get(job.id);
          if (!taskPatches || !Array.isArray(job.tasks) || job.tasks.length === 0) return job;
          let jobChanged = false;
          const nextTasks = job.tasks.map((t) => {
            const patch = taskPatches.get(t.id);
            if (!patch || t.status === 'completed' || t.status === 'failed') return t;
            jobChanged = true;
            return {
              ...t,
              status: 'processing' as const,
              progress: patch.progress,
              worker_id: patch.workerId || t.worker_id,
            };
          });
          if (!jobChanged) return job;
          listChanged = true;
          const sum = nextTasks.reduce((acc, t) => acc + (t.progress || 0), 0);
          return {
            ...job,
            status: job.status === 'queued' ? 'processing' : job.status,
            progress: Math.round((sum / nextTasks.length) * 100) / 100,
            tasks: nextTasks,
          };
        });
        return listChanged ? { ...oldList, jobs: nextJobs } : oldList;
      }
    );
  }, [queryClient]);

  const scheduleProgressFlush = useCallback(
    (patch: ProgressPatch) => {
      pendingProgressRef.current.set(`${patch.jobId}:${patch.taskId}`, patch);
      if (flushTimerRef.current === null) {
        flushTimerRef.current = window.setTimeout(flushProgressPatches, 180);
      }
    },
    [flushProgressPatches]
  );

  const handleIncomingEvent = useCallback(
    (rawEvent: MessageEvent<string>, explicitType?: string) => {
      let parsed: Partial<TranscodeEvent>;
      try {
        parsed = JSON.parse(rawEvent.data) as Partial<TranscodeEvent>;
      } catch {
        return;
      }

      const eventId = rawEvent.lastEventId || parsed.id || '';
      if (eventId) {
        if (seenIdsRef.current.has(eventId)) {
          return;
        }
        seenIdsRef.current.add(eventId);
        seenQueueRef.current.push(eventId);
        if (seenQueueRef.current.length > 2000) {
          const evicted = seenQueueRef.current.shift();
          if (evicted) seenIdsRef.current.delete(evicted);
        }
      }

      const normalized: TranscodeEvent = {
        id: eventId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        type: parsed.type || explicitType || 'unknown',
        job_id: parsed.job_id || '',
        task_id: parsed.task_id || '',
        worker_id: parsed.worker_id || '',
        profile: parsed.profile || '',
        status: parsed.status || '',
        progress: Number(parsed.progress ?? 0),
        message: parsed.message || '',
        error: parsed.error || '',
        timestamp: parsed.timestamp || new Date().toISOString(),
      };

      setLastEvent(normalized);
      if (!isPausedRef.current) {
        setEvents((prev) => {
          const next = [normalized, ...prev];
          if (next.length > MAX_EVENT_BUFFER) {
            return next.slice(0, MAX_EVENT_BUFFER);
          }
          return next;
        });
      }

      if (normalized.type === 'task.progress' && normalized.job_id && normalized.task_id) {
        scheduleProgressFlush({
          jobId: normalized.job_id,
          taskId: normalized.task_id,
          progress: normalized.progress,
          workerId: normalized.worker_id || undefined,
        });
        return;
      }

      if (
        normalized.type === 'job.created' ||
        normalized.type === 'job.processing' ||
        normalized.type === 'job.completed' ||
        normalized.type === 'job.partial_failed' ||
        normalized.type === 'job.failed' ||
        normalized.type === 'task.started' ||
        normalized.type === 'task.completed' ||
        normalized.type === 'task.failed' ||
        normalized.type === 'task.retrying'
      ) {
        if (normalized.job_id) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.job(normalized.job_id) });
          void queryClient.invalidateQueries({ queryKey: queryKeys.jobTasks(normalized.job_id) });
        }
        void queryClient.invalidateQueries({ queryKey: queryKeys.jobsAll });
        void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
        if (normalized.type.startsWith('task.')) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.workers });
        }
        return;
      }

      if (normalized.type.startsWith('worker.')) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.workers });
        void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
      }
    },
    [queryClient, scheduleProgressFlush]
  );

  useEffect(() => {
    const url = `${API_BASE_URL}/events`;
    setConnectionState('connecting');

    const es = new EventSource(url);

    const onConnected = () => {
      const reconnected = hasConnectedOnceRef.current && wasDisconnectedRef.current;
      hasConnectedOnceRef.current = true;
      wasDisconnectedRef.current = false;
      setConnectionState('connected');

      if (reconnected) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.health });
        void queryClient.invalidateQueries({ queryKey: queryKeys.stats });
        void queryClient.invalidateQueries({ queryKey: queryKeys.jobsAll });
        void queryClient.invalidateQueries({ queryKey: queryKeys.workers });
      }
    };

    const onOpen = () => {
      onConnected();
    };

    const onError = () => {
      wasDisconnectedRef.current = true;
      if (es.readyState === EventSource.CLOSED) {
        setConnectionState('disconnected');
      } else {
        setConnectionState('reconnecting');
      }
    };

    es.addEventListener('open', onOpen);
    es.addEventListener('connected', onConnected);
    es.addEventListener('error', onError);

    const listeners = new Map<string, (evt: Event) => void>();
    for (const evType of SSE_EVENT_TYPES) {
      const listener = (evt: Event) => {
        handleIncomingEvent(evt as MessageEvent<string>, evType);
      };
      listeners.set(evType, listener);
      es.addEventListener(evType, listener);
    }

    return () => {
      es.removeEventListener('open', onOpen);
      es.removeEventListener('connected', onConnected);
      es.removeEventListener('error', onError);
      for (const [evType, listener] of listeners.entries()) {
        es.removeEventListener(evType, listener);
      }
      es.close();

      if (flushTimerRef.current !== null) {
        window.clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      pendingProgressRef.current.clear();
    };
  }, [handleIncomingEvent, queryClient]);

  const clearEvents = useCallback(() => {
    setEvents([]);
    setLastEvent(null);
  }, []);

  const togglePaused = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  return (
    <SSEContext.Provider
      value={{ connectionState, events, lastEvent, clearEvents, isPaused, togglePaused }}
    >
      {children}
    </SSEContext.Provider>
  );
}

export function useSSE(): SSEContextValue {
  const ctx = useContext(SSEContext);
  if (!ctx) {
    throw new Error('useSSE must be used inside SSEProvider');
  }
  return ctx;
}
