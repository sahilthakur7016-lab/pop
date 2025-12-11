import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { User, UserDocument } from '../database/schemas/user.schema';

async function checkReactQuizAccess() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

  try {
    // Find React quiz
    let quiz = await quizModel.findOne({ 
      title: { $regex: /^react$/i },
      isActive: { $ne: false }
    });

    if (!quiz) {
      quiz = await quizModel.findOne({ 
        title: { $regex: /react/i },
        isActive: { $ne: false }
      });
    }

    if (!quiz) {
      console.log('❌ React quiz not found!');
      console.log('\n📋 Available quizzes:');
      const allQuizzes = await quizModel.find({ isActive: { $ne: false } }).select('title _id isPublished').limit(10);
      allQuizzes.forEach((q: any) => {
        console.log(`   - "${q.title}" (ID: ${q._id}) - Published: ${q.isPublished ? 'Yes' : 'No'}`);
      });
      await app.close();
      return;
    }

    console.log(`\n✅ Found React quiz: "${quiz.title}" (ID: ${quiz._id})`);
    console.log(`   Published: ${quiz.isPublished ? '✅ YES' : '❌ NO'}`);
    console.log(`   Active: ${quiz.isActive ? '✅ YES' : '❌ NO'}`);
    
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
    console.log(`\n👥 Allowed Students:`);
    if (!quiz.allowedStudents || quiz.allowedStudents.length === 0) {
      console.log('   ✅ Quiz is OPEN TO ALL students (no restrictions)');
    } else {
      console.log(`   📊 Total allowed students: ${quiz.allowedStudents.length}`);
      
      // Get student details
      const allowedStudentIds = quiz.allowedStudents.map((id: any) => id.toString());
      const students = await userModel.find({
        _id: { $in: quiz.allowedStudents },
        role: 'student'
      }).select('name email _id').lean();

      console.log(`\n   Allowed Students List:`);
      students.forEach((student: any, index: number) => {
        console.log(`   ${index + 1}. ${student.name} (${student.email}) - ID: ${student._id}`);
      });

      // Check if there are any student IDs in allowedStudents that don't exist
      const foundStudentIds = students.map((s: any) => s._id.toString());
      const missingIds = allowedStudentIds.filter(id => !foundStudentIds.includes(id));
      if (missingIds.length > 0) {
        console.log(`\n   ⚠️  Warning: ${missingIds.length} student ID(s) in allowed list but not found in database:`);
        missingIds.forEach(id => console.log(`      - ${id}`));
      }
    }

    // Get all students
    const allStudents = await userModel.find({ role: 'student' }).select('name email _id').lean();
    console.log(`\n📊 All Students in Database: ${allStudents.length}`);
    
    // Summary
    console.log(`\n📋 Summary:`);
    console.log(`   Quiz Published: ${quiz.isPublished ? '✅' : '❌'}`);
    console.log(`   Quiz Active: ${quiz.isActive ? '✅' : '❌'}`);
    console.log(`   Time Window: ${inTimeWindow ? '✅' : '❌'}`);
    console.log(`   Access Type: ${!quiz.allowedStudents || quiz.allowedStudents.length === 0 ? 'Open to All' : 'Restricted'}`);
    
    if (!quiz.isPublished) {
      console.log(`\n   ⚠️  FIX: Publish the React quiz in admin panel!`);
    }
    if (!quiz.isActive) {
      console.log(`\n   ⚠️  FIX: Activate the React quiz!`);
    }
    if (notStarted) {
      console.log(`\n   ⚠️  FIX: Quiz start time is in the future. Update start time if needed.`);
    }
    if (expired) {
      console.log(`\n   ⚠️  FIX: Quiz end time has passed. Update end time if needed.`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await app.close();
  }
}

checkReactQuizAccess();

