import mongoose, { Document, Schema } from 'mongoose';

export interface IAttendance extends Document {
  internId: mongoose.Types.ObjectId;
  batchId?: mongoose.Types.ObjectId;
  date: Date;
  status: 'Present' | 'Absent' | 'Excused' | 'Late';
  notes?: string;
  recordedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceSchema = new Schema<IAttendance>(
  {
    internId: {
      type: Schema.Types.ObjectId,
      ref: 'Intern',
      required: true,
      index: true,
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: 'InternshipBatch',
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['Present', 'Absent', 'Excused', 'Late'],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    recordedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'attendance',
  }
);

attendanceSchema.index({ internId: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model<IAttendance>('Attendance', attendanceSchema);
