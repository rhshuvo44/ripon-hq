declare global {
  interface Window {
    api: {
      engine: {
        testClaudeCode: (data?: unknown) => Promise<unknown>;
        stop: (data?: unknown) => Promise<unknown>;
        getStatus: (data?: unknown) => Promise<unknown>;
        cancelStop: (data?: unknown) => Promise<unknown>;
      };
      invoke: (channel: string, data?: unknown) => Promise<unknown>;
      send: (channel: string, data?: unknown) => void;
      on: (channel: string, listener: (event: unknown, ...args: unknown[]) => void) => () => void;
    };
  }
}

export {};
