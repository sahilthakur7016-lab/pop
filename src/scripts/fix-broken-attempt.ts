import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Attempt, AttemptDocument } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerDocument } from '../database/schemas/attempt-answer.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Types } from 'mongoose';

async function fixBrokenAttempt() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const attemptModel = app.get<Model<AttemptDocument>>(getModelToken(Attempt.name));
  const attemptAnswerModel = app.get<Model<AttemptAnswerDocument>>(getModelToken(AttemptAnswer.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));

  try {
    console.log('\n🔍 Finding broken attempt with missing questions...\n');

    const attemptId = '692d83fe448e1b352a9e54c4';
    const attempt = await attemptModel.findById(attemptId);
    
    if (!attempt) {
      console.log('❌ Attempt not found');
      await app.close();
      return;
    }

    console.log(`✅ Found attempt: ${attempt._id}`);
    console.log(`   Quiz ID: ${attempt.quizId}`);

    // Get all attempt answers
    const attemptAnswers = await attemptAnswerModel.find({
      attemptId: new Types.ObjectId(attemptId),
    });

    console.log(`\n📝 Found ${attemptAnswers.length} attempt answers`);

    // Get all active questions for this quiz
    const allQuestions = await questionModel.find({
      quizId: attempt.quizId,
      isActive: true,
    });

    console.log(`📚 Found ${allQuestions.length} active questions in quiz`);

    if (allQuestions.length === 0) {
      console.log('❌ No active questions found in quiz. Cannot fix this attempt.');
      await app.close();
      return;
    }

    // Check which questions are missing
    const missingQuestionIds: string[] = [];
    const foundAnswers: any[] = [];

    for (const answer of attemptAnswers) {
      const question = allQuestions.find(
        (q) => q._id.toString() === answer.questionId.toString(),
      );

      if (!question) {
        missingQuestionIds.push(answer.questionId.toString());
        console.log(`   ⚠️  Missing question: ${answer.questionId}`);
      } else {
        foundAnswers.push({ answer, question });
      }
    }

    if (missingQuestionIds.length === attemptAnswers.length) {
      console.log('\n❌ All questions are missing. This attempt cannot be fixed.');
      console.log('   Options:');
      console.log('   1. Delete this attempt and let student retake');
      console.log('   2. Restore old questions from backup');
      await app.close();
      return;
    }

    console.log(`\n✅ Found ${foundAnswers.length} valid answers out of ${attemptAnswers.length}`);

    // Re-evaluate with only valid answers
    let totalScore = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalNotAttempted = 0;

    for (const { answer, question } of foundAnswers) {
      if (!answer.selectedOptionId || answer.selectedOptionId === null || answer.selectedOptionId === undefined) {
        totalNotAttempted++;
        await attemptAnswerModel.findByIdAndUpdate(answer._id, {
          isCorrect: false,
          marksObtained: 0,
        });
        continue;
      }

      const isCorrect = answer.selectedOptionId === question.correctOptionId;
      const questionMarks = 5;
      let marksObtained = 0;

      if (isCorrect) {
        marksObtained = questionMarks;
        totalScore += questionMarks;
        totalCorrect++;
      } else {
        marksObtained = 0;
        totalWrong++;
      }

      await attemptAnswerModel.findByIdAndUpdate(answer._id, {
        isCorrect,
        marksObtained,
      });
    }

    // Delete answers for missing questions
    if (missingQuestionIds.length > 0) {
      console.log(`\n🗑️  Deleting ${missingQuestionIds.length} answers for missing questions...`);
      await attemptAnswerModel.deleteMany({
        attemptId: new Types.ObjectId(attemptId),
        questionId: { $in: missingQuestionIds.map(id => new Types.ObjectId(id)) },
      });
    }

    // Update attempt
    await attemptModel.findByIdAndUpdate(attemptId, {
      score: totalScore,
      totalCorrect,
      totalWrong,
      totalNotAttempted: totalNotAttempted + missingQuestionIds.length,
      isEvaluated: true,
    });

    console.log(`\n✅ Updated attempt:`);
    console.log(`   Score: ${totalScore.toFixed(2)}`);
    console.log(`   Correct: ${totalCorrect}`);
    console.log(`   Wrong: ${totalWrong}`);
    console.log(`   Not Attempted: ${totalNotAttempted + missingQuestionIds.length}`);
    console.log(`\n✨ Done! Please refresh the admin page.\n`);

  } catch (error) {
    console.error('❌ Fatal error:', error);
  } finally {
    await app.close();
  }
}

fixBrokenAttempt();

