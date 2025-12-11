import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import { User, UserDocument } from '../database/schemas/user.schema';
import { Types } from 'mongoose';

async function seedAptitudeQuizComplete() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));
  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

  try {
    console.log('🚀 Starting Aptitude Quiz Complete Seeding...\n');

    // Step 1: Get or create admin user
    let adminUser = await userModel.findOne({ role: 'admin' });
    if (!adminUser) {
      adminUser = await userModel.findOne({ role: 'superadmin' });
    }
    if (!adminUser) {
      const allUsers = await userModel.find().limit(1);
      if (allUsers.length > 0) {
        adminUser = allUsers[0];
        console.log(`⚠️  Using first available user: ${adminUser.email}`);
      } else {
        console.log('❌ No admin user found! Please create an admin user first.');
        await app.close();
        return;
      }
    }

    console.log(`✅ Using admin user: ${adminUser.email}\n`);

    // Step 2: Create or get Aptitude section
    const sectionName = 'aptitude';
    let aptitudeSection = await sectionModel.findOne({ 
      name: sectionName.toLowerCase(),
      isActive: { $ne: false }
    });

    if (!aptitudeSection) {
      aptitudeSection = await sectionModel.create({
        name: sectionName.toLowerCase(),
        description: 'Aptitude Test Section',
        isActive: true,
      });
      console.log(`✅ Created section: ${sectionName}`);
    } else {
      console.log(`ℹ️  Section already exists: ${sectionName}`);
    }

    // Step 3: Create or update Aptitude quiz (checking for both "Aptitude" and "Aptitued")
    const now = new Date();
    const startTime = new Date('2025-11-23T09:23:00'); // Nov 23, 2025, 9:23 AM
    const endTime = new Date('2025-11-29T09:28:00');   // Nov 29, 2025, 9:28 AM

    let aptitudeQuiz = await quizModel.findOne({
      title: { $regex: /^aptitud/i },
      isActive: { $ne: false }
    });

    if (aptitudeQuiz) {
      // Update existing quiz
      aptitudeQuiz.title = 'Aptitude'; // Fix typo if exists
      aptitudeQuiz.duration = 60;
      aptitudeQuiz.totalMarks = 100;
      aptitudeQuiz.startTime = startTime;
      aptitudeQuiz.endTime = endTime;
      aptitudeQuiz.isPublished = false; // Keep unpublished initially
      aptitudeQuiz.isActive = true;
      
      // Ensure aptitude section is in quiz sections
      if (!aptitudeQuiz.sections || !aptitudeQuiz.sections.includes('aptitude')) {
        aptitudeQuiz.sections = aptitudeQuiz.sections || [];
        if (!aptitudeQuiz.sections.includes('aptitude')) {
          aptitudeQuiz.sections.push('aptitude');
        }
      }
      
      await aptitudeQuiz.save();
      console.log(`🔄 Updated existing quiz: ${aptitudeQuiz.title}`);
    } else {
      // Create new quiz
      aptitudeQuiz = await quizModel.create({
        title: 'Aptitude',
        description: 'Aptitude Test Quiz',
        duration: 60,
        totalMarks: 100,
        startTime: startTime,
        endTime: endTime,
        sections: ['aptitude'],
        createdBy: new Types.ObjectId(adminUser._id),
        isPublished: false, // Keep unpublished initially
        isActive: true,
      });
      console.log(`✅ Created quiz: Aptitude`);
    }

    console.log(`   Duration: ${aptitudeQuiz.duration} minutes`);
    console.log(`   Marks: ${aptitudeQuiz.totalMarks}`);
    console.log(`   Start: ${startTime.toLocaleString()}`);
    console.log(`   End: ${endTime.toLocaleString()}\n`);

    // Step 4: Seed Aptitude questions
    const sectionId = 'aptitude';
    
    // Check existing questions
    const existingCount = await questionModel.countDocuments({
      quizId: aptitudeQuiz._id,
      sectionId: sectionId,
      isActive: true,
    });

    console.log(`ℹ️  Existing questions in "${sectionId}" section: ${existingCount}`);

    // 30 Aptitude Questions (Quantitative, Logical Reasoning, etc.)
    const aptitudeQuestions = [
      {
        questionText: 'If 15 workers can build a wall in 48 hours, how many workers will be required to build the same wall in 30 hours?',
        options: [
          { id: 1, text: '20 workers' },
          { id: 2, text: '24 workers' },
          { id: 3, text: '30 workers' },
          { id: 4, text: '18 workers' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'What is 25% of 240?',
        options: [
          { id: 1, text: '50' },
          { id: 2, text: '60' },
          { id: 3, text: '70' },
          { id: 4, text: '80' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'A train 150 m long passes a platform 300 m long in 18 seconds. What is the speed of the train?',
        options: [
          { id: 1, text: '90 km/hr' },
          { id: 2, text: '85 km/hr' },
          { id: 3, text: '100 km/hr' },
          { id: 4, text: '95 km/hr' },
        ],
        correctOptionId: 1,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'If the simple interest on a certain sum of money for 2 years at 10% per annum is ₹2000, what is the principal?',
        options: [
          { id: 1, text: '₹8,000' },
          { id: 2, text: '₹10,000' },
          { id: 3, text: '₹12,000' },
          { id: 4, text: '₹15,000' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the next number in the series: 2, 6, 12, 20, 30, ?',
        options: [
          { id: 1, text: '40' },
          { id: 2, text: '42' },
          { id: 3, text: '44' },
          { id: 4, text: '46' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'A shopkeeper sells an item at a profit of 20%. If the cost price is ₹500, what is the selling price?',
        options: [
          { id: 1, text: '₹550' },
          { id: 2, text: '₹600' },
          { id: 3, text: '₹650' },
          { id: 4, text: '₹700' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'If A:B = 3:4 and B:C = 5:6, then A:C = ?',
        options: [
          { id: 1, text: '5:8' },
          { id: 2, text: '3:8' },
          { id: 3, text: '5:7' },
          { id: 4, text: '3:7' },
        ],
        correctOptionId: 1,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'The average of 5 numbers is 20. If one number is excluded, the average becomes 18. What is the excluded number?',
        options: [
          { id: 1, text: '22' },
          { id: 2, text: '24' },
          { id: 3, text: '26' },
          { id: 4, text: '28' },
        ],
        correctOptionId: 3,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the square root of 144?',
        options: [
          { id: 1, text: '10' },
          { id: 2, text: '12' },
          { id: 3, text: '14' },
          { id: 4, text: '16' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'A number when divided by 7 leaves a remainder of 5. What will be the remainder when the same number is divided by 14?',
        options: [
          { id: 1, text: '5' },
          { id: 2, text: '7' },
          { id: 3, text: '12' },
          { id: 4, text: 'Cannot be determined' },
        ],
        correctOptionId: 4,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'hard',
      },
      {
        questionText: 'In a class of 40 students, 60% are boys. How many girls are there?',
        options: [
          { id: 1, text: '14' },
          { id: 2, text: '16' },
          { id: 3, text: '18' },
          { id: 4, text: '20' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'If 3^x = 81, what is the value of x?',
        options: [
          { id: 1, text: '2' },
          { id: 2, text: '3' },
          { id: 3, text: '4' },
          { id: 4, text: '5' },
        ],
        correctOptionId: 3,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the LCM of 12 and 18?',
        options: [
          { id: 1, text: '30' },
          { id: 2, text: '36' },
          { id: 3, text: '42' },
          { id: 4, text: '48' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'A rectangle has length 8 cm and breadth 6 cm. What is its area?',
        options: [
          { id: 1, text: '42 cm²' },
          { id: 2, text: '44 cm²' },
          { id: 3, text: '48 cm²' },
          { id: 4, text: '50 cm²' },
        ],
        correctOptionId: 3,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'What is the value of 15% of 1200?',
        options: [
          { id: 1, text: '150' },
          { id: 2, text: '180' },
          { id: 3, text: '200' },
          { id: 4, text: '220' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'In a code language, CAT is written as 3120. How will DOG be written?',
        options: [
          { id: 1, text: '4157' },
          { id: 2, text: '4158' },
          { id: 3, text: '4159' },
          { id: 4, text: '4160' },
        ],
        correctOptionId: 1,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'If 20% of a number is 50, what is 40% of that number?',
        options: [
          { id: 1, text: '80' },
          { id: 2, text: '100' },
          { id: 3, text: '120' },
          { id: 4, text: '150' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'What is the next number in the sequence: 5, 10, 20, 40, ?',
        options: [
          { id: 1, text: '60' },
          { id: 2, text: '70' },
          { id: 3, text: '80' },
          { id: 4, text: '90' },
        ],
        correctOptionId: 3,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'A man covers a distance of 240 km in 4 hours. What is his speed?',
        options: [
          { id: 1, text: '50 km/hr' },
          { id: 2, text: '60 km/hr' },
          { id: 3, text: '70 km/hr' },
          { id: 4, text: '80 km/hr' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'What is the HCF of 24 and 36?',
        options: [
          { id: 1, text: '8' },
          { id: 2, text: '10' },
          { id: 3, text: '12' },
          { id: 4, text: '14' },
        ],
        correctOptionId: 3,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'If the cost of 5 apples is ₹100, what is the cost of 8 apples?',
        options: [
          { id: 1, text: '₹140' },
          { id: 2, text: '₹150' },
          { id: 3, text: '₹160' },
          { id: 4, text: '₹180' },
        ],
        correctOptionId: 3,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'What is 2³ + 3²?',
        options: [
          { id: 1, text: '15' },
          { id: 2, text: '17' },
          { id: 3, text: '19' },
          { id: 4, text: '21' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'A circle has a radius of 7 cm. What is its area? (Use π = 22/7)',
        options: [
          { id: 1, text: '144 cm²' },
          { id: 2, text: '154 cm²' },
          { id: 3, text: '164 cm²' },
          { id: 4, text: '174 cm²' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the sum of first 10 natural numbers?',
        options: [
          { id: 1, text: '50' },
          { id: 2, text: '55' },
          { id: 3, text: '60' },
          { id: 4, text: '65' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'If a number is increased by 25%, it becomes 125. What is the original number?',
        options: [
          { id: 1, text: '90' },
          { id: 2, text: '100' },
          { id: 3, text: '110' },
          { id: 4, text: '120' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'medium',
      },
      {
        questionText: 'What is the value of (15 × 4) - (10 × 3)?',
        options: [
          { id: 1, text: '20' },
          { id: 2, text: '30' },
          { id: 3, text: '40' },
          { id: 4, text: '50' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'A clock shows 3:15. What is the angle between the hour and minute hands?',
        options: [
          { id: 1, text: '5°' },
          { id: 2, text: '7.5°' },
          { id: 3, text: '10°' },
          { id: 4, text: '12.5°' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'hard',
      },
      {
        questionText: 'What is the next number: 1, 4, 9, 16, 25, ?',
        options: [
          { id: 1, text: '30' },
          { id: 2, text: '36' },
          { id: 3, text: '40' },
          { id: 4, text: '45' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'If 30% of x is 60, what is the value of x?',
        options: [
          { id: 1, text: '150' },
          { id: 2, text: '200' },
          { id: 3, text: '250' },
          { id: 4, text: '300' },
        ],
        correctOptionId: 2,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
      {
        questionText: 'What is the perimeter of a square with side 12 cm?',
        options: [
          { id: 1, text: '44 cm' },
          { id: 2, text: '46 cm' },
          { id: 3, text: '48 cm' },
          { id: 4, text: '50 cm' },
        ],
        correctOptionId: 3,
        marks: 3.33,
        negativeMarks: 0.83,
        difficulty: 'easy',
      },
    ];

    let createdCount = 0;
    let skippedCount = 0;

    console.log(`📝 Adding ${aptitudeQuestions.length} questions to "${sectionId}" section...\n`);

    for (let i = 0; i < aptitudeQuestions.length; i++) {
      const questionData = aptitudeQuestions[i];
      
      // Check if question already exists (by text)
      const existing = await questionModel.findOne({
        quizId: aptitudeQuiz._id,
        sectionId: sectionId,
        questionText: questionData.questionText,
        isActive: true,
      });

      if (existing) {
        console.log(`   ⏭️  Skipped question ${i + 1}: ${questionData.questionText.substring(0, 50)}... (already exists)`);
        skippedCount++;
        continue;
      }

      await questionModel.create({
        quizId: aptitudeQuiz._id,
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
      quizId: aptitudeQuiz._id,
      sectionId: sectionId,
      isActive: true,
    });

    // Update quiz total marks based on questions (30 questions × 3.33 marks ≈ 100)
    const calculatedMarks = Math.round(totalQuestions * 3.33);
    if (Math.abs(aptitudeQuiz.totalMarks - calculatedMarks) > 1) {
      aptitudeQuiz.totalMarks = 100; // Keep it at 100 as per requirement
      await aptitudeQuiz.save();
      console.log(`\n💡 Quiz total marks set to: 100`);
    }

    console.log('\n📊 Summary:');
    console.log(`   Section: ${sectionName}`);
    console.log(`   Quiz: ${aptitudeQuiz.title}`);
    console.log(`   Created: ${createdCount} new questions`);
    console.log(`   Skipped: ${skippedCount} questions (already exist)`);
    console.log(`   Total questions: ${totalQuestions}`);
    console.log(`   Total marks: ${aptitudeQuiz.totalMarks}`);
    console.log(`\n✅ Aptitude Quiz Complete Seeding finished successfully!`);
    console.log(`\n💡 Note: Quiz is currently unpublished. You can publish it from the admin panel.`);

  } catch (error) {
    console.error('❌ Error seeding Aptitude quiz:', error);
    throw error;
  } finally {
    await app.close();
  }
}

seedAptitudeQuizComplete();

