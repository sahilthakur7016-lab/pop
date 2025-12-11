import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { Quiz, QuizSchema } from './schemas/quiz.schema';
import { Section, SectionSchema } from './schemas/section.schema';
import { Question, QuestionSchema } from './schemas/question.schema';
import { Attempt, AttemptSchema } from './schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerSchema } from './schemas/attempt-answer.schema';
import { QuizLog, QuizLogSchema } from './schemas/quiz-log.schema';
import { BulkUploadLog, BulkUploadLogSchema } from './schemas/bulk-upload-log.schema';
import { Payment, PaymentSchema } from './schemas/payment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Quiz.name, schema: QuizSchema },
      { name: Section.name, schema: SectionSchema },
      { name: Question.name, schema: QuestionSchema },
      { name: Attempt.name, schema: AttemptSchema },
      { name: AttemptAnswer.name, schema: AttemptAnswerSchema },
      { name: QuizLog.name, schema: QuizLogSchema },
      { name: BulkUploadLog.name, schema: BulkUploadLogSchema },
      { name: Payment.name, schema: PaymentSchema },
    ]),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}

