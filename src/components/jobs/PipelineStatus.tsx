import { AlertTriangle, Check, Clock, Cpu, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Job } from '@/types/api';

interface PipelineStatusProps {
  job: Job;
}

export function PipelineStatus({ job }: PipelineStatusProps) {
  const isTerminalSuccess = job.status === 'completed';
  const isTerminalWarn = job.status === 'partial_failed';
  const isTerminalFail = job.status === 'failed';
  const isProcessing = job.status === 'processing';
  const isQueued = job.status === 'queued';

  const stages = [
    {
      key: 'queued',
      label: 'Ingested & Queued',
      detail: `${job.total_tasks} tasks dispatched`,
      icon: Clock,
      state: isQueued ? 'active' : 'done',
    },
    {
      key: 'processing',
      label: 'Worker Processing',
      detail: isProcessing
        ? 'FFmpeg workers active'
        : isQueued
          ? 'Waiting for worker'
          : 'Workers finished',
      icon: Cpu,
      state: isQueued ? 'pending' : isProcessing ? 'active' : 'done',
    },
    {
      key: 'encoding',
      label: 'Encoding Profiles',
      detail: `${job.completed_tasks}/${job.total_tasks} completed`,
      icon: Layers,
      state:
        isQueued
          ? 'pending'
          : isProcessing
            ? 'active'
            : isTerminalFail
              ? 'error'
              : 'done',
    },
    {
      key: 'terminal',
      label: isTerminalFail
        ? 'Failed'
        : isTerminalWarn
          ? 'Partial Failed'
          : 'Completed',
      detail: isTerminalSuccess
        ? 'All outputs ready'
        : isTerminalWarn
          ? `${job.failed_tasks} profile(s) failed`
          : isTerminalFail
            ? 'All profiles failed'
            : `${Math.round(job.progress)}% overall`,
      icon: isTerminalFail || isTerminalWarn ? AlertTriangle : Check,
      state: isTerminalSuccess
        ? 'done'
        : isTerminalWarn
          ? 'warn'
          : isTerminalFail
            ? 'error'
            : 'pending',
    },
  ] as const;

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {stages.map((stage, index) => {
        const Icon = stage.icon;
        const borderClass =
          stage.state === 'done'
            ? 'border-success/35 bg-success/5'
            : stage.state === 'active'
              ? 'border-primary/50 bg-primary/10'
              : stage.state === 'warn'
                ? 'border-warning/40 bg-warning/10'
                : stage.state === 'error'
                  ? 'border-destructive/40 bg-destructive/10'
                  : 'border-border bg-surface';

        const iconColor =
          stage.state === 'done'
            ? 'text-success'
            : stage.state === 'active'
              ? 'text-primary'
              : stage.state === 'warn'
                ? 'text-warning'
                : stage.state === 'error'
                  ? 'text-destructive'
                  : 'text-muted-foreground';

        return (
          <div
            key={stage.key}
            className={cn('flex items-center gap-3 rounded-md border px-3.5 py-2.5', borderClass)}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-border bg-background/60">
              <Icon className={cn('h-3.5 w-3.5', iconColor)} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-muted-foreground">
                  0{index + 1}
                </span>
                <span className="truncate text-xs font-medium text-foreground">
                  {stage.label}
                </span>
              </div>
              <p className="truncate font-mono text-[11px] text-muted-foreground">
                {stage.detail}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
