declare global {
  interface Window {
    api: {
      engine: {
        testClaudeCode: (data?: unknown) => Promise<unknown>;
        stop: (data?: unknown) => Promise<unknown>;
        getStatus: (data?: unknown) => Promise<unknown>;
        cancelStop: (data?: unknown) => Promise<unknown>;
      };
      agent: {
        list: (data?: unknown) => Promise<unknown>;
        create: (data?: unknown) => Promise<unknown>;
        updateStatus: (data?: unknown) => Promise<unknown>;
      };
      task: {
        list: (data?: unknown) => Promise<unknown>;
        create: (data?: unknown) => Promise<unknown>;
        updateStatus: (data?: unknown) => Promise<unknown>;
      };
      build: {
        run: (data?: unknown) => Promise<unknown>;
        execute: (data?: unknown) => Promise<unknown>;
      };
      approval: {
        list: (data?: unknown) => Promise<unknown>;
        approve: (data?: unknown) => Promise<unknown>;
        reject: (data?: unknown) => Promise<unknown>;
      };
      runHistory: {
        list: (data?: unknown) => Promise<unknown>;
      };
      invoke: (channel: string, data?: unknown) => Promise<unknown>;
      send: (channel: string, data?: unknown) => void;
      on: (channel: string, listener: (event: unknown, ...args: unknown[]) => void) => () => void;
    };
  }
}

export {};
