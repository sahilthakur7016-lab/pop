import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';

async function fixQuizStatus() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));

  console.log('\n🔧 Fixing Quiz Status...\n');

  // Fix C-Programming quiz - publish it
  const cProgrammingQuiz = await quizModel.findOne({ title: 'C-Programming' });
  if (cProgrammingQuiz) {
    console.log(`📝 Found C-Programming Quiz`);
    console.log(`   Current Status: Published=${cProgrammingQuiz.isPublished}, Active=${cProgrammingQuiz.isActive}`);
    
    cProgrammingQuiz.isPublished = true;
    cProgrammingQuiz.isActive = true;
    
    // Also fix time window to be in future
    const now = new Date();
    const startTime = new Date(now);
    startTime.setHours(now.getHours() - 1); // Start 1 hour ago
    const endTime = new Date(now);
    endTime.setDate(now.getDate() + 30); // End 30 days from now
    
    cProgrammingQuiz.startTime = startTime;
    cProgrammingQuiz.endTime = endTime;
    
    await cProgrammingQuiz.save();
    
    console.log(`   ✅ Fixed: Published=true, Active=true`);
    console.log(`   ✅ Fixed: Start Time=${startTime.toISOString()}`);
    console.log(`   ✅ Fixed: End Time=${endTime.toISOString()}\n`);
  } else {
    console.log('❌ C-Programming quiz not found\n');
  }

  // Fix all other published quizzes - make them active
  const publishedQuizzes = await quizModel.find({ 
    isPublished: true,
    isActive: false 
  });
  
  if (publishedQuizzes.length > 0) {
    console.log(`📝 Found ${publishedQuizzes.length} published but inactive quizzes`);
    
    for (const quiz of publishedQuizzes) {
      quiz.isActive = true;
      await quiz.save();
      console.log(`   ✅ Activated: "${quiz.title}"`);
    }
    console.log('');
  }

  // Summary
  const allPublishedActive = await quizModel.countDocuments({ 
    isPublished: true, 
    isActive: true 
  });
  
  console.log(`📊 Summary:`);
  console.log(`   Total Published & Active Quizzes: ${allPublishedActive}`);

  await app.close();
  console.log('\n✅ Done! Quizzes are now active and published.\n');
}

fixQuizStatus().catch(console.error);

