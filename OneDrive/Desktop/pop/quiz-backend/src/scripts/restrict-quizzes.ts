import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { User, UserDocument } from '../database/schemas/user.schema';

async function restrictQuizzes() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

  console.log('\n🔒 Restricting Quizzes...\n');

  // Find student
  const student = await userModel.findOne({ email: 'gullu@gmail.com' });
  if (!student) {
    console.log('❌ Student not found');
    await app.close();
    return;
  }

  console.log(`✅ Found Student: ${student.name} (${student.email})`);
  console.log(`   Student ID: ${student._id}\n`);

  // Get all published quizzes except C-Programming
  const quizzesToRestrict = await quizModel.find({
    isPublished: true,
    isActive: true,
    title: { $ne: 'C-Programming' }
  });

  console.log(`📝 Found ${quizzesToRestrict.length} quizzes to restrict\n`);

  // Restrict each quiz - add a dummy student so it's not open to all
  // Actually, better approach: don't add any student, but make sure C-Programming has the student
  // Let's just ensure C-Programming has the student, and others don't have this student

  for (const quiz of quizzesToRestrict) {
    // Remove this student from allowed list if present
    if (quiz.allowedStudents && quiz.allowedStudents.length > 0) {
      quiz.allowedStudents = quiz.allowedStudents.filter(
        (id: any) => id.toString() !== student._id.toString()
      );
    }
    
    // Add a dummy admin user to make it restricted (not open to all)
    // Actually, let's just leave allowedStudents empty but add a check
    // Or better: add admin user to make it restricted
    
    const adminUser = await userModel.findOne({ role: 'admin' });
    if (adminUser) {
      // Add admin to allowed list so quiz is not "open to all"
      const adminId = adminUser._id.toString();
      const currentAllowed = quiz.allowedStudents || [];
      const adminAlreadyAdded = currentAllowed.some((id: any) => id.toString() === adminId);
      
      if (!adminAlreadyAdded) {
        quiz.allowedStudents = [...currentAllowed, new Types.ObjectId(adminId)];
      }
    }
    
    await quiz.save();
    console.log(`   ✅ Restricted: "${quiz.title}"`);
    console.log(`      Allowed Students: ${quiz.allowedStudents?.length || 0}`);
  }

  // Verify C-Programming has the student
  const cProgrammingQuiz = await quizModel.findOne({ title: 'C-Programming' });
  if (cProgrammingQuiz) {
    const studentId = student._id.toString();
    const allowedIds = cProgrammingQuiz.allowedStudents?.map((id: any) => id.toString()) || [];
    
    if (!allowedIds.includes(studentId)) {
      cProgrammingQuiz.allowedStudents = [
        ...(cProgrammingQuiz.allowedStudents || []),
        new Types.ObjectId(studentId)
      ];
      await cProgrammingQuiz.save();
      console.log(`\n   ✅ Added student to C-Programming quiz`);
    } else {
      console.log(`\n   ✅ C-Programming already has student approved`);
    }
    
    console.log(`   C-Programming Allowed Students: ${cProgrammingQuiz.allowedStudents?.length || 0}`);
    console.log(`   Allowed IDs: ${cProgrammingQuiz.allowedStudents?.map((id: any) => id.toString()).join(', ')}`);
  }

  console.log('\n✅ Done! Now only C-Programming quiz will be visible to the student.\n');

  await app.close();
}

restrictQuizzes().catch(console.error);

