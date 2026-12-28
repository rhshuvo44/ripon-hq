declare module 'better-sqlite3' {
  interface Database {
    prepare(sql: string): any;
    exec(sql: string): void;
    close(): void;
    pragma(sql: string): any;
    [key: string]: any;
  }
  interface DatabaseConstructor {
    new (filename: string, options?: any): Database;
    (filename: string, options?: any): Database;
  }
  const Database: DatabaseConstructor;
  namespace Database {
    export interface Database {
      prepare(sql: string): any;
      exec(sql: string): void;
      close(): void;
      pragma(sql: string): any;
      [key: string]: any;
    }
  }
  export default Database;
}
