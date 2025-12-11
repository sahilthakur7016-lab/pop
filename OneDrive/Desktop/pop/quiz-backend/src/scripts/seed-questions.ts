import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Types } from 'mongoose';

async function seedQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));

  try {
    // Get all published quizzes
    const quizzes = await quizModel.find({ isPublished: true, isActive: true });

    if (quizzes.length === 0) {
      console.log('⚠️  No published quizzes found. Please create and publish quizzes first.');
      await app.close();
      return;
    }

    // Sample questions for different sections
    const quantQuestions = [
      {
        questionText: 'What is the value of 15 × 8?',
        options: [
          { id: 1, text: '100' },
          { id: 2, text: '120' },
          { id: 3, text: '140' },
          { id: 4, text: '160' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'If a train travels 240 km in 3 hours, what is its speed?',
        options: [
          { id: 1, text: '60 km/h' },
          { id: 2, text: '70 km/h' },
          { id: 3, text: '80 km/h' },
          { id: 4, text: '90 km/h' },
        ],
        correctOptionId: 3,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'What is 25% of 200?',
        options: [
          { id: 1, text: '40' },
          { id: 2, text: '50' },
          { id: 3, text: '60' },
          { id: 4, text: '70' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'If x + 5 = 12, what is the value of x?',
        options: [
          { id: 1, text: '5' },
          { id: 2, text: '6' },
          { id: 3, text: '7' },
          { id: 4, text: '8' },
        ],
        correctOptionId: 3,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'What is the square root of 144?',
        options: [
          { id: 1, text: '10' },
          { id: 2, text: '11' },
          { id: 3, text: '12' },
          { id: 4, text: '13' },
        ],
        correctOptionId: 3,
        marks: 3,
        negativeMarks: -1,
      },
    ];

    const verbalQuestions = [
      {
        questionText: 'Choose the synonym of "Benevolent":',
        options: [
          { id: 1, text: 'Cruel' },
          { id: 2, text: 'Kind' },
          { id: 3, text: 'Strict' },
          { id: 4, text: 'Harsh' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'What is the antonym of "Abundant"?',
        options: [
          { id: 1, text: 'Plentiful' },
          { id: 2, text: 'Scarce' },
          { id: 3, text: 'Many' },
          { id: 4, text: 'Full' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'Fill in the blank: "She was _____ to the new environment."',
        options: [
          { id: 1, text: 'adopted' },
          { id: 2, text: 'adapted' },
          { id: 3, text: 'adept' },
          { id: 4, text: 'adopt' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'Choose the correct spelling:',
        options: [
          { id: 1, text: 'Accomodate' },
          { id: 2, text: 'Acommodate' },
          { id: 3, text: 'Accommodate' },
          { id: 4, text: 'Acomodate' },
        ],
        correctOptionId: 3,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'What does "Ephemeral" mean?',
        options: [
          { id: 1, text: 'Lasting forever' },
          { id: 2, text: 'Lasting for a short time' },
          { id: 3, text: 'Very large' },
          { id: 4, text: 'Very small' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
    ];

    const lrQuestions = [
      {
        questionText: 'If all roses are flowers and some flowers are red, which statement is true?',
        options: [
          { id: 1, text: 'All roses are red' },
          { id: 2, text: 'Some roses are red' },
          { id: 3, text: 'No roses are red' },
          { id: 4, text: 'Cannot be determined' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'In a code, CAT is written as 3120. How is DOG written?',
        options: [
          { id: 1, text: '4157' },
          { id: 2, text: '4156' },
          { id: 3, text: '4158' },
          { id: 4, text: '4159' },
        ],
        correctOptionId: 1,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'If Monday is the first day, what day is the 15th day?',
        options: [
          { id: 1, text: 'Monday' },
          { id: 2, text: 'Tuesday' },
          { id: 3, text: 'Wednesday' },
          { id: 4, text: 'Thursday' },
        ],
        correctOptionId: 1,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'A is taller than B, B is taller than C. Who is the tallest?',
        options: [
          { id: 1, text: 'A' },
          { id: 2, text: 'B' },
          { id: 3, text: 'C' },
          { id: 4, text: 'Cannot be determined' },
        ],
        correctOptionId: 1,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'Complete the series: 2, 6, 12, 20, ?',
        options: [
          { id: 1, text: '28' },
          { id: 2, text: '30' },
          { id: 3, text: '32' },
          { id: 4, text: '34' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
    ];

    const diQuestions = [
      {
        questionText: 'If the profit in 2020 was ₹50,000 and it increased by 20% in 2021, what was the profit in 2021?',
        options: [
          { id: 1, text: '₹55,000' },
          { id: 2, text: '₹60,000' },
          { id: 3, text: '₹65,000' },
          { id: 4, text: '₹70,000' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'In a pie chart, if 25% represents 90 degrees, what percentage does 180 degrees represent?',
        options: [
          { id: 1, text: '40%' },
          { id: 2, text: '50%' },
          { id: 3, text: '60%' },
          { id: 4, text: '70%' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'If sales in Q1 were 100 units and Q2 sales were 120% of Q1, how many units were sold in Q2?',
        options: [
          { id: 1, text: '110' },
          { id: 2, text: '120' },
          { id: 3, text: '130' },
          { id: 4, text: '140' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'What is the average of 10, 20, 30, 40, and 50?',
        options: [
          { id: 1, text: '25' },
          { id: 2, text: '30' },
          { id: 3, text: '35' },
          { id: 4, text: '40' },
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
      },
      {
        questionText: 'If a bar graph shows 5cm for 100 units, how many units does 7.5cm represent?',
        options: [
          { id: 1, text: '120' },
          { id: 2, text: '140' },
          { id: 3, text: '150' },
          { id: 4, text: '160' },
        ],
        correctOptionId: 3,
        marks: 3,
        negativeMarks: -1,
      },
    ];

    const sectionQuestionsMap = {
      quant: quantQuestions,
      verbal: verbalQuestions,
      lr: lrQuestions,
      di: diQuestions,
    };

    let totalCreated = 0;
    let totalUpdated = 0;

    for (const quiz of quizzes) {
      console.log(`\n📝 Processing quiz: ${quiz.title}`);
      
      for (const sectionId of quiz.sections) {
        const questions = sectionQuestionsMap[sectionId] || [];
        
        if (questions.length === 0) {
          console.log(`   ⚠️  No questions available for section: ${sectionId}`);
          continue;
        }

        // Check existing questions count
        const existingCount = await questionModel.countDocuments({
          quizId: quiz._id,
          sectionId: sectionId.toLowerCase(),
        });

        if (existingCount >= questions.length) {
          console.log(`   ℹ️  Section "${sectionId}" already has ${existingCount} questions`);
          continue;
        }

        // Add questions for this section
        for (let i = existingCount; i < questions.length; i++) {
          const questionData = questions[i];
          await questionModel.create({
            quizId: quiz._id,
            sectionId: sectionId.toLowerCase(),
            questionText: questionData.questionText,
            options: questionData.options,
            correctOptionId: questionData.correctOptionId,
            marks: questionData.marks,
            negativeMarks: questionData.negativeMarks,
            isActive: true,
          });
          totalCreated++;
        }
        console.log(`   ✅ Added ${questions.length - existingCount} questions to section "${sectionId}"`);
      }

      // Count total questions for this quiz
      const quizQuestionCount = await questionModel.countDocuments({
        quizId: quiz._id,
        isActive: true,
      });
      console.log(`   📊 Total questions in quiz: ${quizQuestionCount}`);
    }

    console.log('\n📊 Summary:');
    console.log(`   Created: ${totalCreated} new questions`);
    console.log(`   Updated: ${totalUpdated} questions`);
    
    // Count total questions across all quizzes
    const totalQuestions = await questionModel.countDocuments({ isActive: true });
    console.log(`   Total active questions in database: ${totalQuestions}`);

    console.log('\n✅ Question seeding completed!');
  } catch (error) {
    console.error('❌ Error seeding questions:', error);
  } finally {
    await app.close();
  }
}

seedQuestions();

