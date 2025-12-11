import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Attempt, AttemptDocument } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerDocument } from '../database/schemas/attempt-answer.schema';
import { Types } from 'mongoose';

async function deleteBrokenAttempt() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const attemptModel = app.get<Model<AttemptDocument>>(getModelToken(Attempt.name));
  const attemptAnswerModel = app.get<Model<AttemptAnswerDocument>>(getModelToken(AttemptAnswer.name));

  try {
    console.log('\n🗑️  Deleting broken attempt...\n');

    const attemptId = '692d83fe448e1b352a9e54c4';
    const attempt = await attemptModel.findById(attemptId);
    
    if (!attempt) {
      console.log('❌ Attempt not found');
      await app.close();
      return;
    }

    console.log(`✅ Found attempt: ${attempt._id}`);
    console.log(`   Student: ${attempt.studentId}`);
    console.log(`   Quiz: ${attempt.quizId}`);
    console.log(`   Status: ${attempt.status}`);

    // Delete all attempt answers first
    const deletedAnswers = await attemptAnswerModel.deleteMany({
      attemptId: new Types.ObjectId(attemptId),
    });

    console.log(`\n🗑️  Deleted ${deletedAnswers.deletedCount} attempt answers`);

    // Delete the attempt
    await attemptModel.findByIdAndDelete(attemptId);

    console.log(`✅ Deleted attempt ${attemptId}`);
    console.log(`\n✨ Done! Student can now retake the quiz with new questions.\n`);

  } catch (error) {
    console.error('❌ Fatal error:', error);
  } finally {
    await app.close();
  }
}

deleteBrokenAttempt();

