# FlowForge Frontend

A React + TypeScript + Vite frontend for a workflow dashboard application.

## Setup

### Requirements
- Node.js 18+ (Node 22 is fine)
- npm

### Install dependencies

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Then open the URL shown in the terminal, typically `http://localhost:5173` or the next available port.

### Build for production

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Architecture overview

This frontend is structured around a lightweight React application built with Vite and TypeScript.

### Main technologies
- `react` / `react-dom` — UI library
- `vite` — fast development and build tool
- `typescript` — static typing
- `react-router-dom` — client-side routing and guarded pages
- `react-hot-toast` — toast notifications
- `reactflow` — DAG visualization for workflow state
- `socket.io-client` — live workflow updates
- `tailwindcss` — utility CSS styling

### Key app structure
- `src/main.tsx` — application entry point, mounts React tree and wraps app with `AuthProvider`
- `src/App.tsx` — routing and auth-based route guarding
- `src/auth/AuthContext.tsx` — authentication context, login/logout, localStorage persistence
- `src/pages/Login.tsx` — login page with toast error handling
- `src/pages/Register.tsx` — registration page
- `src/pages/Dashboard.tsx` — main workflow dashboard, metrics, logs, and ReactFlow graph
- `src/layouts/DashboardLayout.tsx` — dashboard layout with sidebar and topbar

### Data and state flow
- Authentication state is stored in `AuthContext` and persisted in `localStorage`.
- Dashboard state is local to `Dashboard.tsx`:
  - `logs` collects workflow events
  - `stepStatus` maps step IDs to statuses such as `RUNNING`, `SUCCESS`, or `FAILED`
- `socket.io-client` listens for `step.update` and `run.update` events, updating dashboard state in real time.
- Metrics are derived from `stepStatus` instead of using a global store.

### Styling
- `Tailwind CSS v3` with `postcss` is used for consistent utility-first UI styling.
- `src/index.css` imports Tailwind directives and custom app styles.

## Trade-offs and improvements

### Trade-offs made
- **Simple auth persistence**: `localStorage` is used directly for token storage. This is fast to implement but does not support refresh tokens, automatic expiry handling, or secure cookie-based auth.
- **Local dashboard state**: `Dashboard.tsx` manages step metrics in component state. This is fine for a small app, but it is not ideal for large-scale or multi-view workflows.
- **Minimal error handling**: Toast notifications are used for user feedback, but there is no centralized API error handling or retry strategy.
- **No tests included**: The current implementation focuses on working features and does not include unit or integration tests yet.
- **Hard-coded workflow definition**: The workflow payload is currently embedded in `Dashboard.tsx` for demo purposes instead of being managed through reusable data models.

### Improvements with more time
- Add a shared API client wrapper with typed request/response models and centralized error handling.
- Add authentication token refresh, expiry handling, and stronger security for persisted auth state.
- Introduce a state management layer such as React Query, Zustand, or Redux to better manage workflow state and caching.
- Add end-to-end tests for login flow, dashboard updates, and socket event handling.
- Expand the dashboard UX with run history, step detail panels, and better workflow layout controls.
- Improve accessibility and mobile responsiveness for the dashboard layout.
- Add a proper configuration page for workflow definitions instead of hard-coded examples.
- Add more robust type safety with schema validation using Zod or io-ts.

## Notes

This repository is intended as a frontend shell for a workflow orchestration UI. It demonstrates live updates, route protection, toast feedback, and graph visualization for workflow step status.
