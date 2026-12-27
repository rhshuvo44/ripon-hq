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
    title: 'Ripon Web Tech Office',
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

// IPC handlers will be registered here as features are implemented
ipcMain.handle('ping', async () => 'pong');
