import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  port: number;
  db: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
    synchronize: boolean;
    logging: boolean;
    sslEnabled: boolean;
    sslCaPath: string;
    sslRejectUnauthorized: boolean;
  };
}

function toBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) {
    return defaultValue;
  }

  return value.toLowerCase() === 'true';
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    name: process.env.DB_NAME ?? 'trade',
    user: process.env.DB_USER ?? 'user',
    password: process.env.DB_PASSWORD ?? 'root',
    synchronize: toBoolean(process.env.DB_SYNCHRONIZE, true),
    logging: toBoolean(process.env.DB_LOGGING, false),
    sslEnabled: toBoolean(process.env.DB_SSL_ENABLED, false),
    sslCaPath: process.env.DB_SSL_CA_PATH ?? '',
    sslRejectUnauthorized: toBoolean(process.env.DB_SSL_REJECT_UNAUTHORIZED, true)
  }
} satisfies EnvConfig;

