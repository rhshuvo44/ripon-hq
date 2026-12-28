import { contextBridge, ipcRenderer } from 'electron';

// Expose a minimal, typed API to the renderer (Next.js App Router pages/components).
// All IPC goes through this bridge. The renderer never has direct Node access.
const api = {
  // Engine adapter
  engine: {
    testClaudeCode: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('engine:test-claude-code', data),
    stop: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('engine:stop', data),
    getStatus: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('engine:get-status', data),
    cancelStop: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('engine:cancel-stop', data),
  },

  // Offices
  office: {
    list: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('office:list', data),
    create: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('office:create', data),
    delete: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('office:delete', data),
  },

  // Agents
  agent: {
    list: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('agent:list', data),
    create: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('agent:create', data),
    updateStatus: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('agent:update-status', data),
  },

  // Tasks
  task: {
    list: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('task:list', data),
    create: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('task:create', data),
    updateStatus: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('task:update-status', data),
  },

  // Build / task execution chain
  build: {
    run: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('build:run', data),
    execute: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('build:execute', data),
  },

  // Approval gate
  approval: {
    list: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('approval:list', data),
    approve: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('approval:approve', data),
    reject: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('approval:reject', data),
  },

  // Run history
  runHistory: {
    list: <T = unknown>(data?: unknown): Promise<T> =>
      ipcRenderer.invoke('run-history:list', data),
  },

  invoke: <T = unknown>(channel: string, data?: unknown): Promise<T> =>
    ipcRenderer.invoke(channel, data),

  send: (channel: string, data?: unknown): void =>
    ipcRenderer.send(channel, data),

  on: (channel: string, listener: (event: unknown, ...args: unknown[]) => void) => {
    const subscription = ipcRenderer.on(channel, (_event, ...args) => {
      listener(_event, ...args);
    });
    return () => {
      ipcRenderer.removeListener(channel, listener as never);
      subscription.removeAllListeners(channel);
    };
  },
};

contextBridge.exposeInMainWorld('api', api);

// Declared so TypeScript in the renderer can use window.api
declare global {
  interface Window {
    api: typeof api;
  }
}
