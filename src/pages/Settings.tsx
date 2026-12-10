import { Server, Sliders } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePreferences } from '@/context/PreferencesContext';
import { useProfiles } from '@/hooks/useJobs';
import { useHealth } from '@/hooks/useHealth';
import { API_BASE_URL, SSE_URL } from '@/lib/constants';
import { formatBytes } from '@/lib/formatters';

export function Settings() {
  const { preferences, updatePreference } = usePreferences();
  const { data: profilesData } = useProfiles();
  const { data: health } = useHealth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Settings</h1>
        <p className="text-xs text-muted-foreground">
          Client preferences, backend connection endpoints, and active FFmpeg encoding presets.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Connection Info */}
        <Card>
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Server className="h-4 w-4 text-muted-foreground" />
              Backend Connectivity
            </CardTitle>
            <CardDescription className="text-xs">
              Configured via Vite environment variables at build/runtime.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="text-muted-foreground">API Base URL</span>
              <span className="text-foreground">{API_BASE_URL}</span>
            </div>
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="text-muted-foreground">SSE Stream URL</span>
              <span className="text-foreground">{SSE_URL}</span>
            </div>
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="text-muted-foreground">Health Status</span>
              <Badge variant={health?.healthy ? 'success' : 'destructive'} className="text-[10px]">
                {health?.healthy ? 'OK' : 'UNHEALTHY'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Max Upload Limit</span>
              <span className="text-foreground">
                {profilesData?.max_upload_bytes
                  ? formatBytes(profilesData.max_upload_bytes)
                  : '2.00 GB'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* UI Preferences */}
        <Card>
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Sliders className="h-4 w-4 text-muted-foreground" />
              Console & UI Preferences
            </CardTitle>
            <CardDescription className="text-xs">
              Persisted locally in browser storage.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="compact-events" className="text-xs font-medium text-foreground">
                  Compact event rows
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Reduce vertical row padding in the Event Stream console.
                </p>
              </div>
              <Checkbox
                id="compact-events"
                checked={preferences.compactEvents}
                onCheckedChange={(checked) =>
                  updatePreference('compactEvents', Boolean(checked))
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="autoscroll-events" className="text-xs font-medium text-foreground">
                  Auto-scroll live events
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Keep the newest SSE log lines pinned in view.
                </p>
              </div>
              <Checkbox
                id="autoscroll-events"
                checked={preferences.autoScrollEvents}
                onCheckedChange={(checked) =>
                  updatePreference('autoScrollEvents', Boolean(checked))
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <Label className="text-xs font-medium text-foreground">Default Jobs filter</Label>
                <p className="text-[11px] text-muted-foreground">
                  Initial status tab selected on the Transcoding Jobs page.
                </p>
              </div>
              <Select
                value={preferences.defaultJobStatus}
                onValueChange={(value) => updatePreference('defaultJobStatus', value)}
              >
                <SelectTrigger className="h-8 w-[150px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="queued">Queued</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Encoding Profiles Matrix */}
      <Card>
        <CardHeader className="border-b border-border px-4 py-3">
          <CardTitle className="text-sm font-medium">Supported FFmpeg Encoding Profiles</CardTitle>
          <CardDescription className="text-xs">
            Live configuration reported by GET /api/v1/profiles.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Profile</TableHead>
                <TableHead>Target Height</TableHead>
                <TableHead>Video Bitrate</TableHead>
                <TableHead>Max Rate / Buf</TableHead>
                <TableHead>Audio Bitrate</TableHead>
                <TableHead>Preset / Container</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(profilesData?.profiles || []).map((p) => (
                <TableRow key={p.name} className="font-mono text-xs">
                  <TableCell className="font-semibold text-foreground">{p.name}</TableCell>
                  <TableCell>{p.height}px</TableCell>
                  <TableCell>{p.video_bitrate}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {p.max_rate} / {p.buf_size}
                  </TableCell>
                  <TableCell>{p.audio_bitrate}</TableCell>
                  <TableCell>
                    {p.preset} · {p.format}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
