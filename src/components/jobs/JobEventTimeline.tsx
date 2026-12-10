import { useMemo } from 'react';
import { Terminal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState } from '@/components/common/EmptyState';
import { useSSE } from '@/context/SSEProvider';
import { formatTime, truncateId } from '@/lib/formatters';

interface JobEventTimelineProps {
  jobId: string;
}

export function JobEventTimeline({ jobId }: JobEventTimelineProps) {
  const { events } = useSSE();

  const jobEvents = useMemo(
    () => events.filter((evt) => evt.job_id === jobId).slice(0, 60),
    [events, jobId]
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium">
          <Terminal className="h-4 w-4 text-muted-foreground" />
          Job Event Timeline
        </CardTitle>
        <Badge variant="neutral" className="font-mono text-[10px]">
          {jobEvents.length} live events
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        {jobEvents.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={Terminal}
              title="No live events captured yet"
              description="Lifecycle events emitted while this page is open will appear here in real time."
            />
          </div>
        ) : (
          <ScrollArea className="h-[260px]">
            <div className="divide-y divide-border">
              {jobEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-3 px-4 py-2 font-mono text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {formatTime(evt.timestamp)}
                    </span>
                    <Badge variant="neutral" className="shrink-0 text-[10px]">
                      {evt.type}
                    </Badge>
                    {evt.profile ? (
                      <span className="shrink-0 text-primary">{evt.profile}</span>
                    ) : null}
                    <span className="truncate text-muted-foreground">
                      {evt.message ||
                        evt.error ||
                        (evt.task_id ? `task ${truncateId(evt.task_id, 8)}` : evt.status)}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {evt.worker_id ? (
                      <span className="text-[11px] text-muted-foreground">
                        {truncateId(evt.worker_id, 10)}
                      </span>
                    ) : null}
                    {typeof evt.progress === 'number' && evt.progress > 0 ? (
                      <span className="tabular-nums text-foreground">
                        {Math.round(evt.progress)}%
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
