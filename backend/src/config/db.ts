import mongoose from 'mongoose';
import { env } from './env';

let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDatabase(uri?: string, dbNameOverride?: string): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const targetUri = uri || env.mongodbUri;
  const resolvedDbName = dbNameOverride || (uri ? undefined : env.mongodbDbName);
  const isServerless = Boolean(process.env.VERCEL);

  mongoose.set('strictQuery', true);

  connectionPromise = mongoose
    .connect(targetUri, {
      ...(resolvedDbName ? { dbName: resolvedDbName } : {}),
      maxPoolSize: isServerless ? 10 : 20,
      minPoolSize: isServerless ? 0 : 2,
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 30000,
    })
    .then((m) => m)
    .catch((err) => {
      connectionPromise = null;
      throw err;
    });

  return connectionPromise;
}

export async function disconnectDatabase(): Promise<void> {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
