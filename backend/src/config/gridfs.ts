import mongoose from 'mongoose';
import { Readable } from 'stream';

let bucket: mongoose.mongo.GridFSBucket | null = null;
let bucketDbName: string | null = null;

export function getGridFSBucket(): mongoose.mongo.GridFSBucket {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection not initialized for GridFS');
  }
  if (!bucket || bucketDbName !== db.databaseName) {
    bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: 'portalFiles' });
    bucketDbName = db.databaseName;
  }
  return bucket;
}

export async function uploadBufferToGridFS(
  buffer: Buffer,
  filename: string,
  contentType: string,
  metadata: Record<string, unknown> = {}
): Promise<mongoose.Types.ObjectId> {
  const gridFsBucket = getGridFSBucket();
  return new Promise((resolve, reject) => {
    const uploadStream = gridFsBucket.openUploadStream(filename, {
      contentType,
      metadata,
    });
    Readable.from(buffer)
      .pipe(uploadStream)
      .on('error', reject)
      .on('finish', () => {
        resolve(uploadStream.id as mongoose.Types.ObjectId);
      });
  });
}

export async function downloadBufferFromGridFS(
  fileId: mongoose.Types.ObjectId
): Promise<Buffer> {
  const gridFsBucket = getGridFSBucket();
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const stream = gridFsBucket.openDownloadStream(fileId);
    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(Buffer.concat(chunks)));
  });
}

export async function deleteFromGridFS(fileId: mongoose.Types.ObjectId): Promise<void> {
  const gridFsBucket = getGridFSBucket();
  await gridFsBucket.delete(fileId);
}
