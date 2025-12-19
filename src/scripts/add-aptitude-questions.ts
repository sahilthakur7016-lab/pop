import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import { Types } from 'mongoose';
import { Difficulty } from '../database/schemas/question.schema';

interface QuestionData {
  questionText: string;
  options: Array<{ id: number; text: string }>;
  correctOptionId: number;
  marks?: number;
  negativeMarks?: number;
  difficulty?: Difficulty;
}

// Number System Questions
const numberSystemQuestions: QuestionData[] = [
  {
    questionText: "What is the smallest prime number?",
    options: [
      { id: 1, text: "0" },
      { id: 2, text: "1" },
      { id: 3, text: "2" },
      { id: 4, text: "3" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the largest 3-digit number?",
    options: [
      { id: 1, text: "999" },
      { id: 2, text: "998" },
      { id: 3, text: "990" },
      { id: 4, text: "1000" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the HCF of 12 and 18?",
    options: [
      { id: 1, text: "3" },
      { id: 2, text: "6" },
      { id: 3, text: "9" },
      { id: 4, text: "12" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the LCM of 4 and 6?",
    options: [
      { id: 1, text: "10" },
      { id: 2, text: "12" },
      { id: 3, text: "24" },
      { id: 4, text: "18" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "Which of the following is a perfect square?",
    options: [
      { id: 1, text: "15" },
      { id: 2, text: "25" },
      { id: 3, text: "35" },
      { id: 4, text: "45" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the square root of 144?",
    options: [
      { id: 1, text: "10" },
      { id: 2, text: "11" },
      { id: 3, text: "12" },
      { id: 4, text: "13" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is 25% of 200?",
    options: [
      { id: 1, text: "40" },
      { id: 2, text: "50" },
      { id: 3, text: "60" },
      { id: 4, text: "75" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Which number is divisible by 3?",
    options: [
      { id: 1, text: "125" },
      { id: 2, text: "126" },
      { id: 3, text: "127" },
      { id: 4, text: "128" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the sum of first 5 natural numbers?",
    options: [
      { id: 1, text: "10" },
      { id: 2, text: "15" },
      { id: 3, text: "20" },
      { id: 4, text: "25" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the product of 7 and 8?",
    options: [
      { id: 1, text: "54" },
      { id: 2, text: "56" },
      { id: 3, text: "58" },
      { id: 4, text: "60" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the greatest common divisor of 24 and 36?",
    options: [
      { id: 1, text: "6" },
      { id: 2, text: "12" },
      { id: 3, text: "18" },
      { id: 4, text: "24" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the smallest 4-digit number?",
    options: [
      { id: 1, text: "100" },
      { id: 2, text: "1000" },
      { id: 3, text: "1001" },
      { id: 4, text: "999" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is 3/4 expressed as a decimal?",
    options: [
      { id: 1, text: "0.25" },
      { id: 2, text: "0.5" },
      { id: 3, text: "0.75" },
      { id: 4, text: "1.0" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Which of the following is an even number?",
    options: [
      { id: 1, text: "13" },
      { id: 2, text: "15" },
      { id: 3, text: "17" },
      { id: 4, text: "18" }
    ],
    correctOptionId: 4,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the value of 5²?",
    options: [
      { id: 1, text: "10" },
      { id: 2, text: "15" },
      { id: 3, text: "25" },
      { id: 4, text: "30" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the remainder when 17 is divided by 5?",
    options: [
      { id: 1, text: "1" },
      { id: 2, text: "2" },
      { id: 3, text: "3" },
      { id: 4, text: "4" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is 1/2 + 1/4?",
    options: [
      { id: 1, text: "1/4" },
      { id: 2, text: "1/2" },
      { id: 3, text: "3/4" },
      { id: 4, text: "1" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the average of 10, 20, and 30?",
    options: [
      { id: 1, text: "15" },
      { id: 2, text: "20" },
      { id: 3, text: "25" },
      { id: 4, text: "30" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is 100 - 37?",
    options: [
      { id: 1, text: "53" },
      { id: 2, text: "63" },
      { id: 3, text: "73" },
      { id: 4, text: "83" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the next number in the sequence: 2, 4, 8, 16, ?",
    options: [
      { id: 1, text: "24" },
      { id: 2, text: "32" },
      { id: 3, text: "40" },
      { id: 4, text: "48" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  }
];

// Time and Work Questions
const timeAndWorkQuestions: QuestionData[] = [
  {
    questionText: "If 15 workers can build a wall in 48 hours, how many workers will be required to build the same wall in 30 hours?",
    options: [
      { id: 1, text: "20 workers" },
      { id: 2, text: "24 workers" },
      { id: 3, text: "30 workers" },
      { id: 4, text: "18 workers" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A can do a work in 10 days and B can do the same work in 15 days. In how many days will they complete the work together?",
    options: [
      { id: 1, text: "5 days" },
      { id: 2, text: "6 days" },
      { id: 3, text: "8 days" },
      { id: 4, text: "10 days" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If 8 men can dig a trench in 6 days, how many men are needed to dig the same trench in 4 days?",
    options: [
      { id: 1, text: "10 men" },
      { id: 2, text: "12 men" },
      { id: 3, text: "14 men" },
      { id: 4, text: "16 men" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A pipe can fill a tank in 6 hours. Another pipe can empty it in 12 hours. If both pipes are opened together, how long will it take to fill the tank?",
    options: [
      { id: 1, text: "8 hours" },
      { id: 2, text: "10 hours" },
      { id: 3, text: "12 hours" },
      { id: 4, text: "18 hours" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "A can finish a work in 12 days, B in 18 days. They work together for 4 days. What fraction of work is left?",
    options: [
      { id: 1, text: "1/3" },
      { id: 2, text: "2/3" },
      { id: 3, text: "4/9" },
      { id: 4, text: "5/9" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "12 workers can complete a job in 8 days. How many additional workers are needed to complete the job in 6 days?",
    options: [
      { id: 1, text: "2 workers" },
      { id: 2, text: "4 workers" },
      { id: 3, text: "6 workers" },
      { id: 4, text: "8 workers" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A machine produces 100 units in 5 hours. How many units will it produce in 20 hours?",
    options: [
      { id: 1, text: "300 units" },
      { id: 2, text: "400 units" },
      { id: 3, text: "500 units" },
      { id: 4, text: "600 units" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A can do 1/3 of a work in 5 days and B can do 1/4 of the same work in 6 days. How long will they take to complete the work together?",
    options: [
      { id: 1, text: "8 days" },
      { id: 2, text: "10 days" },
      { id: 3, text: "12 days" },
      { id: 4, text: "15 days" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "If 6 men or 8 women can do a piece of work in 12 days, how long will 3 men and 4 women take to do the same work?",
    options: [
      { id: 1, text: "8 days" },
      { id: 2, text: "10 days" },
      { id: 3, text: "12 days" },
      { id: 4, text: "14 days" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "A tap can fill a tank in 10 hours. Due to a leak, it takes 15 hours to fill. How long will the leak take to empty the full tank?",
    options: [
      { id: 1, text: "20 hours" },
      { id: 2, text: "25 hours" },
      { id: 3, text: "30 hours" },
      { id: 4, text: "35 hours" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "20 men can complete a work in 15 days. After 5 days, 5 men left. How many more days will it take to complete the work?",
    options: [
      { id: 1, text: "10 days" },
      { id: 2, text: "12 days" },
      { id: 3, text: "15 days" },
      { id: 4, text: "20 days" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "A can do a work in 20 days. He worked for 5 days and then B finished the remaining work in 10 days. In how many days can B alone do the work?",
    options: [
      { id: 1, text: "12 days" },
      { id: 2, text: "13.33 days" },
      { id: 3, text: "15 days" },
      { id: 4, text: "16 days" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "If 10 pumps can empty a tank in 4 hours, how long will 8 pumps take to empty the same tank?",
    options: [
      { id: 1, text: "4 hours" },
      { id: 2, text: "5 hours" },
      { id: 3, text: "6 hours" },
      { id: 4, text: "8 hours" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A and B together can do a work in 6 days. A alone can do it in 10 days. How long will B take to do it alone?",
    options: [
      { id: 1, text: "12 days" },
      { id: 2, text: "15 days" },
      { id: 3, text: "18 days" },
      { id: 4, text: "20 days" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A worker can build a wall in 8 hours. Another worker can build the same wall in 12 hours. Working together, what fraction of the wall will they build in 2 hours?",
    options: [
      { id: 1, text: "1/4" },
      { id: 2, text: "5/24" },
      { id: 3, text: "1/3" },
      { id: 4, text: "7/24" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "A factory produces 240 units in 6 days working 8 hours a day. How many units will it produce in 9 days working 10 hours a day?",
    options: [
      { id: 1, text: "400 units" },
      { id: 2, text: "450 units" },
      { id: 3, text: "500 units" },
      { id: 4, text: "550 units" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "Three pipes A, B, and C can fill a tank in 12, 15, and 20 hours respectively. If all three are opened together, how long will it take to fill the tank?",
    options: [
      { id: 1, text: "4 hours" },
      { id: 2, text: "5 hours" },
      { id: 3, text: "6 hours" },
      { id: 4, text: "7 hours" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "A can do a piece of work in 24 days. B is 50% more efficient than A. How many days will B take to complete the same work?",
    options: [
      { id: 1, text: "12 days" },
      { id: 2, text: "16 days" },
      { id: 3, text: "18 days" },
      { id: 4, text: "20 days" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If 5 machines can produce 100 items in 4 hours, how many machines are needed to produce 150 items in 3 hours?",
    options: [
      { id: 1, text: "8 machines" },
      { id: 2, text: "10 machines" },
      { id: 3, text: "12 machines" },
      { id: 4, text: "15 machines" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "A work can be completed by 12 men in 10 days. After 3 days, 3 more men joined. How many days will it take to complete the remaining work?",
    options: [
      { id: 1, text: "5.6 days" },
      { id: 2, text: "6 days" },
      { id: 3, text: "6.4 days" },
      { id: 4, text: "7 days" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.HARD
  }
];

async function addAptitudeQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));

  try {
    // Find Aptitude quiz
    const aptitudeQuiz = await quizModel.findOne({ title: /Aptitude/i, isActive: true });

    if (!aptitudeQuiz) {
      console.log('❌ Aptitude quiz not found. Please create it first.');
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: ${aptitudeQuiz.title} (${aptitudeQuiz._id})`);

    // Find sections
    const numberSystemSection = await sectionModel.findOne({
      quizId: aptitudeQuiz._id,
      name: /number\s*system/i,
      isActive: true
    });

    const timeAndWorkSection = await sectionModel.findOne({
      quizId: aptitudeQuiz._id,
      name: /time\s*and\s*work/i,
      isActive: true
    });

    if (!numberSystemSection) {
      console.log('❌ Number System section not found. Please create it first.');
      await app.close();
      return;
    }

    if (!timeAndWorkSection) {
      console.log('❌ Time and Work section not found. Please create it first.');
      await app.close();
      return;
    }

    console.log(`✅ Found sections:`);
    console.log(`   - ${numberSystemSection.description || numberSystemSection.name} (${numberSystemSection.name})`);
    console.log(`   - ${timeAndWorkSection.description || timeAndWorkSection.name} (${timeAndWorkSection.name})`);

    let addedCount = 0;

    // Add Number System questions
    console.log(`\n📝 Adding ${numberSystemQuestions.length} Number System questions...`);
    for (const q of numberSystemQuestions) {
      const question = new questionModel({
        quizId: aptitudeQuiz._id,
        sectionId: numberSystemSection.name.toLowerCase(),
        questionText: q.questionText,
        options: q.options,
        correctOptionId: q.correctOptionId,
        marks: q.marks || 1,
        negativeMarks: q.negativeMarks || 0,
        difficulty: q.difficulty || Difficulty.MEDIUM,
        type: 'mcq',
        isActive: true
      });
      await question.save();
      addedCount++;
      console.log(`   ✓ ${addedCount}. ${q.questionText.substring(0, 60)}...`);
    }

    // Add Time and Work questions
    console.log(`\n📝 Adding ${timeAndWorkQuestions.length} Time and Work questions...`);
    for (const q of timeAndWorkQuestions) {
      const question = new questionModel({
        quizId: aptitudeQuiz._id,
        sectionId: timeAndWorkSection.name.toLowerCase(),
        questionText: q.questionText,
        options: q.options,
        correctOptionId: q.correctOptionId,
        marks: q.marks || 1,
        negativeMarks: q.negativeMarks || 0,
        difficulty: q.difficulty || Difficulty.MEDIUM,
        type: 'mcq',
        isActive: true
      });
      await question.save();
      addedCount++;
      console.log(`   ✓ ${addedCount - numberSystemQuestions.length}. ${q.questionText.substring(0, 60)}...`);
    }

    console.log(`\n✅ Successfully added ${addedCount} questions!`);
    console.log(`   - ${numberSystemQuestions.length} Number System questions`);
    console.log(`   - ${timeAndWorkQuestions.length} Time and Work questions`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
  } finally {
    await app.close();
    console.log('\n✅ Database connection closed');
  }
}

addAptitudeQuestions();

