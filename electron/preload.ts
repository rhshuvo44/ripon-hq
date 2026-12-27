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
