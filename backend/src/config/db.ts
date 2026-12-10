import mongoose from 'mongoose';
import { env } from './env';

let isConnected = false;

export async function connectDatabase(uri?: string): Promise<typeof mongoose> {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const targetUri = uri || env.mongodbUri;

  mongoose.set('strictQuery', true);

  await mongoose.connect(targetUri, {
    dbName: env.mongodbDbName,
    maxPoolSize: 20,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  isConnected = true;
  return mongoose;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
}
