import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ResultController } from './result.controller';
import { ResultService } from './result.service';
import { Attempt, AttemptSchema } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerSchema } from '../database/schemas/attempt-answer.schema';
import { Question, QuestionSchema } from '../database/schemas/question.schema';
import { Quiz, QuizSchema } from '../database/schemas/quiz.schema';
import { Section, SectionSchema } from '../database/schemas/section.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Attempt.name, schema: AttemptSchema },
      { name: AttemptAnswer.name, schema: AttemptAnswerSchema },
      { name: Question.name, schema: QuestionSchema },
      { name: Quiz.name, schema: QuizSchema },
      { name: Section.name, schema: SectionSchema },
    ]),
  ],
  controllers: [ResultController],
  providers: [ResultService],
  exports: [ResultService],
})
export class ResultModule {}

