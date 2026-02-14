import { env } from './config/env';
import { destroyDatabase } from './config/database';
import { buildDatabaseAppDependencies } from './config/dependency-container';
import { createApp } from './app';

async function bootstrap(): Promise<void> {
  const dependencies = await buildDatabaseAppDependencies();
  const app = createApp(dependencies);

  const server = app.listen(env.port, () => {
    console.log(`Trade Order API listening on port ${env.port}`);
  });

  const shutdown = async (): Promise<void> => {
    await destroyDatabase();
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch(async (error: unknown) => {
  console.error('Failed to start application', error);
  await destroyDatabase();
  process.exit(1);
});

