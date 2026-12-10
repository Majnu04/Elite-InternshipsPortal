import mongoose, { Document, Schema } from 'mongoose';

export interface ICertificate extends Document {
  certificateId: string;
  internId: mongoose.Types.ObjectId;
  studentName: string;
  internshipDomain: string;
  internshipDuration: string;
  completionDate: Date;
  issuedAt: Date;
  issuedBy: mongoose.Types.ObjectId;
  issuingAuthorityName: string;
  issuingAuthorityTitle: string;
  verificationUrl: string;
  status: 'Issued' | 'Revoked';
  revokedAt?: Date;
  revokedBy?: mongoose.Types.ObjectId;
  revokedReason?: string;
  gridFsFileId: mongoose.Types.ObjectId;
  templateVersion: string;
  history: {
    action: 'Issued' | 'Revoked' | 'Regenerated';
    actorId: mongoose.Types.ObjectId;
    timestamp: Date;
    notes?: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const certificateSchema = new Schema<ICertificate>(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    internId: {
      type: Schema.Types.ObjectId,
      ref: 'Intern',
      required: true,
      index: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    internshipDomain: {
      type: String,
      required: true,
      trim: true,
    },
    internshipDuration: {
      type: String,
      required: true,
      trim: true,
    },
    completionDate: {
      type: Date,
      required: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    issuedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    issuingAuthorityName: {
      type: String,
      required: true,
    },
    issuingAuthorityTitle: {
      type: String,
      required: true,
    },
    verificationUrl: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Issued', 'Revoked'],
      default: 'Issued',
      index: true,
    },
    revokedAt: Date,
    revokedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    revokedReason: String,
    gridFsFileId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    templateVersion: {
      type: String,
      default: 'v1',
    },
    history: [
      {
        action: { type: String, enum: ['Issued', 'Revoked', 'Regenerated'], required: true },
        actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        timestamp: { type: Date, default: Date.now },
        notes: String,
      },
    ],
  },
  {
    timestamps: true,
    collection: 'certificates',
  }
);

export const Certificate = mongoose.model<ICertificate>('Certificate', certificateSchema);
