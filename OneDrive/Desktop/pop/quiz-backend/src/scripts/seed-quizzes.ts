import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import { User, UserDocument } from '../database/schemas/user.schema';
import { Types } from 'mongoose';

async function seedQuizzes() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));
  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

  try {
    // Get or create admin user
    let adminUser = await userModel.findOne({ role: 'admin' });
    if (!adminUser) {
      adminUser = await userModel.findOne({ email: 'admin@example.com' });
      if (!adminUser) {
        console.log('⚠️  No admin user found. Please create an admin user first.');
        console.log('   You can register one at: POST /api/auth/register');
        await app.close();
        return;
      }
    }

    // Create sections if they don't exist
    const sectionNames = ['quant', 'verbal', 'lr', 'di'];
    const sections = [];

    for (const name of sectionNames) {
      let section = await sectionModel.findOne({ name });
      if (!section) {
        section = await sectionModel.create({
          name,
          description: `${name.toUpperCase()} Section`,
          isActive: true,
        });
        console.log(`✅ Created section: ${name}`);
      } else {
        console.log(`ℹ️  Section already exists: ${name}`);
      }
      sections.push(section);
    }

    // Create test quizzes
    const now = new Date();
    const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 1 day ago
    const endTime = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

    const testQuizzes = [
      {
        title: 'CAT Mock Test 1',
        description: 'Full-length CAT mock test with all sections',
        duration: 180,
        totalMarks: 300,
        startTime,
        endTime,
        sections: ['quant', 'verbal', 'lr'],
        createdBy: adminUser._id,
        isPublished: true,
        isActive: true,
      },
      {
        title: 'Quantitative Aptitude Practice',
        description: 'Practice test for Quantitative Aptitude',
        duration: 60,
        totalMarks: 100,
        startTime,
        endTime,
        sections: ['quant'],
        createdBy: adminUser._id,
        isPublished: true,
        isActive: true,
      },
      {
        title: 'Verbal Ability Test',
        description: 'Test your verbal reasoning skills',
        duration: 45,
        totalMarks: 80,
        startTime,
        endTime,
        sections: ['verbal'],
        createdBy: adminUser._id,
        isPublished: true,
        isActive: true,
      },
      {
        title: 'Logical Reasoning Challenge',
        description: 'Challenge your logical thinking',
        duration: 90,
        totalMarks: 150,
        startTime,
        endTime,
        sections: ['lr'],
        createdBy: adminUser._id,
        isPublished: true,
        isActive: true,
      },
      {
        title: 'Data Interpretation Master',
        description: 'Master DI with this comprehensive test',
        duration: 60,
        totalMarks: 120,
        startTime,
        endTime,
        sections: ['di'],
        createdBy: adminUser._id,
        isPublished: true,
        isActive: true,
      },
      {
        title: 'Complete CAT Preparation',
        description: 'Complete preparation test covering all areas',
        duration: 180,
        totalMarks: 300,
        startTime,
        endTime,
        sections: ['quant', 'verbal', 'lr', 'di'],
        createdBy: adminUser._id,
        isPublished: true,
        isActive: true,
      },
    ];

    let createdCount = 0;
    let existingCount = 0;

    for (const quizData of testQuizzes) {
      const existingQuiz = await quizModel.findOne({ title: quizData.title });
      if (existingQuiz) {
        // Update existing quiz to make it available
        await quizModel.findByIdAndUpdate(existingQuiz._id, {
          isPublished: true,
          isActive: true,
          startTime: quizData.startTime,
          endTime: quizData.endTime,
        });
        console.log(`🔄 Updated existing quiz: ${quizData.title}`);
        existingCount++;
      } else {
        await quizModel.create(quizData);
        console.log(`✅ Created quiz: ${quizData.title}`);
        createdCount++;
      }
    }

    console.log('\n📊 Summary:');
    console.log(`   Created: ${createdCount} quizzes`);
    console.log(`   Updated: ${existingCount} quizzes`);
    console.log(`   Total available quizzes: ${createdCount + existingCount}`);

    // Count total published quizzes
    const totalPublished = await quizModel.countDocuments({
      isPublished: true,
      isActive: true,
      startTime: { $lte: now },
      endTime: { $gte: now },
    });
    console.log(`   Currently available for students: ${totalPublished}`);

    console.log('\n✅ Seeding completed!');
  } catch (error) {
    console.error('❌ Error seeding quizzes:', error);
  } finally {
    await app.close();
  }
}

seedQuizzes();

