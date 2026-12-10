import http from 'http';
import { env, validateProdEnv } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/db';
import { Setting } from './models/Setting';
import { createApp } from './app';

async function bootstrap(): Promise<void> {
  validateProdEnv();
  await connectDatabase();

  // Ensure platform settings document exists
  await Setting.findOneAndUpdate(
    { key: 'platform' },
    { $setOnInsert: { key: 'platform' } },
    { upsert: true, new: true }
  );

  const app = createApp();
  const server = http.createServer(app);

  server.listen(env.port, () => {
    console.log(
      `Elite Intern Portal API listening on port ${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}. Gracefully shutting down...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('Failed to start Elite Intern Portal API:', err);
  process.exit(1);
});
