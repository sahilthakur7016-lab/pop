import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';

async function dedupeBsebQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));

  try {
    const bsebQuiz = await quizModel.findOne({ title: /BSEB/i, isActive: true }).lean();

    if (!bsebQuiz) {
      console.log('❌ BSEB quiz not found.');
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: ${bsebQuiz.title} (${bsebQuiz._id})`);

    // Fetch all questions for this quiz
    const allQuestions = await questionModel
      .find({ quizId: bsebQuiz._id, isActive: true })
      .select('_id sectionId questionText createdAt')
      .lean();

    console.log(`📚 Loaded ${allQuestions.length} active questions for BSEB quiz.`);

    // Map: sectionId -> questionText -> kept _id, duplicates []
    const seen = new Map<string, Map<string, string>>();
    const duplicatesToDelete: string[] = [];

    for (const q of allQuestions) {
      const sectionKey = String(q.sectionId || '').toLowerCase();
      const textKey = (q.questionText || '').trim();
      if (!sectionKey || !textKey) continue;

      if (!seen.has(sectionKey)) {
        seen.set(sectionKey, new Map<string, string>());
      }

      const sectionMap = seen.get(sectionKey)!;

      if (sectionMap.has(textKey)) {
        // Duplicate – mark for deletion
        duplicatesToDelete.push(String(q._id));
      } else {
        sectionMap.set(textKey, String(q._id));
      }
    }

    if (duplicatesToDelete.length === 0) {
      console.log('✅ No duplicate questions found for BSEB quiz.');
    } else {
      console.log(`⚠️ Found ${duplicatesToDelete.length} duplicate question(s). Deleting...`);
      const result = await questionModel.deleteMany({ _id: { $in: duplicatesToDelete } });
      console.log(`🗑️  Deleted ${result.deletedCount} duplicate question(s).`);
    }

    const finalCount = await questionModel.countDocuments({ quizId: bsebQuiz._id, isActive: true });
    console.log(`📊 Final active question count for BSEB quiz: ${finalCount}`);
  } catch (error: any) {
    console.error('❌ Error while de-duplicating BSEB questions:', error.message || error);
    if (error.stack) {
      console.error(error.stack);
    }
  } finally {
    await app.close();
    console.log('\n✅ Database connection closed');
  }
}

dedupeBsebQuestions();


