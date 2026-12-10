import { Activity, Clock, Cpu, Layers } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatBytes, formatDurationMs } from '@/lib/formatters';
import type { DashboardStats } from '@/types/api';

interface StatsCardsProps {
  stats?: DashboardStats;
  isLoading?: boolean;
}

export function StatsCards({ stats, isLoading = false }: StatsCardsProps) {
  if (isLoading && !stats) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="mt-3 h-7 w-16" />
              <Skeleton className="mt-2 h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const activeJobs = (stats?.processing_jobs ?? 0) + (stats?.queued_jobs ?? 0);
  const completedJobs = stats?.completed_jobs ?? 0;
  const totalJobs = stats?.total_jobs ?? 0;
  const queueDepth = stats?.queue_depth ?? 0;
  const pendingTasks = stats?.pending_tasks ?? 0;
  const activeWorkers = stats?.active_workers ?? 0;
  const avgDuration = formatDurationMs(stats?.avg_transcode_time_ms ?? 0);
  const totalOutput = formatBytes(stats?.total_output_bytes ?? 0);

  const items = [
    {
      label: 'Active Jobs',
      value: String(activeJobs),
      subtext: `${stats?.processing_jobs ?? 0} processing · ${stats?.queued_jobs ?? 0} queued`,
      icon: Activity,
      accent: activeJobs > 0 ? 'text-primary' : 'text-muted-foreground',
    },
    {
      label: 'Queue Depth',
      value: String(queueDepth),
      subtext: `${pendingTasks} in-flight PEL · ${totalJobs} total jobs`,
      icon: Layers,
      accent: queueDepth > 0 ? 'text-warning' : 'text-muted-foreground',
    },
    {
      label: 'Active Workers',
      value: String(activeWorkers),
      subtext: `${stats?.completed_tasks ?? 0}/${stats?.total_tasks ?? 0} tasks completed`,
      icon: Cpu,
      accent: activeWorkers > 0 ? 'text-success' : 'text-destructive',
    },
    {
      label: 'Avg Transcode Time',
      value: avgDuration,
      subtext: `${completedJobs} completed · ${totalOutput} output`,
      icon: Clock,
      accent: 'text-muted-foreground',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                <Icon className={`h-4 w-4 ${item.accent}`} strokeWidth={1.75} />
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {item.value}
              </div>
              <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">
                {item.subtext}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
