# Ripon HQ

A Windows desktop app for personal productivity and developer operations. Inspired by the concept of openhq.executesoft.com, with original code and original art.

## Tech Stack

- **Electron** — Windows desktop shell, sandboxed renderer.
- **Next.js 15** — App Router, TypeScript.
- **Tailwind CSS** — styling.
- **shadcn/ui** — UI components.
- **SQLite** — local database.
- **Bangla UI** — full Bengali localization.
- **AI engine adapter** — one adapter over Claude Code, OpenCode, Antigravity CLI, Gemini API, Codex CLI.

## Safety Rules (non-negotiable)

1. **Electron sandbox enforced.** `contextIsolation` enabled, `nodeIntegration` disabled in renderer processes. IPC only through preload scripts. No `enableRemoteModule` or `webPreferences` sandbox bypasses.
2. **Agents stay in the project folder.** No filesystem access outside `projectRoot`. Every agent command is resolved and confined within the configured project directory.
3. **No auto-approve flags.** Every agent action requires explicit user approval. There are no `-y`, `--auto-approve`, or bypass switches in agent execution paths.
4. **No push / send / delete / pay without my approval.** Destructive or outward-facing actions (GitHub push, messages, deletions, payments) are always approval-gated and never automatic.
5. **Keys in OS keychain.** API keys and tokens are stored only in the Windows OS keychain (Credential Manager). Never in plaintext `.env` files, source code, or committed config.

## AI Engine Adapter

All AI engines sit behind a single adapter:

- Claude Code
- OpenCode
- Antigravity CLI
- Gemini API
- Codex CLI

The app chains tasks itself through this adapter: **build → test by another agent → my accept**. Each engine call is routed, normalized, and approval-gated through the adapter.

## Development Rules

- **No code is written until the user says OK.** `docs/PLAN.md` is the source of truth for phases and database schema. This file governs agent behavior.
- Bangla (Bengali) UI is required throughout — Unicode-correct, normalized, with appropriate Bangla typography.
- Original code and original art only — no copied assets from openhq.executesoft.com or other sources.

## Git Workflow (applies to work on this repo, not to agents inside the app)

Follow this workflow for every feature:

1. **Remote** — `https://github.com/rhshuvo44/ripon-hq.git`, default branch `main`.
2. **Before a feature**, create `feature/<short-name>` from the latest `main`.
3. **Stacking** — if the previous PR is not merged, tell me and ask before stacking on it.
4. **Commit after each working step** — use Conventional Commits (e.g. `feat:`, `fix:`, `chore:`). Never commit `.env`, keys, or personal data.
5. **Before every push**, run type check, tests, and a secret scan. If any fails, do not push; tell me.
6. **Push** — push the feature branch automatically (never push to `main`, never force push). Never merge or delete a branch without my approval.
7. **Pull request** — open a PR describing what changed, how to test, and what is not tested. Never open a PR without my approval. PR descriptions end with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.

Commit messages end with:
`Co-Authored-By: Claude Code <noreply@anthropic.com>`
