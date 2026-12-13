import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
export function databaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres', url,
    entities: [join(__dirname, 'entities', '*.entity.{ts,js}')],
    migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
    synchronize: false, migrationsRun: false,
    extra: { connectionTimeoutMillis: 5000, statement_timeout: 5000 },
  };
}
