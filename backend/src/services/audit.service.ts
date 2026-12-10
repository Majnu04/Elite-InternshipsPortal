import { Request } from 'express';
import mongoose from 'mongoose';
import { AuditLog } from '../models/AuditLog';

export interface AuditInput {
  req?: Request;
  actorId?: mongoose.Types.ObjectId | string;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string | mongoose.Types.ObjectId;
  details?: Record<string, unknown>;
}

export async function recordAuditLog(input: AuditInput): Promise<void> {
  try {
    await AuditLog.create({
      actorId: input.actorId || input.req?.user?._id,
      actorEmail: input.actorEmail || input.req?.user?.email,
      actorRole: input.actorRole || input.req?.user?.role,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ? String(input.resourceId) : undefined,
      details: input.details,
      ipAddress: input.req?.ip,
      userAgent: input.req?.get('user-agent'),
    });
  } catch (err) {
    console.error('Failed to record audit log:', err);
  }
}
