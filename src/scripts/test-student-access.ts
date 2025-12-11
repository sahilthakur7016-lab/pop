import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { User, UserDocument } from '../database/schemas/user.schema';

async function testStudentAccess() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

  console.log('\n🔍 Testing Student Access...\n');

  // Find a student
  const student = await userModel.findOne({ role: 'student', email: 'gullu@gmail.com' });
  if (!student) {
    console.log('❌ Student not found with email: gullu@gmail.com');
    await app.close();
    return;
  }

  console.log(`✅ Found student: ${student.name} (${student.email})`);
  console.log(`   Student ID: ${student._id}\n`);

  // Find all published quizzes
  const quizzes = await quizModel.find({ isPublished: true, isActive: true });
  console.log(`📝 Found ${quizzes.length} published quizzes:\n`);

  for (const quiz of quizzes) {
    console.log(`Quiz: ${quiz.title}`);
    console.log(`  ID: ${quiz._id}`);
    console.log(`  Allowed Students: ${quiz.allowedStudents?.length || 0}`);
    
    if (quiz.allowedStudents && quiz.allowedStudents.length > 0) {
      const studentIds = quiz.allowedStudents.map(id => id.toString());
      const isAllowed = studentIds.includes(student._id.toString());
      console.log(`  Student Allowed: ${isAllowed ? '✅ YES' : '❌ NO'}`);
      console.log(`  Allowed IDs: ${studentIds.join(', ')}`);
    } else {
      console.log(`  Student Allowed: ✅ YES (Open to all)`);
    }
    
    const now = new Date();
    const inTimeWindow = now >= quiz.startTime && now <= quiz.endTime;
    console.log(`  In Time Window: ${inTimeWindow ? '✅ YES' : '❌ NO'}`);
    console.log(`  Start: ${quiz.startTime}`);
    console.log(`  End: ${quiz.endTime}`);
    console.log(`  Now: ${now}`);
    console.log('');
  }

  await app.close();
}

testStudentAccess().catch(console.error);

