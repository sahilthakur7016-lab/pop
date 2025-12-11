import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { Section, SectionSchema } from '../database/schemas/section.schema';
import { Quiz, QuizSchema } from '../database/schemas/quiz.schema';
import { Question, QuestionSchema } from '../database/schemas/question.schema';
import { Attempt, AttemptSchema } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerSchema } from '../database/schemas/attempt-answer.schema';
import { BulkUploadLog, BulkUploadLogSchema } from '../database/schemas/bulk-upload-log.schema';
import { User, UserSchema } from '../database/schemas/user.schema';
import { Payment, PaymentSchema } from '../database/schemas/payment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Section.name, schema: SectionSchema },
      { name: Quiz.name, schema: QuizSchema },
      { name: Question.name, schema: QuestionSchema },
      { name: Attempt.name, schema: AttemptSchema },
      { name: AttemptAnswer.name, schema: AttemptAnswerSchema },
      { name: BulkUploadLog.name, schema: BulkUploadLogSchema },
      { name: User.name, schema: UserSchema },
      { name: Payment.name, schema: PaymentSchema },
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}

