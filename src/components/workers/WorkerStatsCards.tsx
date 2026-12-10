import { Activity, Cpu, PauseCircle, WifiOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { WorkerInfo } from '@/types/api';

interface WorkerStatsCardsProps {
  workers: WorkerInfo[];
}

export function WorkerStatsCards({ workers }: WorkerStatsCardsProps) {
  const total = workers.length;
  const busy = workers.filter((w) => w.status === 'busy').length;
  const idle = workers.filter((w) => w.status === 'idle').length;
  const offline = workers.filter((w) => w.status === 'offline' || !w.online).length;
  const utilization = total > 0 ? Math.round((busy / total) * 100) : 0;

  const items = [
    {
      label: 'Registered Workers',
      value: String(total),
      subtext: `${utilization}% pool utilization`,
      icon: Cpu,
      color: 'text-foreground',
    },
    {
      label: 'Busy Encoding',
      value: String(busy),
      subtext: 'Actively running FFmpeg',
      icon: Activity,
      color: 'text-primary',
    },
    {
      label: 'Idle Ready',
      value: String(idle),
      subtext: 'Listening on Redis Streams',
      icon: PauseCircle,
      color: 'text-success',
    },
    {
      label: 'Offline / Stale',
      value: String(offline),
      subtext: 'Heartbeat TTL expired',
      icon: WifiOff,
      color: offline > 0 ? 'text-destructive' : 'text-muted-foreground',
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
                <Icon className={`h-4 w-4 ${item.color}`} />
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
                {item.value}
              </div>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">{item.subtext}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
