import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';

async function seedAngularQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));

  try {
    // Find Angular quiz (case-insensitive, flexible search)
    let quiz = await quizModel.findOne({ 
      title: { $regex: /^angular$/i },
      isActive: { $ne: false }
    });

    // If not found with exact match, try flexible search
    if (!quiz) {
      quiz = await quizModel.findOne({ 
        title: { $regex: /angular/i },
        isActive: { $ne: false }
      });
    }

    if (!quiz) {
      console.log('❌ Angular quiz not found!');
      console.log('\n📋 Available quizzes in database:');
      const allQuizzes = await quizModel.find({ isActive: { $ne: false } }).select('title _id').limit(10);
      if (allQuizzes.length === 0) {
        console.log('   No active quizzes found in database.');
      } else {
        allQuizzes.forEach((q: any) => {
          console.log(`   - "${q.title}" (ID: ${q._id})`);
        });
      }
      console.log('\n💡 Please create a quiz with title containing "Angular" first.');
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: ${quiz.title} (ID: ${quiz._id})`);

    // Get first section from quiz or use default
    let sectionId = 'angular';
    if (quiz.sections && quiz.sections.length > 0) {
      sectionId = quiz.sections[0];
    } else {
      // Add section to quiz if not exists
      quiz.sections = quiz.sections || [];
      quiz.sections.push(sectionId);
      await quiz.save();
      console.log(`✅ Added "${sectionId}" section to quiz`);
    }

    // Check existing questions
    const existingCount = await questionModel.countDocuments({
      quizId: quiz._id,
      sectionId: sectionId,
      isActive: true,
    });

    console.log(`ℹ️  Existing questions in "${sectionId}" section: ${existingCount}`);

    // 20 Medium Level Angular Questions
    const angularQuestions = [
      {
        questionText: 'What is Angular and what is it used for?',
        options: [
          { id: 1, text: 'A database management system' },
          { id: 2, text: 'A TypeScript-based web application framework for building dynamic single-page applications' },
          { id: 3, text: 'A CSS framework' },
          { id: 4, text: 'A JavaScript library for DOM manipulation' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is a Component in Angular?',
        options: [
          { id: 1, text: 'A CSS class' },
          { id: 2, text: 'A building block of Angular application that controls a view with its associated logic and data' },
          { id: 3, text: 'A database table' },
          { id: 4, text: 'A routing configuration' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is a Module in Angular?',
        options: [
          { id: 1, text: 'A JavaScript file' },
          { id: 2, text: 'A mechanism to group components, directives, pipes, and services that are related' },
          { id: 3, text: 'A CSS file' },
          { id: 4, text: 'A database schema' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is Dependency Injection in Angular?',
        options: [
          { id: 1, text: 'A design pattern where dependencies are provided to a class rather than created within it' },
          { id: 2, text: 'A way to import CSS files' },
          { id: 3, text: 'A database query method' },
          { id: 4, text: 'A routing mechanism' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the purpose of Angular Services?',
        options: [
          { id: 1, text: 'To style components' },
          { id: 2, text: 'To share data and business logic across multiple components' },
          { id: 3, text: 'To handle routing' },
          { id: 4, text: 'To manage database connections' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is Angular Routing?',
        options: [
          { id: 1, text: 'A way to navigate between different views/components in an Angular application' },
          { id: 2, text: 'A CSS framework' },
          { id: 3, text: 'A database query language' },
          { id: 4, text: 'A state management solution' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the difference between ngOnInit and constructor in Angular?',
        options: [
          { id: 1, text: 'No difference' },
          { id: 2, text: 'Constructor is for dependency injection, ngOnInit is for initialization logic after component is created' },
          { id: 3, text: 'ngOnInit is deprecated' },
          { id: 4, text: 'Constructor is for Angular, ngOnInit is for JavaScript' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What are Angular Directives?',
        options: [
          { id: 1, text: 'CSS classes' },
          { id: 2, text: 'Markers on DOM elements that tell Angular to attach specific behavior to that element' },
          { id: 3, text: 'Database queries' },
          { id: 4, text: 'API endpoints' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the purpose of Angular Forms?',
        options: [
          { id: 1, text: 'To style web pages' },
          { id: 2, text: 'To handle user input, validation, and form submission' },
          { id: 3, text: 'To manage routing' },
          { id: 4, text: 'To fetch data from APIs' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the difference between Template-driven and Reactive Forms in Angular?',
        options: [
          { id: 1, text: 'No difference' },
          { id: 2, text: 'Template-driven uses directives in template, Reactive uses FormBuilder in component class' },
          { id: 3, text: 'Template-driven is deprecated' },
          { id: 4, text: 'Reactive forms are for styling only' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is Angular HttpClient used for?',
        options: [
          { id: 1, text: 'To style components' },
          { id: 2, text: 'To make HTTP requests to external APIs and servers' },
          { id: 3, text: 'To handle routing' },
          { id: 4, text: 'To manage state' },
        ],
        correctOptionId: 2,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is Angular Pipe?',
        options: [
          { id: 1, text: 'A way to transform data in templates before displaying it' },
          { id: 2, text: 'A CSS class' },
          { id: 3, text: 'A database query' },
          { id: 4, text: 'A routing mechanism' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is Angular Interceptor?',
        options: [
          { id: 1, text: 'A way to intercept and modify HTTP requests and responses globally' },
          { id: 2, text: 'A CSS framework' },
          { id: 3, text: 'A database table' },
          { id: 4, text: 'A component type' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the purpose of Angular Guards?',
        options: [
          { id: 1, text: 'To protect routes and control access based on conditions like authentication' },
          { id: 2, text: 'To style components' },
          { id: 3, text: 'To fetch data' },
          { id: 4, text: 'To manage state' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is Angular Change Detection?',
        options: [
          { id: 1, text: 'A mechanism to detect and update changes in component data and update the view accordingly' },
          { id: 2, text: 'A CSS feature' },
          { id: 3, text: 'A database trigger' },
          { id: 4, text: 'A routing feature' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the purpose of @Input and @Output decorators in Angular?',
        options: [
          { id: 1, text: '@Input receives data from parent, @Output sends data to parent component' },
          { id: 2, text: 'Both are for styling' },
          { id: 3, text: 'Both are for routing' },
          { id: 4, text: 'No difference between them' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is Angular Lazy Loading?',
        options: [
          { id: 1, text: 'A technique to load modules on-demand to improve initial load time' },
          { id: 2, text: 'A CSS loading technique' },
          { id: 3, text: 'A database optimization' },
          { id: 4, text: 'A routing feature only' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the purpose of Angular Observables?',
        options: [
          { id: 1, text: 'To handle asynchronous data streams and events using RxJS' },
          { id: 2, text: 'To style components' },
          { id: 3, text: 'To manage routing' },
          { id: 4, text: 'To handle database queries' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is Angular ViewChild?',
        options: [
          { id: 1, text: 'A decorator to get reference to a child component, directive, or DOM element' },
          { id: 2, text: 'A CSS selector' },
          { id: 3, text: 'A database query' },
          { id: 4, text: 'A routing configuration' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the purpose of Angular Resolvers?',
        options: [
          { id: 1, text: 'To pre-fetch data before navigating to a route' },
          { id: 2, text: 'To style components' },
          { id: 3, text: 'To manage state' },
          { id: 4, text: 'To handle form validation' },
        ],
        correctOptionId: 1,
        marks: 1,
        negativeMarks: 0.25,
        difficulty: 'medium',
      },
    ];

    let createdCount = 0;
    let skippedCount = 0;

    console.log(`\n📝 Adding ${angularQuestions.length} questions to "${sectionId}" section...\n`);

    for (let i = 0; i < angularQuestions.length; i++) {
      const questionData = angularQuestions[i];
      
      // Check if question already exists (by text)
      const existing = await questionModel.findOne({
        quizId: quiz._id,
        sectionId: sectionId,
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
      sectionId: sectionId,
      isActive: true,
    });

    console.log('\n📊 Summary:');
    console.log(`   Created: ${createdCount} new questions`);
    console.log(`   Skipped: ${skippedCount} questions (already exist)`);
    console.log(`   Total questions in "${sectionId}" section: ${totalQuestions}`);
    console.log(`\n✅ Angular questions seeding completed!`);

  } catch (error) {
    console.error('❌ Error seeding questions:', error);
  } finally {
    await app.close();
  }
}

seedAngularQuestions();

