import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSSE } from '@/context/SSEProvider';
import type { DashboardStats, Job } from '@/types/api';

interface ActivityChartProps {
  jobs: Job[];
  stats?: DashboardStats;
}

interface BucketPoint {
  label: string;
  events: number;
  completed: number;
}

export function ActivityChart({ jobs, stats }: ActivityChartProps) {
  const { events } = useSSE();

  const chartData = useMemo<BucketPoint[]>(() => {
    // Group live SSE events + job creation timestamps across 8 recent 15-minute or 1-minute buckets
    const now = Date.now();
    const bucketMs = 60_000; // 1-minute buckets over last 10 minutes for crisp telemetry
    const bucketCount = 10;

    const buckets: BucketPoint[] = Array.from({ length: bucketCount }, (_, i) => {
      const ts = now - (bucketCount - 1 - i) * bucketMs;
      const d = new Date(ts);
      const label = d.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
      });
      return { label, events: 0, completed: 0 };
    });

    for (const evt of events) {
      const t = new Date(evt.timestamp).getTime();
      if (Number.isNaN(t)) continue;
      const age = now - t;
      if (age < 0 || age > bucketCount * bucketMs) continue;
      const idx = Math.min(
        bucketCount - 1,
        Math.max(0, bucketCount - 1 - Math.floor(age / bucketMs))
      );
      buckets[idx].events += 1;
      if (evt.type === 'task.completed' || evt.type === 'job.completed') {
        buckets[idx].completed += 1;
      }
    }

    for (const job of jobs) {
      const t = new Date(job.created_at).getTime();
      if (Number.isNaN(t)) continue;
      const age = now - t;
      if (age >= 0 && age <= bucketCount * bucketMs) {
        const idx = Math.min(
          bucketCount - 1,
          Math.max(0, bucketCount - 1 - Math.floor(age / bucketMs))
        );
        buckets[idx].events += 1;
        if (job.status === 'completed') {
          buckets[idx].completed += 1;
        }
      }
    }

    return buckets;
  }, [events, jobs]);

  const totalSignal = chartData.reduce((sum, pt) => sum + pt.events + pt.completed, 0);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">Pipeline Throughput (Last 10m)</CardTitle>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <Badge variant="neutral" className="text-[10px]">
            {stats?.completed_tasks ?? 0} tasks done
          </Badge>
          {stats?.failed_tasks ? (
            <Badge variant="destructive" className="text-[10px]">
              {stats.failed_tasks} failed
            </Badge>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="eventsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#fafafa',
                }}
              />
              <Area
                type="monotone"
                dataKey="events"
                name="Stream events"
                stroke="#6366f1"
                strokeWidth={1.75}
                fillOpacity={1}
                fill="url(#eventsGrad)"
              />
              <Area
                type="monotone"
                dataKey="completed"
                name="Completions"
                stroke="#10b981"
                strokeWidth={1.75}
                fillOpacity={1}
                fill="url(#completedGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {totalSignal === 0 ? (
          <p className="mt-2 text-center font-mono text-[11px] text-muted-foreground">
            Listening for live pipeline events. Submit a transcoding job to populate throughput.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
