import mongoose, { Document, Schema } from 'mongoose';

export interface IMentor extends Document {
  userId: mongoose.Types.ObjectId;
  designation: string;
  department: string;
  specializations: string[];
  bio: string;
  phone: string;
  maxInterns: number;
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const mentorSchema = new Schema<IMentor>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    designation: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    specializations: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    maxInterns: {
      type: Number,
      default: 20,
      min: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'mentors',
  }
);

export const Mentor = mongoose.model<IMentor>('Mentor', mentorSchema);
