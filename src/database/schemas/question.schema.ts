import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type QuestionDocument = Question & Document;

export enum QuestionType {
  MCQ = 'mcq',
  NUMERIC = 'numeric',
  TYPED = 'typed',
}

export enum Difficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

@Schema({ timestamps: true })
export class Option {
  @Prop({ required: true })
  id: number;

  @Prop({ required: true })
  text: string;
}

const OptionSchema = SchemaFactory.createForClass(Option);

@Schema({ timestamps: true })
export class Question {
  @Prop({ type: Types.ObjectId, ref: 'Quiz', required: true })
  quizId: Types.ObjectId;

  @Prop({ required: true })
  sectionId: string;

  @Prop({ required: true })
  questionText: string;

  @Prop()
  questionImage?: string;

  @Prop({ type: [OptionSchema], required: true })
  options: Option[];

  @Prop({ required: true })
  correctOptionId: number;

  @Prop({ enum: Difficulty, default: Difficulty.MEDIUM })
  difficulty: Difficulty;

  @Prop({ required: true, default: 1 })
  marks: number;

  @Prop({ default: 0 })
  negativeMarks: number;

  @Prop({ enum: QuestionType, default: QuestionType.MCQ })
  type: QuestionType;

  @Prop({ default: true })
  isActive: boolean;
}

export const QuestionSchema = SchemaFactory.createForClass(Question);
QuestionSchema.index({ quizId: 1, sectionId: 1 });

