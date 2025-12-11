import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StudentController } from './student.controller';
import { StudentService } from './student.service';
import { Quiz, QuizSchema } from '../database/schemas/quiz.schema';
import { Question, QuestionSchema } from '../database/schemas/question.schema';
import { Attempt, AttemptSchema } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerSchema } from '../database/schemas/attempt-answer.schema';
import { QuizLog, QuizLogSchema } from '../database/schemas/quiz-log.schema';
import { Section, SectionSchema } from '../database/schemas/section.schema';
import { Payment, PaymentSchema } from '../database/schemas/payment.schema';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Quiz.name, schema: QuizSchema },
      { name: Question.name, schema: QuestionSchema },
      { name: Attempt.name, schema: AttemptSchema },
      { name: AttemptAnswer.name, schema: AttemptAnswerSchema },
      { name: QuizLog.name, schema: QuizLogSchema },
      { name: Section.name, schema: SectionSchema },
      { name: Payment.name, schema: PaymentSchema },
    ]),
    PaymentModule,
  ],
  controllers: [StudentController],
  providers: [StudentService],
  exports: [StudentService],
})
export class StudentModule {}

