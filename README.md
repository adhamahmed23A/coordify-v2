# Coordify

A pnpm workspace with two apps:

| Folder | App | Dev URL |
|---|---|---|
| `client/` | Next.js frontend | http://localhost:4000 |
| `server/` | NestJS API | http://localhost:3000/api |

## Setup

Requires Node 26 and pnpm 12 (`npm install -g pnpm`).

```sh
pnpm install                      # installs both apps from the repo root
cd server && docker compose up -d db   # local Postgres
```

Fill in `server/.env.development` (see `server/.env.example`).

## Commands (from the repo root)

| Command | What it does |
|---|---|
| `pnpm dev` | Runs the client and the server together |
| `pnpm dev:client` / `pnpm dev:server` | Runs one app |
| `pnpm lint` | Lints both apps |
| `pnpm typecheck` | Type-checks both apps |
| `pnpm test` | Runs the server's unit tests |
| `pnpm build` | Builds both apps |

Run any app script with `pnpm --filter <client|server> <script>`, e.g. `pnpm --filter server db:migrate`.
Add a dependency to one app with `pnpm --filter <app> add <package>` (add `-D` for a dev dependency).

## Production image (server)

```sh
docker build -f server/Dockerfile.prod -t coordify-server .
```

The build runs from the repo root because the lockfile lives there.
