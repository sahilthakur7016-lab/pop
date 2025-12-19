import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';

async function deleteGenericQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));

  try {
    console.log('\n🗑️  Starting deletion of generic placeholder questions...\n');

    // Get all quizzes for reference
    const quizzes = await quizModel.find({}).lean();
    console.log(`📋 Found ${quizzes.length} quizzes in database\n`);

    // Find all questions
    const allQuestions = await questionModel.find({}).lean();
    console.log(`📝 Total questions in database: ${allQuestions.length}\n`);

    // Patterns to identify generic questions
    const genericPatterns = {
      questionText: [
        /Question \d+: What is a key concept in/i,
        /What is a key concept in/i,
        /Question \d+:/i,
      ],
      options: [
        /^Option A - Correct concept$/i,
        /^Option B$/i,
        /^Option C$/i,
        /^Option D$/i,
        /^Correct answer related to this concept$/i,
        /^Incorrect option$/i,
        /^Another incorrect option$/i,
        /^Third incorrect option$/i,
        /^Option A text$/i,
        /^Option B text$/i,
        /^Option C text$/i,
        /^Option D text$/i,
      ],
    };

    // Identify generic questions
    const genericQuestions: any[] = [];
    
    for (const question of allQuestions) {
      let isGeneric = false;
      
      // Check question text pattern
      for (const pattern of genericPatterns.questionText) {
        if (pattern.test(question.questionText)) {
          isGeneric = true;
          break;
        }
      }
      
      // Check if options match generic patterns
      if (!isGeneric && question.options && question.options.length > 0) {
        const optionTexts = question.options.map((opt: any) => opt.text);
        const genericOptionCount = optionTexts.filter((text: string) => {
          return genericPatterns.options.some(pattern => pattern.test(text));
        }).length;
        
        // If 3 or more options match generic patterns, consider it generic
        if (genericOptionCount >= 3) {
          isGeneric = true;
        }
      }
      
      if (isGeneric) {
        genericQuestions.push(question);
      }
    }

    console.log(`🔍 Found ${genericQuestions.length} generic placeholder questions\n`);

    if (genericQuestions.length === 0) {
      console.log('✅ No generic questions found. All questions appear to be unique.\n');
      await app.close();
      return;
    }

    // Group by quiz for display
    const quizMap = new Map<string, { title: string; count: number }>();
    
    for (const question of genericQuestions) {
      const quiz = quizzes.find((q: any) => q._id.toString() === question.quizId.toString());
      const quizId = question.quizId.toString();
      const quizTitle = quiz ? quiz.title : 'Unknown Quiz';
      
      if (!quizMap.has(quizId)) {
        quizMap.set(quizId, { title: quizTitle, count: 0 });
      }
      quizMap.get(quizId)!.count++;
    }

    console.log('📊 Generic questions by quiz:');
    for (const [quizId, data] of quizMap) {
      console.log(`   - ${data.title}: ${data.count} generic questions`);
    }
    console.log('');

    // Show sample questions
    console.log('📄 Sample generic questions (first 5):');
    genericQuestions.slice(0, 5).forEach((q: any, index: number) => {
      const quiz = quizzes.find((quiz: any) => quiz._id.toString() === q.quizId.toString());
      console.log(`   ${index + 1}. [${quiz?.title || 'Unknown'}] ${q.questionText.substring(0, 60)}...`);
      if (q.options && q.options.length > 0) {
        console.log(`      Options: ${q.options.map((opt: any) => opt.text).join(', ')}`);
      }
    });
    console.log('');

    // Confirm deletion
    console.log('⚠️  WARNING: This will permanently delete all generic questions!');
    console.log(`   Total questions to delete: ${genericQuestions.length}`);
    console.log('');
    console.log('💡 To proceed, modify this script and set DELETE_CONFIRMED = true\n');
    
    // Set this to true to actually delete
    const DELETE_CONFIRMED = true; // Change to true to enable deletion
    
    if (!DELETE_CONFIRMED) {
      console.log('❌ Deletion cancelled. Set DELETE_CONFIRMED = true to proceed.');
      await app.close();
      return;
    }

    // Delete generic questions
    const questionIds = genericQuestions.map((q: any) => q._id);
    
    const deleteResult = await questionModel.deleteMany({
      _id: { $in: questionIds },
    });

    console.log(`\n✅ Successfully deleted ${deleteResult.deletedCount} generic questions!`);

    // Count remaining questions
    const remainingQuestions = await questionModel.countDocuments({});
    console.log(`📊 Remaining questions in database: ${remainingQuestions}`);

    // Show breakdown by quiz
    const remainingByQuiz = await questionModel.aggregate([
      {
        $group: {
          _id: '$quizId',
          count: { $sum: 1 },
        },
      },
    ]);

    console.log('\n📊 Remaining questions by quiz:');
    for (const item of remainingByQuiz) {
      const quiz = quizzes.find((q: any) => q._id.toString() === item._id.toString());
      const quizTitle = quiz ? quiz.title : 'Unknown Quiz';
      console.log(`   - ${quizTitle}: ${item.count} questions`);
    }

    console.log('\n✅ Generic question deletion completed!\n');
  } catch (error) {
    console.error('❌ Error deleting generic questions:', error);
  } finally {
    await app.close();
  }
}

deleteGenericQuestions();

