import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { User, UserDocument } from '../database/schemas/user.schema';

async function checkQuizAccess() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

  console.log('\n🔍 Checking Quiz Access for Student...\n');

  // Find student
  const student = await userModel.findOne({ email: 'gullu@gmail.com' });
  if (!student) {
    console.log('❌ Student not found with email: gullu@gmail.com');
    await app.close();
    return;
  }

  console.log(`✅ Found Student:`);
  console.log(`   Name: ${student.name}`);
  console.log(`   Email: ${student.email}`);
  console.log(`   ID: ${student._id}`);
  console.log(`   Role: ${student.role}`);
  console.log(`   Active: ${student.isActive}\n`);

  // Find ALL quizzes (not just published)
  const allQuizzes = await quizModel.find({});
  console.log(`📝 Total Quizzes in Database: ${allQuizzes.length}\n`);

  if (allQuizzes.length === 0) {
    console.log('❌ No quizzes found in database!');
    console.log('💡 Solution: Create quizzes first using seed script or admin panel\n');
    await app.close();
    return;
  }

  // Check each quiz
  for (const quiz of allQuizzes) {
    console.log(`\n📋 Quiz: "${quiz.title}"`);
    console.log(`   ID: ${quiz._id}`);
    console.log(`   Published: ${quiz.isPublished ? '✅ YES' : '❌ NO'}`);
    console.log(`   Active: ${quiz.isActive ? '✅ YES' : '❌ NO'}`);
    console.log(`   Created By: ${quiz.createdBy}`);
    
    const now = new Date();
    const startTime = new Date(quiz.startTime);
    const endTime = new Date(quiz.endTime);
    
    console.log(`   Start Time: ${startTime.toISOString()}`);
    console.log(`   End Time: ${endTime.toISOString()}`);
    console.log(`   Current Time: ${now.toISOString()}`);
    
    const notStarted = now < startTime;
    const expired = now > endTime;
    const inTimeWindow = !notStarted && !expired;
    
    console.log(`   Time Status: ${notStarted ? '⏳ NOT STARTED' : expired ? '❌ EXPIRED' : '✅ IN WINDOW'}`);
    
    // Check allowed students
    console.log(`   Allowed Students Count: ${quiz.allowedStudents?.length || 0}`);
    
    if (quiz.allowedStudents && quiz.allowedStudents.length > 0) {
      const allowedIds = quiz.allowedStudents.map((id: any) => id.toString());
      const studentIdStr = student._id.toString();
      const isAllowed = allowedIds.includes(studentIdStr);
      
      console.log(`   Student Allowed: ${isAllowed ? '✅ YES' : '❌ NO'}`);
      console.log(`   Allowed Student IDs: ${allowedIds.join(', ')}`);
      console.log(`   Student ID to Match: ${studentIdStr}`);
      
      if (!isAllowed) {
        console.log(`   ⚠️  ISSUE: Student is NOT in allowed list!`);
      }
    } else {
      console.log(`   Student Allowed: ✅ YES (Open to all)`);
    }
    
    // Overall status
    const canSee = quiz.isPublished && quiz.isActive;
    const canAttempt = canSee && inTimeWindow && 
      (!quiz.allowedStudents || quiz.allowedStudents.length === 0 || 
       (quiz.allowedStudents && quiz.allowedStudents.some((id: any) => id.toString() === student._id.toString())));
    
    console.log(`   Can Student See: ${canSee ? '✅ YES' : '❌ NO'}`);
    console.log(`   Can Student Attempt: ${canAttempt ? '✅ YES' : '❌ NO'}`);
    
    if (!canSee) {
      if (!quiz.isPublished) console.log(`   ⚠️  FIX: Quiz is not published!`);
      if (!quiz.isActive) console.log(`   ⚠️  FIX: Quiz is not active!`);
    }
    if (canSee && !canAttempt) {
      if (notStarted) console.log(`   ⚠️  FIX: Quiz has not started yet!`);
      if (expired) console.log(`   ⚠️  FIX: Quiz time has expired!`);
      if (quiz.allowedStudents && quiz.allowedStudents.length > 0 && 
          !quiz.allowedStudents.some((id: any) => id.toString() === student._id.toString())) {
        console.log(`   ⚠️  FIX: Student is not in allowed list! Add student via admin panel.`);
      }
    }
  }

  // Summary
  console.log('\n\n📊 SUMMARY:');
  const publishedQuizzes = allQuizzes.filter(q => q.isPublished && q.isActive);
  console.log(`   Total Quizzes: ${allQuizzes.length}`);
  console.log(`   Published & Active: ${publishedQuizzes.length}`);
  
  const visibleQuizzes = publishedQuizzes.filter(quiz => {
    const hasAccess = !quiz.allowedStudents || quiz.allowedStudents.length === 0 ||
      (quiz.allowedStudents && quiz.allowedStudents.some((id: any) => id.toString() === student._id.toString()));
    return hasAccess;
  });
  console.log(`   Student Can See: ${visibleQuizzes.length}`);
  
  const attemptableQuizzes = visibleQuizzes.filter(quiz => {
    const now = new Date();
    return now >= quiz.startTime && now <= quiz.endTime;
  });
  console.log(`   Student Can Attempt (in time window): ${attemptableQuizzes.length}`);

  await app.close();
}

checkQuizAccess().catch(console.error);

