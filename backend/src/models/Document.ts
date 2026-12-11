import mongoose, { Document, Schema } from 'mongoose';

export type DocumentCategory =
  | 'Offer Letters'
  | 'Internship Guidelines'
  | 'Learning Notes'
  | 'Assignment References'
  | 'Project Resources'
  | 'Other Approved Documents';

export interface IDocumentRevision {
  version: number;
  gridFsFileId: mongoose.Types.ObjectId;
  referenceId?: string;
  generatedAt: Date;
  generatedBy: mongoose.Types.ObjectId;
  reason?: string;
}

export interface IDocumentRecord extends Document {
  title: string;
  description?: string;
  category: DocumentCategory;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  gridFsFileId: mongoose.Types.ObjectId;
  ownerInternId?: mongoose.Types.ObjectId;
  batchId?: mongoose.Types.ObjectId;
  courseId?: mongoose.Types.ObjectId;
  assignmentId?: mongoose.Types.ObjectId;
  accessScope: 'INTERN_ONLY' | 'BATCH' | 'COURSE' | 'ALL_INTERNS' | 'ADMIN_ONLY';
  referenceId?: string;
  issueStatus?: 'Draft' | 'Issued' | 'Revised' | 'Revoked';
  issuingAuthority?: {
    name: string;
    title: string;
  };
  offerMetadata?: {
    studentName: string;
    studentEmail: string;
    internshipRole: string;
    technologyDomain: string;
    startDate: Date;
    endDate: Date;
    durationLabel: string;
    mode: string;
    issueDate: Date;
    engagementType?: string;
    monthlyStipend?: number;
    totalStipend?: number;
    offerValidTill?: Date;
    reportingTo?: string;
    workLocation?: string;
    authorizedSigned?: boolean;
    acceptedAt?: Date;
    acceptedByName?: string;
    acceptedPlace?: string;
  };
  version: number;
  revisions: IDocumentRevision[];
  uploadedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const documentSchema = new Schema<IDocumentRecord>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Offer Letters',
        'Internship Guidelines',
        'Learning Notes',
        'Assignment References',
        'Project Resources',
        'Other Approved Documents',
      ],
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
    },
    gridFsFileId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    ownerInternId: {
      type: Schema.Types.ObjectId,
      ref: 'Intern',
      index: true,
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: 'InternshipBatch',
      index: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      index: true,
    },
    assignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Assignment',
      index: true,
    },
    accessScope: {
      type: String,
      enum: ['INTERN_ONLY', 'BATCH', 'COURSE', 'ALL_INTERNS', 'ADMIN_ONLY'],
      default: 'ADMIN_ONLY',
      index: true,
    },
    referenceId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    issueStatus: {
      type: String,
      enum: ['Draft', 'Issued', 'Revised', 'Revoked'],
    },
    issuingAuthority: {
      name: String,
      title: String,
    },
    offerMetadata: {
      studentName: String,
      studentEmail: String,
      internshipRole: String,
      technologyDomain: String,
      startDate: Date,
      endDate: Date,
      durationLabel: String,
      mode: String,
      issueDate: Date,
      engagementType: String,
      monthlyStipend: Number,
      totalStipend: Number,
      offerValidTill: Date,
      reportingTo: String,
      workLocation: String,
      authorizedSigned: Boolean,
      acceptedAt: Date,
      acceptedByName: String,
      acceptedPlace: String,
    },
    version: {
      type: Number,
      default: 1,
    },
    revisions: [
      {
        version: Number,
        gridFsFileId: Schema.Types.ObjectId,
        referenceId: String,
        generatedAt: Date,
        generatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        reason: String,
      },
    ],
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'documents',
  }
);

documentSchema.index({ ownerInternId: 1, category: 1 });

export const DocumentRecord = mongoose.model<IDocumentRecord>('Document', documentSchema);
