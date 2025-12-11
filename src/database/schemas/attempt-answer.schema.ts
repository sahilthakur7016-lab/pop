import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AttemptAnswerDocument = AttemptAnswer & Document;

export enum AnswerStatus {
  NOT_ANSWERED = 'not-answered',
  ANSWERED = 'answered',
  REVIEW = 'review',
}

@Schema({ timestamps: true })
export class AttemptAnswer {
  @Prop({ type: Types.ObjectId, ref: 'Attempt', required: true })
  attemptId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Question', required: true })
  questionId: Types.ObjectId;

  @Prop()
  selectedOptionId?: number;

  @Prop({ default: false })
  markedForReview: boolean;

  @Prop({ enum: AnswerStatus, default: AnswerStatus.NOT_ANSWERED })
  status: AnswerStatus;

  @Prop({ default: false })
  isCorrect: boolean;

  @Prop({ default: 0 })
  marksObtained: number;
}

export const AttemptAnswerSchema = SchemaFactory.createForClass(AttemptAnswer);
AttemptAnswerSchema.index({ attemptId: 1, questionId: 1 }, { unique: true });

