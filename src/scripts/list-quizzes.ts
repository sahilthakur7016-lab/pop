import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';

async function listQuizzes() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));

  try {
    const quizzes = await quizModel.find({ isActive: true }).select('title _id').lean();
    
    console.log('\n📋 Available Quizzes:');
    console.log('='.repeat(50));
    quizzes.forEach((q, index) => {
      console.log(`${index + 1}. ${q.title} (ID: ${q._id})`);
    });
    console.log('='.repeat(50));
    console.log(`\nTotal: ${quizzes.length} quiz(es)\n`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await app.close();
  }
}

listQuizzes();


