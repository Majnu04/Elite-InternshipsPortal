import mongoose, { Document, Schema } from 'mongoose';

export interface ISetting extends Document {
  key: string;
  companyName: string;
  companyWebsite: string;
  portalDomain: string;
  contactEmail: string;
  contactPhone: string;
  location: string;
  udyamRegNo: string;
  issuingAuthorityName: string;
  issuingAuthorityTitle: string;
  includeAuthorizedSignature: boolean;
  includeCompanyStamp: boolean;
  offerLetterPrefix: string;
  certificatePrefix: string;
  minCourseCompletionForCertificate: number;
  minApprovedAssignmentsForCertificate: number;
  maxUploadSizeMb: number;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const settingSchema = new Schema<ISetting>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'platform',
    },
    companyName: {
      type: String,
      default: 'Elite Digital Solutions',
    },
    companyWebsite: {
      type: String,
      default: 'https://elitedigitalsolutions.co.in/',
    },
    portalDomain: {
      type: String,
      default: 'https://interns.elitedigitalsolutions.co.in/',
    },
    contactEmail: {
      type: String,
      default: 'elitetechsolutions04@gmail.com',
    },
    contactPhone: {
      type: String,
      default: '+91 78938 04498',
    },
    location: {
      type: String,
      default: 'Hafeezpet, Hyderabad, Telangana, India – 500049',
    },
    udyamRegNo: {
      type: String,
      default: 'UDYAM-AP-15-0033279',
    },
    issuingAuthorityName: {
      type: String,
      default: 'N. Gowri Shanker',
    },
    issuingAuthorityTitle: {
      type: String,
      default: 'Authorised Signatory',
    },
    includeAuthorizedSignature: {
      type: Boolean,
      default: false,
    },
    includeCompanyStamp: {
      type: Boolean,
      default: false,
    },
    offerLetterPrefix: {
      type: String,
      default: 'EDS/OL',
    },
    certificatePrefix: {
      type: String,
      default: 'EDS-CERT',
    },
    minCourseCompletionForCertificate: {
      type: Number,
      default: 80,
      min: 0,
      max: 100,
    },
    minApprovedAssignmentsForCertificate: {
      type: Number,
      default: 1,
      min: 0,
    },
    maxUploadSizeMb: {
      type: Number,
      default: 10,
      min: 1,
      max: 25,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    collection: 'settings',
  }
);

export const Setting = mongoose.model<ISetting>('Setting', settingSchema);
