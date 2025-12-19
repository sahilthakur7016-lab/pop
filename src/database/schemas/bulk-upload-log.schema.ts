import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BulkUploadLogDocument = BulkUploadLog & Document;

export enum UploadStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Schema({ timestamps: true, suppressReservedKeysWarning: true })
export class BulkUploadLog {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  uploadedBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Quiz', required: true })
  quizId: Types.ObjectId;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  filePath: string;

  @Prop({ enum: UploadStatus, default: UploadStatus.PENDING })
  status: UploadStatus;

  @Prop({ default: 0 })
  totalRecords: number;

  @Prop({ default: 0 })
  successCount: number;

  @Prop({ default: 0 })
  failedCount: number;

  @Prop({ type: [String], default: [] })
  errors: string[];
}

export const BulkUploadLogSchema = SchemaFactory.createForClass(BulkUploadLog);

