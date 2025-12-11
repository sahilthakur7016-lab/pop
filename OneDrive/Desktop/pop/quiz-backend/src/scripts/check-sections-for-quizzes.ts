import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';

async function checkSectionsForQuizzes() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));

  try {
    console.log('\n🔍 Checking sections for all quizzes...\n');

    // Find all active quizzes
    const quizzes = await quizModel.find({ isActive: true }).lean();
    console.log(`📋 Found ${quizzes.length} active quiz(es)\n`);

    // Find all active sections
    const allSections = await sectionModel.find({ isActive: true }).populate('quizId', 'title _id').lean();
    console.log(`📚 Found ${allSections.length} active section(s)\n`);

    // Check each quiz
    for (const quiz of quizzes) {
      console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      console.log(`📝 Quiz: ${quiz.title}`);
      console.log(`   ID: ${quiz._id}`);
      console.log(`   Sections in quiz.sections array: ${(quiz.sections || []).join(', ') || 'None'}`);
      
      // Find sections that belong to this quiz
      const quizSections = allSections.filter((section: any) => {
        const sectionQuizId = section.quizId?._id ? String(section.quizId._id) : (section.quizId ? String(section.quizId) : null);
        const quizIdStr = String(quiz._id);
        return sectionQuizId === quizIdStr;
      });

      console.log(`   📦 Sections with quizId matching this quiz: ${quizSections.length}`);
      
      if (quizSections.length === 0) {
        console.log(`   ⚠️  WARNING: No sections found with quizId matching this quiz!`);
        
        // Check if there are sections with similar names
        const similarSections = allSections.filter((section: any) => {
          const sectionName = section.name?.toLowerCase();
          const quizName = quiz.title?.toLowerCase();
          return sectionName === quizName || sectionName?.includes(quizName) || quizName?.includes(sectionName);
        });
        
        if (similarSections.length > 0) {
          console.log(`   💡 Found ${similarSections.length} section(s) with similar names:`);
          similarSections.forEach((section: any) => {
            console.log(`      - "${section.name}" (ID: ${section._id})`);
            console.log(`        quizId: ${section.quizId ? (section.quizId._id ? String(section.quizId._id) : String(section.quizId)) : 'null/undefined'}`);
            console.log(`        quizId type: ${typeof section.quizId}`);
            if (section.quizId && typeof section.quizId === 'object') {
              console.log(`        quizId object:`, section.quizId);
            }
          });
        }
      } else {
        quizSections.forEach((section: any) => {
          console.log(`   ✅ "${section.name}" (ID: ${section._id})`);
          console.log(`      Description: ${section.description || 'N/A'}`);
        });
      }

      // Check sections without quizId
      const sectionsWithoutQuizId = allSections.filter((section: any) => !section.quizId);
      if (sectionsWithoutQuizId.length > 0) {
        console.log(`\n   ⚠️  Found ${sectionsWithoutQuizId.length} section(s) without quizId:`);
        sectionsWithoutQuizId.forEach((section: any) => {
          console.log(`      - "${section.name}" (ID: ${section._id})`);
        });
      }
    }

    // Summary
    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`\n📊 Summary:`);
    console.log(`   Total Quizzes: ${quizzes.length}`);
    console.log(`   Total Sections: ${allSections.length}`);
    
    const sectionsWithQuizId = allSections.filter((s: any) => s.quizId);
    const sectionsWithoutQuizId = allSections.filter((s: any) => !s.quizId);
    
    console.log(`   Sections with quizId: ${sectionsWithQuizId.length}`);
    console.log(`   Sections without quizId: ${sectionsWithoutQuizId.length}`);

    if (sectionsWithoutQuizId.length > 0) {
      console.log(`\n⚠️  Sections without quizId:`);
      sectionsWithoutQuizId.forEach((section: any) => {
        console.log(`   - "${section.name}" (ID: ${section._id})`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await app.close();
  }
}

checkSectionsForQuizzes();

