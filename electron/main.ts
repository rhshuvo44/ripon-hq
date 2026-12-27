import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { spawn, ChildProcess } from 'child_process';

let mainWindow: BrowserWindow | null = null;
let nextProcess: ChildProcess | null = null;

const PORT = process.env.PORT || '3000';
const IS_DEV = process.env.NODE_ENV === 'development';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: 'Ripon HQ',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (IS_DEV) {
    mainWindow.loadURL(`http://localhost:${PORT}`);
    // eslint-disable-next-line no-console
    console.log(`[electron] Loading Next.js dev server at http://localhost:${PORT}`);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../app/out/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

function startNextJs() {
  if (!IS_DEV) return;
  const appDir = path.join(__dirname, '..', 'app');
  nextProcess = spawn('npm', ['run', 'dev'], {
    cwd: appDir,
    stdio: 'inherit',
    env: { ...process.env, PORT, NODE_ENV: 'development' },
  });
  nextProcess.on('exit', (code, signal) => {
    // eslint-disable-next-line no-console
    console.log(`[electron] Next.js process exited: code=${code} signal=${signal}`);
  });
}

app.whenReady().then(() => {
  createWindow();
  startNextJs();
});

app.on('window-all-closed', () => {
  if (nextProcess) {
    nextProcess.kill();
    nextProcess = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Engine adapter status
let engineAdapterStatus = {
  claudeCode: { status: '' as string, model: '', lastTest: null as string | null },
  openCode: { status: 'idle', model: 'OpenCode Standard', lastTest: null as string | null },
  antigravity: { status: 'idle', model: 'Antigravity v2', lastTest: null as string | null },
  gemini: { status: 'idle', model: 'Gemini 1.5 Pro', lastTest: null as string | null },
  codex: { status: 'idle', model: 'OpenAI Codex', lastTest: null as string | null }
};

let activeTask: { id: string; action: string } | null = null;

let stopRequested: Map<string, boolean> = new Map();

// Ping handler
ipcMain.handle('ping', async () => 'pong');

// Test Claude Code engine
ipcMain.handle('engine:test-claude-code', async () => {
  engineAdapterStatus.claudeCode = {
    status: 'testing',
    model: 'Claude 3.5 Sonnet',
    lastTest: new Date().toISOString()
  };
  // Simulate a test that completes in 1-2 seconds
  await new Promise(resolve => setTimeout(resolve, 1500));
  engineAdapterStatus.claudeCode = {
    status: 'active',
    model: 'Claude 3.5 Sonnet',
    lastTest: new Date().toISOString()
  };
  return { success: true, engine: 'claude-code', model: 'Claude 3.5 Sonnet' };
});

// Stop active task
ipcMain.handle('engine:stop', async () => {
  const taskId = activeTask?.id;
  if (taskId) {
    stopRequested.set(taskId, true);
    activeTask = null;
  }
  return { success: true, stopped: taskId !== null };
});

// Get engine adapter status
ipcMain.handle('engine:get-status', async () => ({
  ...engineAdapterStatus
}));

// Cancel stop request for a task
ipcMain.handle('engine:cancel-stop', async () => {
  stopRequested.delete(activeTask?.id ?? '');
  return { success: true };
});
