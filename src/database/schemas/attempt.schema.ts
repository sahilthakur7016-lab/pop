import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AttemptDocument = Attempt & Document;

export enum AttemptStatus {
  IN_PROGRESS = 'in_progress',
  SUBMITTED = 'submitted',
  AUTO_SUBMITTED = 'auto_submitted',
}

@Schema({ timestamps: true })
export class Attempt {
  @Prop({ type: Types.ObjectId, ref: 'Quiz', required: true })
  quizId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  studentId: Types.ObjectId;

  @Prop({ required: true, type: Date })
  startTime: Date;

  @Prop({ type: Date })
  submitTime?: Date;

  @Prop({ enum: AttemptStatus, default: AttemptStatus.IN_PROGRESS })
  status: AttemptStatus;

  @Prop({ default: 0 })
  score: number;

  @Prop({ default: 0 })
  totalCorrect: number;

  @Prop({ default: 0 })
  totalWrong: number;

  @Prop({ default: 0 })
  totalNotAttempted: number;

  @Prop({ default: false })
  isEvaluated: boolean;

  @Prop({ default: false })
  isResultAllowed: boolean;

  @Prop({ type: Number })
  selectedQuestionCount?: number;
}

export const AttemptSchema = SchemaFactory.createForClass(Attempt);
AttemptSchema.index({ quizId: 1, studentId: 1 });
AttemptSchema.index({ studentId: 1, status: 1 });

