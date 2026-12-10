import { NavLink } from 'react-router-dom';
import {
  Activity,
  Cpu,
  Film,
  LayoutDashboard,
  Settings,
  Terminal,
} from 'lucide-react';
import { TranscodeXLogo } from './Logo';
import { APP_VERSION } from '@/lib/constants';
import { useHealth } from '@/hooks/useHealth';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/jobs', label: 'Transcoding Jobs', icon: Film, end: false },
  { to: '/workers', label: 'Worker Pool', icon: Cpu, end: false },
  { to: '/events', label: 'Event Stream', icon: Terminal, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

interface SidebarContentProps {
  onNavigate?: () => void;
}

export function SidebarContent({ onNavigate }: SidebarContentProps) {
  const { data: health, isError, isLoading } = useHealth();

  const statusText = isLoading
    ? 'Checking API...'
    : isError || !health?.healthy
      ? 'API disconnected'
      : 'API connected';

  const statusDot = isLoading
    ? 'bg-muted-foreground'
    : isError || !health?.healthy
      ? 'bg-destructive'
      : 'bg-success';

  return (
    <div className="flex h-full flex-col bg-sidebar text-foreground">
      {/* Brand */}
      <div className="flex h-14 items-center gap-2.5 border-b border-border px-4">
        <TranscodeXLogo className="h-7 w-7 shrink-0" />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold tracking-tight text-foreground">
            TranscodeX
          </div>
          <div className="truncate text-[11px] text-muted-foreground">Video infrastructure</div>
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-2.5 py-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-surface-elevated text-foreground'
                    : 'text-muted-foreground hover:bg-surface-elevated/60 hover:text-foreground'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer metadata */}
      <div className="border-t border-border p-3 text-xs">
        <div className="flex items-center gap-2 rounded-sm bg-surface px-2.5 py-2 border border-border">
          <span className={`h-2 w-2 shrink-0 rounded-full ${statusDot}`} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] font-medium text-foreground">{statusText}</div>
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Activity className="h-2.5 w-2.5" />
              <span>Local environment</span>
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-muted-foreground">
          <span className="font-mono">v{APP_VERSION}</span>
          <span className="text-[10px] text-muted-foreground/70">Go + Redis + FFmpeg</span>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[220px] lg:border-r lg:border-border">
      <SidebarContent />
    </aside>
  );
}
