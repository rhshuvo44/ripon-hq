import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import fs from 'fs';

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (db) return db;

  const userDataPath = app ? app.getPath('userData') : process.cwd();
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }

  const dbPath = path.join(userDataPath, 'ripon_office.db');
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  // Initialize tables matching PLAN.md schema
  db.exec(`
    CREATE TABLE IF NOT EXISTS offices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      settings_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS office_members (
      office_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      joined_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (office_id, user_id),
      FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      avatar_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS kanban_columns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      office_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0,
      color TEXT DEFAULT '#6366f1',
      FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS agents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      office_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'general',
      status TEXT NOT NULL DEFAULT 'idle',
      capabilities_json TEXT DEFAULT '[]',
      x INTEGER DEFAULT 0,
      y INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      office_id INTEGER NOT NULL,
      column_id INTEGER,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'todo',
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

    CREATE TABLE IF NOT EXISTS task_dependencies (
      task_id INTEGER NOT NULL,
      depends_on_task_id INTEGER NOT NULL,
      PRIMARY KEY (task_id, depends_on_task_id),
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      FOREIGN KEY (depends_on_task_id) REFERENCES tasks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS task_executions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL,
      agent_id INTEGER NOT NULL,
      engine_type TEXT NOT NULL,
      command TEXT NOT NULL,
      output TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      approval_required INTEGER NOT NULL DEFAULT 1,
      approved_by INTEGER,
      approved_at TEXT,
      started_at TEXT,
      finished_at TEXT,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE,
      FOREIGN KEY (approved_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS approvals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER,
      action_type TEXT NOT NULL,
      requested_by INTEGER NOT NULL,
      approved_by INTEGER,
      status TEXT NOT NULL DEFAULT 'pending',
      requested_at TEXT NOT NULL DEFAULT (datetime('now')),
      decided_at TEXT,
      reason TEXT,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
      FOREIGN KEY (requested_by) REFERENCES users(id),
      FOREIGN KEY (approved_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS routines (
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

    CREATE TABLE IF NOT EXISTS routine_executions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      routine_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      output TEXT,
      started_at TEXT,
      finished_at TEXT,
      FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS plugins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      office_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      version TEXT NOT NULL DEFAULT '1.0.0',
      enabled INTEGER NOT NULL DEFAULT 1,
      config_json TEXT DEFAULT '{}',
      installed_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_keys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider TEXT NOT NULL,
      keychain_account TEXT NOT NULL UNIQUE,
      keychain_service TEXT NOT NULL DEFAULT 'RiponWebTechOffice',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_used TEXT
    );

    CREATE TABLE IF NOT EXISTS github_connections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      office_id INTEGER NOT NULL UNIQUE,
      installation_id INTEGER,
      repo_owner TEXT,
      repo_name TEXT,
      access_token_keychain_account TEXT UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_office ON tasks(office_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_column ON tasks(column_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_executions_task ON task_executions(task_id);
    CREATE INDEX IF NOT EXISTS idx_approvals_status ON approvals(status);
    CREATE INDEX IF NOT EXISTS idx_routines_next ON routines(next_run) WHERE enabled = 1;
  `);

  // Insert default user and main office if not present
  const userCount = db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number };
  if (userCount.cnt === 0) {
    db.prepare('INSERT INTO users (name, email) VALUES (?, ?)').run('Ripon Hossain Shuvo', 'ripon@local.office');
  }

  const officeCount = db.prepare('SELECT COUNT(*) as cnt FROM offices').get() as { cnt: number };
  if (officeCount.cnt === 0) {
    db.prepare('INSERT INTO offices (name, slug, description) VALUES (?, ?, ?)').run('প্রধান অফিস (Main Office)', 'main-office', 'Ripon Web Tech Main Workspace');
  }

  // Ensure a CEO agent exists for the main office
  const ceoCount = db.prepare("SELECT COUNT(*) as cnt FROM agents WHERE type = 'CEO'").get() as { cnt: number };
  if (ceoCount.cnt === 0) {
    const mainOffice = db.prepare('SELECT id FROM offices WHERE slug = ?').get('main-office') as { id: number };
    db.prepare('INSERT INTO agents (office_id, name, type, status, capabilities_json) VALUES (?, ?, ?, ?, ?)').run(
      mainOffice.id,
      'এআই সিইও (AI CEO)',
      'CEO',
      'idle',
      JSON.stringify(['task-orchestration', 'ceo-plan', 'review-assignment'])
    );
  }

  return db;
}
