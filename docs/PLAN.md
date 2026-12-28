# Ripon HQ — Project Plan

## Overview

**Ripon HQ** is a Windows desktop application for personal productivity and developer operations, inspired by the concept of openhq.executesoft.com, built with original code and original art. It is a single-user "office" where AI agents execute tasks under my approval, across multiple offices, Kanban boards, routines, plugins, and GitHub integration.

All AI engines sit behind one adapter: **Claude Code, OpenCode, Antigravity CLI, Gemini API, Codex CLI**. The app chains tasks itself through that adapter: build → test by another agent → my accept.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Desktop shell | Electron (Windows), sandboxed renderer |
| Web framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Local database | SQLite |
| UI language | Bangla (Bengali) |
| AI orchestration | Single adapter over 5 engines |
| Secrets | Windows OS keychain (Credential Manager) |

## Core Features

1. **AI CEO** — high-level task orchestration across offices.
2. **Unlimited agents** — spawn and manage any number of agents.
3. **Chat** — agent-to-user and agent-to-agent chat inside each office.
4. **Task approval** — no agent acts without explicit approval; nothing is sent without my click.
5. **Build → test by another agent → my accept** — chained task pipeline.
6. **2D office** — visual office canvas.
7. **Kanban** — per-office boards with epics and stories.
8. **Multiple offices** — isolated workspaces.
9. **Routines** — scheduled recurring tasks.
10. **Plugins** — extensible integrations, including a skill editor for custom agent skills.
11. **GitHub** — repository and issue integration.
12. **Integrations** — Gmail, Drive, Slack, Telegram, Facebook drafts, terminal.
13. **PDF reports** — generate reports from office data.
14. **Auto-update** — automatic app updates.

## Integrations

- **Gmail** — read and send email (send requires my click).
- **Google Drive** — read and write files.
- **Slack** — send and receive messages.
- **Telegram** — send and receive messages.
- **Facebook drafts** — draft posts for review before publishing.
- **Terminal** — run commands inside `projectRoot` (approval-gated).

## Safety Model

- **Electron sandbox** enforced: `contextIsolation`, `nodeIntegration` disabled in renderer; IPC only via preload scripts.
- **Agents stay in the project folder** — no filesystem access outside `projectRoot`.
- **No auto-approve flags** — every agent action requires explicit user approval.
- **No push / send / delete / pay** without my approval.
- **API keys stored in OS keychain** (Windows Credential Manager) — never plaintext env files or source code.

## Phases

### Phase 0 — Foundation & Scaffolding
- Initialize Electron + Next.js 15 + TypeScript + Tailwind + shadcn/ui project structure.
- Configure Electron sandbox (preload IPC, contextIsolation, nodeIntegration off).
- Set up SQLite database (see schema below) with local file under app data.
- Set up Windows OS keychain integration for secret storage.
- Project scaffolding scripts and CI/type-check configuration.
- **Exit criteria:** app launches as a blank window on Windows; DB and keychain modules compile and type-check.

### Phase 1 — Core Shell & Office UI
- 2D office canvas (original art, Bangla UI).
- Multiple offices: create, list, switch, delete (with approval).
- User/session model (single-user personal app).
- Bangla localization strings and RTL/Bangla-aware typography.
- shadcn/ui component foundation with Tailwind design tokens.
- **Exit criteria:** can create/switch between offices; UI renders in Bangla.

### Phase 2 — Agent System & Task Chaining
- Unlimited agents: create, configure, list, status.
- Task model: title, description, status, assignee agent, office, Kanban column.
- Task chaining: agent A builds → agent B tests → user accepts.
- Sandbox enforcement: agents confined to `projectRoot`.
- Approval gate before any agent execution.
- **Exit criteria:** can create a task, assign an agent, run it sandboxed, and view output.

### Phase 3 — Kanban, Routines & Plugins
- Kanban boards per office with drag-and-drop columns.
- Routines: scheduled recurring tasks (cron-style), enabled/disabled.
- Plugin system: register, enable/disable, per-office config.
- **Exit criteria:** Kanban board functional; a routine runs on schedule; a plugin loads and is configurable.

### Phase 4 — AI Engine Adapter
- Unified adapter interface over: Claude Code, OpenCode, Antigravity CLI, Gemini API, Codex CLI.
- Adapter routes tasks to the selected engine and normalizes output.
- App chains tasks itself through the adapter.
- Key storage via OS keychain per engine.
- **Exit criteria:** can send a task through at least two different engines and receive normalized results.

### Phase 5 — GitHub Integration
- GitHub repository connection (read + write with approval).
- Issue/PR tracking per office task.
- No push/delete without explicit approval.
- **Exit criteria:** can link a GitHub repo to an office and create/link an issue from a task (approval-gated).

### Phase 6 — Hardening, Safety Audit & Polish
- Safety review: sandbox escape paths, keychain leaks, auto-approve flags, destructive GitHub actions.
- Original art pass for 2D office and UI.
- Bangla UI review (Unicode normalization, font rendering).
- Performance and bundle size.
- **Exit criteria:** safety audit passes; app is stable and polished for personal use.

## Database Schema (SQLite)

```sql
-- Offices (workspaces)
CREATE TABLE offices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  settings_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Office membership (single user, but structured for multi-user later)
CREATE TABLE office_members (
  office_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  role TEXT NOT NULL DEFAULT 'owner',
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (office_id, user_id),
  FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
);

-- Users
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  avatar_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Kanban columns per office
CREATE TABLE kanban_columns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  office_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  color TEXT DEFAULT '#6366f1',
  FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
);

-- Agents
CREATE TABLE agents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  office_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'general',
  status TEXT NOT NULL DEFAULT 'idle', -- idle, busy, offline
  capabilities_json TEXT DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
);

-- Tasks
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  office_id INTEGER NOT NULL,
  column_id INTEGER,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'todo', -- todo, in_progress, review, approved, done, rejected
  priority INTEGER NOT NULL DEFAULT 0,
  assignee_id INTEGER,
  creator_id INTEGER NOT NULL,
  due_date TEXT,
  approved_by INTEGER,
  approved_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE,
  FOREIGN KEY (column_id) REFERENCES kanban_columns(id) ON DELETE SET NULL,
  FOREIGN KEY (assignee_id) REFERENCES agents(id) ON DELETE SET NULL,
  FOREIGN KEY (creator_id) REFERENCES users(id),
  FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- Task dependencies (chaining: build -> test -> accept)
CREATE TABLE task_dependencies (
  task_id INTEGER NOT NULL,
  depends_on_task_id INTEGER NOT NULL,
  PRIMARY KEY (task_id, depends_on_task_id),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (depends_on_task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Task executions (agent runs)
CREATE TABLE task_executions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  agent_id INTEGER NOT NULL,
  engine_type TEXT NOT NULL, -- claude-code, opencode, antigravity, gemini, codex
  command TEXT NOT NULL,
  output TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, running, success, failed, cancelled
  approval_required INTEGER NOT NULL DEFAULT 1,
  approved_by INTEGER,
  approved_at TEXT,
  started_at TEXT,
  finished_at TEXT,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- Approval requests (user gate for any action)
CREATE TABLE approvals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER,
  action_type TEXT NOT NULL, -- execute, push, send, delete, pay, routine, plugin
  requested_by INTEGER NOT NULL,
  approved_by INTEGER,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected
  requested_at TEXT NOT NULL DEFAULT (datetime('now')),
  decided_at TEXT,
  reason TEXT,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
  FOREIGN KEY (requested_by) REFERENCES users(id),
  FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- Routines (scheduled recurring tasks)
CREATE TABLE routines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  office_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  schedule_cron TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  task_template_json TEXT NOT NULL,
  last_run TEXT,
  next_run TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
);

CREATE TABLE routine_executions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  routine_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  output TEXT,
  started_at TEXT,
  finished_at TEXT,
  FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE
);

-- Plugins
CREATE TABLE plugins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  office_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '1.0.0',
  enabled INTEGER NOT NULL DEFAULT 1,
  config_json TEXT DEFAULT '{}',
  installed_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
);

-- AI engine keys (stored by reference; actual secret in OS keychain)
CREATE TABLE ai_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider TEXT NOT NULL, -- claude-code, opencode, antigravity, gemini, codex
  keychain_account TEXT NOT NULL UNIQUE,
  keychain_service TEXT NOT NULL DEFAULT 'RiponWebTechOffice',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_used TEXT
);

-- GitHub connections per office
CREATE TABLE github_connections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  office_id INTEGER NOT NULL UNIQUE,
  installation_id INTEGER,
  repo_owner TEXT,
  repo_name TEXT,
  access_token_keychain_account TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_tasks_office ON tasks(office_id);
CREATE INDEX idx_tasks_column ON tasks(column_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_executions_task ON task_executions(task_id);
CREATE INDEX idx_approvals_status ON approvals(status);
CREATE INDEX idx_routines_next ON routines(next_run) WHERE enabled = 1;
```

## Licensing & Distribution

- **MIT open source** — README.md and CONTRIBUTING.md included.
- **No secrets or personal data** committed; API keys and tokens live only in the Windows OS keychain.
- **Original assets only** — all art, icons, and UI are original; nothing copied from external sources.
- **CI** — type-check, lint, and test pipeline configured for Windows builds.
- Auto-update supported for the desktop app.

## Non-Goals

- Multi-user collaboration (this is a personal single-user app).
- Cloud sync or remote database.
- Mobile or web build (Windows desktop only).
- Auto-approval of any agent action.
- Sending any message, email, push, delete, or payment without an explicit user click.

## Open Questions (to resolve before code)

- Preferred SQLite driver for Electron (better-sqlite3 vs sql.js vs prisma).
- Preferred 2D canvas technology (HTML5 Canvas, SVG, or CSS DOM layout) for the office view.
- Which AI engine should be the default adapter first?
- Which integration should be implemented first among Gmail, Drive, Slack, Telegram, Facebook drafts, and terminal?
