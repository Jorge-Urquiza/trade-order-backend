import fs from 'node:fs';
import { DataSource } from 'typeorm';
import { TradeOrderEntity } from '../entities/trade-order.entity';
import { env } from './env';

function buildSslConfig(): { ca?: string; rejectUnauthorized: boolean } | undefined {
  if (!env.db.sslEnabled) {
    return undefined;
  }

  const ca = env.db.sslCaPath ? fs.readFileSync(env.db.sslCaPath, 'utf8') : undefined;

  return {
    ca,
    rejectUnauthorized: env.db.sslRejectUnauthorized
  };
}

export const appDataSource = new DataSource({
  type: 'mysql',
  host: env.db.host,
  port: env.db.port,
  username: env.db.user,
  password: env.db.password,
  database: env.db.name,
  entities: [TradeOrderEntity],
  synchronize: env.db.synchronize,
  logging: env.db.logging,
  ssl: buildSslConfig()
});

export async function initializeDatabase(): Promise<DataSource> {
  if (!appDataSource.isInitialized) {
    await appDataSource.initialize();
  }

  return appDataSource;
}

export async function destroyDatabase(): Promise<void> {
  if (appDataSource.isInitialized) {
    await appDataSource.destroy();
  }
}
