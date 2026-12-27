import { contextBridge, ipcRenderer } from 'electron';

// Expose a minimal, typed API to the renderer (Next.js App Router pages/components).
// All IPC goes through this bridge. The renderer never has direct Node access.
contextBridge.exposeInMainWorld('api', {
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
});

// Declared so TypeScript in the renderer can use window.api
declare global {
  interface Window {
    api: typeof import('./preload').api;
  }
}
