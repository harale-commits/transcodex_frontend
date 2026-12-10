import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronRight, Menu, Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SSEStatusBadge } from '@/components/common/StatusBadge';
import { useHealth } from '@/hooks/useHealth';
import { useSSE } from '@/context/SSEProvider';
import { usePreferences } from '@/context/PreferencesContext';
import { truncateId } from '@/lib/formatters';

interface HeaderProps {
  onOpenMobileNav: () => void;
}

function getBreadcrumbs(pathname: string) {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) {
    return [{ label: 'Overview', to: '/' }];
  }

  const crumbs: { label: string; to: string }[] = [{ label: 'Overview', to: '/' }];
  if (parts[0] === 'jobs') {
    crumbs.push({ label: 'Transcoding Jobs', to: '/jobs' });
    if (parts[1]) {
      crumbs.push({ label: `Job ${truncateId(parts[1], 8)}`, to: pathname });
    }
  } else if (parts[0] === 'workers') {
    crumbs.push({ label: 'Worker Pool', to: '/workers' });
  } else if (parts[0] === 'events') {
    crumbs.push({ label: 'Event Stream', to: '/events' });
  } else if (parts[0] === 'settings') {
    crumbs.push({ label: 'Settings', to: '/settings' });
  } else {
    crumbs.push({ label: 'Not Found', to: pathname });
  }

  return crumbs;
}

export function Header({ onOpenMobileNav }: HeaderProps) {
  const location = useLocation();
  const queryClient = useQueryClient();
  const { data: health, isError, isFetching } = useHealth();
  const { connectionState } = useSSE();
  const { openNewJobDialog } = usePreferences();

  const breadcrumbs = getBreadcrumbs(location.pathname);

  const handleRefresh = () => {
    void queryClient.invalidateQueries();
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 lg:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <Fragment key={crumb.to}>
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
                {isLast ? (
                  <span className="truncate font-medium text-foreground">{crumb.label}</span>
                ) : (
                  <Link
                    to={crumb.to}
                    className="truncate text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {crumb.label}
                  </Link>
                )}
              </Fragment>
            );
          })}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="hidden items-center gap-2 sm:flex">
          <Badge
            variant={isError || !health?.healthy ? 'destructive' : 'success'}
            className="font-mono text-[10px]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isError || !health?.healthy ? 'bg-destructive' : 'bg-success'
              }`}
            />
            {isError || !health?.healthy ? 'API UNHEALTHY' : 'API HEALTHY'}
          </Badge>
          <SSEStatusBadge state={connectionState} />
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleRefresh}
          aria-label="Refresh dashboard data"
          title="Refresh data"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
        </Button>

        <Button type="button" size="sm" onClick={openNewJobDialog} className="h-8 gap-1.5">
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">New transcoding job</span>
          <span className="sm:hidden">New job</span>
        </Button>
      </div>
    </header>
  );
}
