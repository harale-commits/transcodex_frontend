import { Link } from 'react-router-dom';
import { ArrowRight, Terminal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/common/EmptyState';
import { useSSE } from '@/context/SSEProvider';
import { formatTime, truncateId } from '@/lib/formatters';

export function RecentEventsList() {
  const { events } = useSSE();
  const recent = events.slice(0, 12);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">Live Event Feed</CardTitle>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          Open console
          <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        {recent.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={Terminal}
              title="Waiting for SSE events"
              description="Connected to /api/v1/events. Job, task, and worker events stream here automatically."
            />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recent.map((evt) => (
              <div
                key={evt.id}
                className="flex items-center justify-between gap-2 px-4 py-2 font-mono text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {formatTime(evt.timestamp)}
                  </span>
                  <Badge variant="neutral" className="shrink-0 text-[10px]">
                    {evt.type}
                  </Badge>
                  {evt.job_id ? (
                    <Link
                      to={`/jobs/${evt.job_id}`}
                      className="shrink-0 text-primary hover:underline"
                    >
                      {truncateId(evt.job_id, 6)}
                    </Link>
                  ) : null}
                  {evt.profile ? (
                    <span className="shrink-0 text-muted-foreground">{evt.profile}</span>
                  ) : null}
                </div>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {evt.progress > 0 ? `${Math.round(evt.progress)}%` : evt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
