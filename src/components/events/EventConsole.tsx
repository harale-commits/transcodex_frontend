import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Pause,
  Play,
  Search,
  Terminal,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EmptyState } from '@/components/common/EmptyState';
import { useSSE } from '@/context/SSEProvider';
import { usePreferences } from '@/context/PreferencesContext';
import { formatTime, truncateId } from '@/lib/formatters';
import { cn } from '@/lib/utils';

const EVENT_TYPE_GROUPS = [
  { value: 'all', label: 'All events' },
  { value: 'job.', label: 'Job lifecycle (job.*)' },
  { value: 'task.', label: 'Task progress (task.*)' },
  { value: 'worker.', label: 'Worker pool (worker.*)' },
  { value: 'task.failed', label: 'Failures only' },
];

export function EventConsole() {
  const { events, clearEvents, isPaused, togglePaused } = useSSE();
  const { preferences, updatePreference } = usePreferences();

  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      if (typeFilter === 'task.failed') {
        if (evt.type !== 'task.failed' && evt.type !== 'job.failed' && !evt.error) {
          return false;
        }
      } else if (typeFilter !== 'all') {
        if (!evt.type.startsWith(typeFilter)) return false;
      }

      if (!q) return true;
      return (
        evt.type.toLowerCase().includes(q) ||
        (evt.job_id || '').toLowerCase().includes(q) ||
        (evt.task_id || '').toLowerCase().includes(q) ||
        (evt.worker_id || '').toLowerCase().includes(q) ||
        (evt.profile || '').toLowerCase().includes(q) ||
        (evt.message || '').toLowerCase().includes(q) ||
        (evt.error || '').toLowerCase().includes(q)
      );
    });
  }, [events, typeFilter, searchQuery]);

  // Note: events are prepended (newest first), so auto-scroll keeps top in view
  useEffect(() => {
    if (preferences.autoScrollEvents && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [filteredEvents.length, preferences.autoScrollEvents]);

  const getTypeBadgeVariant = (type: string) => {
    if (type.includes('failed')) return 'destructive' as const;
    if (type.includes('completed') || type === 'worker.online' || type === 'worker.idle') {
      return 'success' as const;
    }
    if (type.includes('retrying')) return 'warning' as const;
    if (type.includes('progress') || type.includes('started') || type === 'worker.busy') {
      return 'primary' as const;
    }
    return 'neutral' as const;
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border bg-surface px-4 py-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by job ID, worker, profile..."
                className="h-8 pl-8 font-mono text-xs"
              />
            </div>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-8 w-[195px] text-xs">
                <SelectValue placeholder="Filter event type" />
              </SelectTrigger>
              <SelectContent>
                {EVENT_TYPE_GROUPS.map((grp) => (
                  <SelectItem key={grp.value} value={grp.value} className="text-xs">
                    {grp.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                updatePreference('autoScrollEvents', !preferences.autoScrollEvents)
              }
              className={cn(
                'h-8 font-mono text-[11px]',
                preferences.autoScrollEvents && 'border-primary/50 text-primary'
              )}
            >
              Auto-scroll: {preferences.autoScrollEvents ? 'ON' : 'OFF'}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={togglePaused}
              className="h-8 gap-1.5 text-xs"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-success" />
                  Resume stream
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-warning" />
                  Pause stream
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearEvents}
              disabled={events.length === 0}
              className="h-8 gap-1.5 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear ({events.length})
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {filteredEvents.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Terminal}
              title={events.length === 0 ? 'Waiting for live events' : 'No matching events'}
              description={
                events.length === 0
                  ? 'Server-Sent Events from /api/v1/events will stream here in real time.'
                  : 'Try clearing the search query or switching the event type filter.'
              }
            />
          </div>
        ) : (
          <div
            ref={scrollContainerRef}
            className="max-h-[640px] divide-y divide-border overflow-y-auto bg-[#0c0c0e] font-mono text-xs"
          >
            {filteredEvents.map((evt) => {
              const isExpanded = expandedId === evt.id;
              return (
                <div key={evt.id} className="transition-colors hover:bg-surface/60">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : evt.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 px-4 text-left',
                      preferences.compactEvents ? 'py-1.5' : 'py-2.5'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatTime(evt.timestamp)}
                      </span>
                      <Badge
                        variant={getTypeBadgeVariant(evt.type)}
                        className="shrink-0 text-[10px]"
                      >
                        {evt.type}
                      </Badge>
                      {evt.job_id ? (
                        <Link
                          to={`/jobs/${evt.job_id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 text-primary hover:underline"
                        >
                          job:{truncateId(evt.job_id, 6)}
                        </Link>
                      ) : null}
                      {evt.profile ? (
                        <span className="shrink-0 text-foreground">{evt.profile}</span>
                      ) : null}
                      {evt.worker_id ? (
                        <span className="hidden shrink-0 text-muted-foreground sm:inline">
                          @{truncateId(evt.worker_id, 12)}
                        </span>
                      ) : null}
                      <span className="truncate text-muted-foreground">
                        {evt.error || evt.message || evt.status}
                      </span>
                    </div>

                    <div className="shrink-0 tabular-nums text-foreground">
                      {evt.progress > 0 ? `${Math.round(evt.progress)}%` : ''}
                    </div>
                  </button>

                  {isExpanded ? (
                    <div className="border-t border-border/60 bg-background/70 px-10 py-3">
                      <pre className="overflow-x-auto text-[11px] leading-relaxed text-muted-foreground">
                        {JSON.stringify(evt, null, 2)}
                      </pre>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
