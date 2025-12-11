import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type QuizDocument = Quiz & Document;

@Schema({ timestamps: true })
export class Quiz {
  @Prop({ required: true })
  title: string;

  @Prop()
  description: string;

  @Prop({ required: true, default: 180 }) // duration in minutes
  duration: number;

  @Prop({ required: true, default: 0 })
  totalMarks: number;

  @Prop({ required: true, type: Date })
  startTime: Date;

  @Prop({ required: true, type: Date })
  endTime: Date;

  @Prop({ type: [{ type: String }], required: true })
  sections: string[]; // section names

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;

  @Prop({ default: false })
  isPublished: boolean;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  allowedStudents: Types.ObjectId[]; // If empty, quiz is open to all students. If not empty, only these students can access.
}

export const QuizSchema = SchemaFactory.createForClass(Quiz);

