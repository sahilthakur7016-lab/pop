import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Attempt, AttemptDocument, AttemptStatus } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerDocument } from '../database/schemas/attempt-answer.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { User, UserDocument } from '../database/schemas/user.schema';
import { Types } from 'mongoose';

async function fixSpecificAttempt() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const attemptModel = app.get<Model<AttemptDocument>>(getModelToken(Attempt.name));
  const attemptAnswerModel = app.get<Model<AttemptAnswerDocument>>(getModelToken(AttemptAnswer.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

  try {
    console.log('\n🔍 Finding attempt for Raunak Kumar (gullu@gmail.com) in BSEB quiz...\n');

    // Find user by email
    const user = await userModel.findOne({ email: 'gullu@gmail.com' });
    if (!user) {
      console.log('❌ User not found with email: gullu@gmail.com');
      await app.close();
      return;
    }

    console.log(`✅ Found user: ${user.name} (${user._id})`);

    // Find BSEB quiz
    const bsebQuiz = await quizModel.findOne({ title: /BSEB/i, isActive: true });
    if (!bsebQuiz) {
      console.log('❌ BSEB quiz not found');
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: ${bsebQuiz.title} (${bsebQuiz._id})`);

    // Find all attempts for this student in BSEB quiz
    const attempts = await attemptModel.find({
      studentId: user._id,
      quizId: bsebQuiz._id,
      status: { $in: [AttemptStatus.SUBMITTED, AttemptStatus.AUTO_SUBMITTED] },
    }).sort({ submitTime: -1 });

    console.log(`\n📊 Found ${attempts.length} submitted attempt(s) for this student\n`);

    if (attempts.length === 0) {
      console.log('❌ No submitted attempts found');
      await app.close();
      return;
    }

    // Process each attempt
    for (let i = 0; i < attempts.length; i++) {
      const attempt = attempts[i];
      console.log(`\n[${i + 1}/${attempts.length}] Processing attempt ${attempt._id}...`);
      console.log(`   Started: ${attempt.startTime}`);
      console.log(`   Submitted: ${attempt.submitTime || 'N/A'}`);
      console.log(`   Current Score: ${attempt.score}`);
      console.log(`   Current Stats: Correct=${attempt.totalCorrect}, Wrong=${attempt.totalWrong}, NotAttempted=${attempt.totalNotAttempted}`);

      // Get attempt answers
      const attemptAnswers = await attemptAnswerModel.find({
        attemptId: new Types.ObjectId(attempt._id),
      });

      console.log(`   Attempt Answers found: ${attemptAnswers.length}`);

      if (attemptAnswers.length === 0) {
        console.log(`   ⚠️  No attempt answers found for this attempt!`);
        console.log(`   This attempt was submitted but has no saved answers.`);
        continue;
      }

      // Get question IDs from attempt answers
      const questionIds = attemptAnswers.map(aa => aa.questionId);

      // Get questions
      const questions = await questionModel.find({
        _id: { $in: questionIds },
        isActive: true,
      });

      console.log(`   Questions found: ${questions.length}`);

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
          console.log(`   ⚠️  Question not found for answer: ${attemptAnswer.questionId}`);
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
        const questionMarks = 5; // Fixed 5 marks per question
        let marksObtained = 0;

        if (isCorrect) {
          marksObtained = questionMarks;
          totalScore += questionMarks;
          totalCorrect++;
        } else {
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

      console.log(`   ✅ Updated: Score=${totalScore.toFixed(2)}, Correct=${totalCorrect}, Wrong=${totalWrong}, NotAttempted=${totalNotAttempted}`);
    }

    console.log('\n✨ Done! Please refresh the admin page to see updated scores.\n');

  } catch (error) {
    console.error('❌ Fatal error:', error);
  } finally {
    await app.close();
  }
}

fixSpecificAttempt();

