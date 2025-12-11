import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type QuizLogDocument = QuizLog & Document;

export enum LogType {
  TAB_SWITCH = 'tab_switch',
  WARNING = 'warning',
  FULLSCREEN_EXIT = 'fullscreen_exit',
}

@Schema({ timestamps: true })
export class QuizLog {
  @Prop({ type: Types.ObjectId, ref: 'Attempt', required: true })
  attemptId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  studentId: Types.ObjectId;

  @Prop({ enum: LogType, required: true })
  type: LogType;

  @Prop()
  message?: string;

  @Prop({ type: Object })
  metadata?: Record<string, any>;
}

export const QuizLogSchema = SchemaFactory.createForClass(QuizLog);
QuizLogSchema.index({ attemptId: 1, createdAt: -1 });

