import { SSEStatusBadge } from '@/components/common/StatusBadge';
import { EventConsole } from '@/components/events/EventConsole';
import { useSSE } from '@/context/SSEProvider';

export function Events() {
  const { connectionState, events } = useSSE();

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Event Stream</h1>
          <p className="text-xs text-muted-foreground">
            Real-time Server-Sent Events emitted from Redis Pub/Sub across jobs, encoding tasks, and workers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <SSEStatusBadge state={connectionState} />
          <span className="font-mono text-xs text-muted-foreground">
            Buffer: {events.length}/1000
          </span>
        </div>
      </div>

      <EventConsole />
    </div>
  );
}
