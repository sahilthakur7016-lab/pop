import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Types } from 'mongoose';

async function seedCProgrammingQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));

  try {
    // Find C-Programming quiz
    const quiz = await quizModel.findOne({ 
      title: { $regex: /C-Programming/i },
      isActive: { $ne: false }
    });

    if (!quiz) {
      console.log('❌ C-Programming quiz not found!');
      console.log('   Please create a quiz with title containing "C-Programming" first.');
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: ${quiz.title} (ID: ${quiz._id})`);

    // Check existing questions
    const existingCount = await questionModel.countDocuments({
      quizId: quiz._id,
      isActive: true,
    });

    if (existingCount >= 10) {
      console.log(`ℹ️  Quiz already has ${existingCount} questions. Skipping...`);
      await app.close();
      return;
    }

    // C Programming Questions
    const cProgrammingQuestions = [
      {
        questionText: 'What is the output of the following code?\n\n```c\n#include <stdio.h>\nint main() {\n    int x = 5;\n    printf("%d", x++);\n    return 0;\n}\n```',
        options: [
          { id: 1, text: '5' },
          { id: 2, text: '6' },
          { id: 3, text: '4' },
          { id: 4, text: 'Compilation Error' },
        ],
        correctOptionId: 1,
        marks: 3,
        negativeMarks: -1,
        difficulty: 'easy',
      },
      {
        questionText: 'Which of the following is the correct way to declare a pointer in C?',
        options: [
          { id: 1, text: 'int *ptr;' },
          { id: 2, text: 'int ptr*;' },
          { id: 3, text: '*int ptr;' },
          { id: 4, text: 'int pointer ptr;' },
        ],
        correctOptionId: 1,
        marks: 3,
        negativeMarks: -1,
        difficulty: 'easy',
      },
      {
        questionText: 'What is the size of an integer in C on a 32-bit system?',
        options: [
          { id: 1, text: '2 bytes' },
          { id: 2, text: '4 bytes' },
          { id: 3, text: '8 bytes' },
          { id: 4, text: 'Depends on compiler' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
        difficulty: 'medium',
      },
      {
        questionText: 'What will be the output?\n\n```c\n#include <stdio.h>\nint main() {\n    int arr[] = {1, 2, 3, 4, 5};\n    printf("%d", *(arr + 2));\n    return 0;\n}\n```',
        options: [
          { id: 1, text: '1' },
          { id: 2, text: '2' },
          { id: 3, text: '3' },
          { id: 4, text: '4' },
        ],
        correctOptionId: 3,
        marks: 3,
        negativeMarks: -1,
        difficulty: 'medium',
      },
      {
        questionText: 'Which function is used to allocate memory dynamically in C?',
        options: [
          { id: 1, text: 'malloc()' },
          { id: 2, text: 'calloc()' },
          { id: 3, text: 'realloc()' },
          { id: 4, text: 'All of the above' },
        ],
        correctOptionId: 4,
        marks: 3,
        negativeMarks: -1,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the output?\n\n```c\n#include <stdio.h>\nint main() {\n    char str[] = "Hello";\n    printf("%d", strlen(str));\n    return 0;\n}\n```',
        options: [
          { id: 1, text: '4' },
          { id: 2, text: '5' },
          { id: 3, text: '6' },
          { id: 4, text: 'Compilation Error' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
        difficulty: 'easy',
      },
      {
        questionText: 'What is a structure in C?',
        options: [
          { id: 1, text: 'A collection of variables of different data types' },
          { id: 2, text: 'A function that returns multiple values' },
          { id: 3, text: 'A type of loop' },
          { id: 4, text: 'A preprocessor directive' },
        ],
        correctOptionId: 1,
        marks: 3,
        negativeMarks: -1,
        difficulty: 'easy',
      },
      {
        questionText: 'What will be the output?\n\n```c\n#include <stdio.h>\nint main() {\n    int a = 10, b = 20;\n    int *p1 = &a, *p2 = &b;\n    *p1 = *p2;\n    printf("%d %d", a, b);\n    return 0;\n}\n```',
        options: [
          { id: 1, text: '10 20' },
          { id: 2, text: '20 20' },
          { id: 3, text: '10 10' },
          { id: 4, text: '20 10' },
        ],
        correctOptionId: 2,
        marks: 4,
        negativeMarks: -1,
        difficulty: 'hard',
      },
      {
        questionText: 'Which of the following is NOT a valid way to pass an array to a function in C?',
        options: [
          { id: 1, text: 'By value' },
          { id: 2, text: 'By reference (pointer)' },
          { id: 3, text: 'As a pointer to the first element' },
          { id: 4, text: 'All are valid' },
        ],
        correctOptionId: 1,
        marks: 4,
        negativeMarks: -1,
        difficulty: 'hard',
      },
      {
        questionText: 'What is the purpose of the `static` keyword in C?',
        options: [
          { id: 1, text: 'To make a variable constant' },
          { id: 2, text: 'To restrict the scope and preserve value between function calls' },
          { id: 3, text: 'To allocate memory on heap' },
          { id: 4, text: 'To make a function inline' },
        ],
        correctOptionId: 2,
        marks: 4,
        negativeMarks: -1,
        difficulty: 'hard',
      },
    ];

    // Get quiz sections (default to first section if none)
    const sectionId = quiz.sections && quiz.sections.length > 0 
      ? quiz.sections[0].toLowerCase() 
      : 'default';

    console.log(`\n📝 Adding ${cProgrammingQuestions.length} questions to section: ${sectionId}`);

    let createdCount = 0;
    let skippedCount = 0;

    for (let i = 0; i < cProgrammingQuestions.length; i++) {
      const questionData = cProgrammingQuestions[i];
      
      // Check if question already exists (by text)
      const existing = await questionModel.findOne({
        quizId: quiz._id,
        questionText: questionData.questionText,
        isActive: true,
      });

      if (existing) {
        console.log(`   ⏭️  Skipped question ${i + 1} (already exists)`);
        skippedCount++;
        continue;
      }

      await questionModel.create({
        quizId: quiz._id,
        sectionId: sectionId,
        questionText: questionData.questionText,
        options: questionData.options,
        correctOptionId: questionData.correctOptionId,
        marks: questionData.marks,
        negativeMarks: questionData.negativeMarks,
        difficulty: questionData.difficulty,
        type: 'mcq',
        isActive: true,
      });

      console.log(`   ✅ Created question ${i + 1}: ${questionData.questionText.substring(0, 50)}...`);
      createdCount++;
    }

    // Final count
    const totalQuestions = await questionModel.countDocuments({
      quizId: quiz._id,
      isActive: true,
    });

    console.log('\n📊 Summary:');
    console.log(`   Created: ${createdCount} new questions`);
    console.log(`   Skipped: ${skippedCount} questions (already exist)`);
    console.log(`   Total questions in quiz: ${totalQuestions}`);

    console.log('\n✅ C Programming questions seeding completed!');
  } catch (error) {
    console.error('❌ Error seeding questions:', error);
  } finally {
    await app.close();
  }
}

seedCProgrammingQuestions();

