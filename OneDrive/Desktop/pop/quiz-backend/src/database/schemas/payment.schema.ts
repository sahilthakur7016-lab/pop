import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentDocument = Payment & Document;

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

@Schema({ timestamps: true })
export class Payment {
  @Prop({ type: Types.ObjectId, ref: 'Quiz', required: true })
  quizId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  studentId: Types.ObjectId;

  @Prop({ required: true })
  stripeSessionId: string;

  @Prop()
  stripePaymentIntentId?: string;

  @Prop({ required: true, type: Number })
  amount: number; // Amount in cents

  @Prop({ required: true })
  currency: string; // e.g., 'usd', 'inr'

  @Prop({ enum: PaymentStatus, default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Prop({ type: Date })
  paidAt?: Date;

  @Prop()
  failureReason?: string;

  @Prop({ type: Types.ObjectId, ref: 'Attempt' })
  attemptId?: Types.ObjectId; // Link to the attempt after payment is verified
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
PaymentSchema.index({ quizId: 1, studentId: 1 });
PaymentSchema.index({ stripeSessionId: 1 });
PaymentSchema.index({ stripePaymentIntentId: 1 });

