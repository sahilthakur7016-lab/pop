import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Attempt, AttemptDocument, AttemptStatus } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerDocument } from '../database/schemas/attempt-answer.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Types } from 'mongoose';

async function fixMarksAndReEvaluate() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const attemptModel = app.get<Model<AttemptDocument>>(getModelToken(Attempt.name));
  const attemptAnswerModel = app.get<Model<AttemptAnswerDocument>>(getModelToken(AttemptAnswer.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));

  try {
    console.log('\n🔧 Fixing question marks and re-evaluating attempts...\n');

    // Step 1: Update all questions to have marks = 5
    console.log('📝 Step 1: Updating all questions to 5 marks...');
    const updateResult = await questionModel.updateMany(
      { isActive: true },
      { $set: { marks: 5 } }
    );
    console.log(`✅ Updated ${updateResult.modifiedCount} questions to 5 marks\n`);

    // Step 2: Re-evaluate all submitted attempts
    console.log('🔄 Step 2: Re-evaluating all attempts...\n');

    const attempts = await attemptModel.find({
      status: { $in: [AttemptStatus.SUBMITTED, AttemptStatus.AUTO_SUBMITTED] },
    });

    console.log(`📊 Found ${attempts.length} attempts to re-evaluate\n`);

    if (attempts.length === 0) {
      console.log('✅ No attempts to re-evaluate.\n');
      await app.close();
      return;
    }

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < attempts.length; i++) {
      const attempt = attempts[i];
      try {
        console.log(`[${i + 1}/${attempts.length}] Re-evaluating attempt ${attempt._id}...`);

        const quiz = await quizModel.findById(attempt.quizId);
        if (!quiz) {
          console.log(`  ⚠️  Quiz not found, skipping...\n`);
          errorCount++;
          continue;
        }

        // Get attempt answers
        const attemptAnswers = await attemptAnswerModel.find({
          attemptId: new Types.ObjectId(attempt._id),
        });

        // Get question IDs from attempt answers
        const questionIds = attemptAnswers.map(aa => aa.questionId);

        // Get questions
        const questions = await questionModel.find({
          _id: { $in: questionIds },
          isActive: true,
        });

        let totalScore = 0;
        let totalCorrect = 0;
        let totalWrong = 0;
        let totalNotAttempted = 0;

        // Evaluate each answer
        for (const attemptAnswer of attemptAnswers) {
          const question = questions.find(
            (q) => q._id.toString() === attemptAnswer.questionId.toString(),
          );

          if (!question) {
            continue;
          }

          if (!attemptAnswer.selectedOptionId || attemptAnswer.selectedOptionId === null || attemptAnswer.selectedOptionId === undefined) {
            totalNotAttempted++;
            await attemptAnswerModel.findByIdAndUpdate(attemptAnswer._id, {
              isCorrect: false,
              marksObtained: 0,
            });
            continue;
          }

          const isCorrect = attemptAnswer.selectedOptionId === question.correctOptionId;
          // Force marks to 5 for all questions
          const questionMarks = 5;
          let marksObtained = 0;

          if (isCorrect) {
            // Correct answer: give full marks (5)
            marksObtained = questionMarks;
            totalScore += questionMarks;
            totalCorrect++;
          } else {
            // Wrong answer: no marks (no negative marking)
            marksObtained = 0;
            totalScore += 0;
            totalWrong++;
          }

          await attemptAnswerModel.findByIdAndUpdate(attemptAnswer._id, {
            isCorrect,
            marksObtained,
          });
        }

        // Update attempt with new scores
        await attemptModel.findByIdAndUpdate(attempt._id, {
          score: totalScore,
          totalCorrect,
          totalWrong,
          totalNotAttempted,
          isEvaluated: true,
        });

        console.log(`  ✅ Updated: Score=${totalScore.toFixed(2)}, Correct=${totalCorrect}, Wrong=${totalWrong}, NotAttempted=${totalNotAttempted}\n`);
        successCount++;

      } catch (error: any) {
        console.error(`  ❌ Error re-evaluating attempt ${attempt._id}:`, error.message);
        errorCount++;
        console.log('');
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 Final Summary:');
    console.log('='.repeat(50));
    console.log(`✅ Questions updated to 5 marks: ${updateResult.modifiedCount}`);
    console.log(`✅ Successfully re-evaluated: ${successCount} attempts`);
    console.log(`❌ Errors: ${errorCount} attempts`);
    console.log(`📝 Total processed: ${attempts.length} attempts`);
    console.log('='.repeat(50));
    console.log('\n✨ All done! Scores should now be correct:\n');
    console.log('   - 8 correct = 40 marks (8 × 5)');
    console.log('   - 5 correct = 25 marks (5 × 5)');
    console.log('   - 10 correct = 50 marks (10 × 5)');
    console.log('   - 20 correct = 100 marks (20 × 5)\n');

  } catch (error) {
    console.error('❌ Fatal error:', error);
  } finally {
    await app.close();
  }
}

fixMarksAndReEvaluate();

