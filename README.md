# TranscodeX Frontend

The web dashboard and control plane for **TranscodeX** — a distributed video transcoding platform backed by Go, Redis, and FFmpeg. It provides real-time visibility into transcoding jobs, worker pools, encoding profiles, and live Server-Sent Events (SSE) telemetry.

## Features

- **Overview Dashboard (`/`)** — Live pipeline metrics (active jobs, queue depth, worker counts, throughput/compression stats), activity visualization, worker pool summary, and recent events.
- **Transcoding Jobs (`/jobs` & `/jobs/:id`)** — Upload video files (`.mp4`, `.mov`, `.mkv`, `.webm`, `.avi`, `.m4v`), select target resolution/encoding profiles, monitor upload and per-task FFmpeg progress in real time, inspect job event timelines, preview or download transcoded outputs, and delete jobs.
- **Worker Pool (`/workers`)** — Monitor worker availability (`idle`, `busy`, `offline`), active job/task assignments, target profiles, and last heartbeat timestamps.
- **Event Stream (`/events`)** — Live SSE console subscribing to `job.*`, `task.*`, and `worker.*` events with pause/resume controls, buffer clearing, compact mode, and auto-scroll.
- **Settings (`/settings`)** — Inspect backend connectivity (`API Base URL`, `SSE Stream URL`, `/health` status, upload limits), view active FFmpeg encoding presets returned by `GET /api/v1/profiles`, and configure locally persisted UI preferences.

## Tech Stack

- **Framework:** React 18 + TypeScript + Vite
- **Styling & UI:** Tailwind CSS, Radix UI (`shadcn/ui` components), `lucide-react`, `sonner`
- **Data & Real-time State:** TanStack React Query, Axios, native `EventSource` (SSE)
- **Routing & Charts:** React Router v6, Recharts

## Prerequisites

- **Node.js** 18+ (20+ recommended)
- **pnpm** (recommended, lockfile is `pnpm-lock.yaml`)
- A running **TranscodeX Backend** instance (with Redis and FFmpeg configured), defaulting to `http://localhost:8080/api/v1`.

## Getting Started

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env` and update `VITE_API_BASE_URL` if your backend runs on a different host or port:

   ```bash
   cp .env.example .env
   ```

   Default `.env.example`:

   ```env
   VITE_API_BASE_URL=http://localhost:8080/api/v1
   ```

   > The frontend connects to REST endpoints under `VITE_API_BASE_URL` and streams real-time updates from `${VITE_API_BASE_URL}/events`.

3. **Start the development server:**

   ```bash
   pnpm dev
   ```

   The app will be available at [http://localhost:5173](http://localhost:5173).

## Available Scripts

| Command        | Description                                            |
| -------------- | ------------------------------------------------------ |
| `pnpm dev`     | Start the Vite development server on port `5173`       |
| `pnpm build`   | Type-check with TypeScript (`tsc -b`) and build `dist/` |
| `pnpm preview` | Preview the production build locally on port `4173`    |
| `pnpm lint`    | Run ESLint across the project                          |

## Project Structure

```text
src/
├── api/          # Axios client, error normalization, and REST API wrappers
├── components/   # Layout, dashboard, jobs, workers, events, common, and UI components
├── context/      # SSEProvider (real-time event stream & cache updates) and PreferencesContext
├── hooks/        # React Query hooks and query key definitions
├── lib/          # Constants, formatters, and class-name utilities
├── pages/        # Route pages (Overview, Jobs, JobDetails, Workers, Events, Settings)
└── types/        # TypeScript definitions for API payloads and SSE events
```
