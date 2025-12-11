import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';

async function findQuizWithSections() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));

  try {
    const targetSections = ['algebra', 'arithmetic', 'geometry', 'data interpretation', 'di'];
    
    // Find all sections that match our target names
    const allSections = await sectionModel.find({ isActive: true }).lean();
    
    console.log('\n🔍 Searching for quiz with Algebra-related sections...\n');
    
    const quizSectionsMap = new Map<string, any[]>();
    
    for (const section of allSections) {
      if (!section.quizId) continue;
      
      const sectionNameLower = section.name.toLowerCase();
      const quizId = typeof section.quizId === 'string' 
        ? section.quizId 
        : section.quizId.toString();
      
      // Check if this section matches any of our target sections
      const matches = targetSections.some(target => 
        sectionNameLower.includes(target) || target.includes(sectionNameLower)
      );
      
      if (matches || sectionNameLower.includes('mensuration')) {
        if (!quizSectionsMap.has(quizId)) {
          quizSectionsMap.set(quizId, []);
        }
        quizSectionsMap.get(quizId)!.push(section);
      }
    }
    
    // Find quizzes with matching sections
    for (const [quizId, sections] of quizSectionsMap.entries()) {
      const quiz = await quizModel.findById(quizId).lean();
      if (quiz) {
        console.log(`\n✅ Quiz found: "${quiz.title}" (ID: ${quizId})`);
        console.log(`   Sections in this quiz:`);
        sections.forEach(s => {
          console.log(`     - ${s.description || s.name} (${s.name})`);
        });
      }
    }
    
    if (quizSectionsMap.size === 0) {
      console.log('❌ No quiz found with Algebra-related sections.');
      console.log('\n📋 All available sections:');
      const allSectionsAgain = await sectionModel.find({ isActive: true }).lean();
      const sectionsByQuiz = new Map();
      
      for (const s of allSectionsAgain) {
        if (!s.quizId) continue;
        
        const quizId = typeof s.quizId === 'string' 
          ? s.quizId 
          : s.quizId.toString();
          
        if (!sectionsByQuiz.has(quizId)) {
          const quiz = await quizModel.findById(quizId).lean();
          sectionsByQuiz.set(quizId, { quiz: quiz?.title || 'Unknown', sections: [] });
        }
        sectionsByQuiz.get(quizId)!.sections.push(s.name);
      }
      
      sectionsByQuiz.forEach((data, quizId) => {
        console.log(`\n   Quiz: ${data.quiz} (${quizId})`);
        data.sections.forEach((s: string) => console.log(`     - ${s}`));
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await app.close();
  }
}

findQuizWithSections();

