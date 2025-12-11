import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import { Types } from 'mongoose';

async function fixSectionQuizLinks() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));

  try {
    console.log('\n🔧 Fixing section-quiz links...\n');

    // Get all active quizzes
    const quizzes = await quizModel.find({ isActive: true }).lean();
    console.log(`📋 Found ${quizzes.length} active quiz(es)\n`);

    let fixedCount = 0;
    let createdCount = 0;

    for (const quiz of quizzes) {
      console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      console.log(`📝 Processing Quiz: ${quiz.title}`);
      console.log(`   ID: ${quiz._id}`);
      
      const quizSectionsArray = quiz.sections || [];
      console.log(`   Sections in quiz.sections array: ${quizSectionsArray.join(', ') || 'None'}\n`);

      if (quizSectionsArray.length === 0) {
        console.log(`   ⚠️  No sections in quiz.sections array. Skipping...`);
        continue;
      }

      for (const sectionName of quizSectionsArray) {
        const sectionNameLower = sectionName.toLowerCase().trim();
        
        // Try multiple ways to find the section
        // 1. Exact match (case-insensitive)
        let section = await sectionModel.findOne({
          name: { $regex: new RegExp(`^${sectionNameLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
          isActive: true
        });

        // 2. If not found, try without special characters
        if (!section) {
          const normalizedName = sectionNameLower.replace(/[^a-z0-9\s]/g, '').trim();
          section = await sectionModel.findOne({
            name: { $regex: new RegExp(`^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
            isActive: true
          });
        }

        // 3. If still not found, try partial match
        if (!section) {
          section = await sectionModel.findOne({
            name: { $regex: new RegExp(sectionNameLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
            isActive: true
          });
        }

        // Check if section already has correct quizId
        if (section) {
          const sectionQuizId = section.quizId ? String(section.quizId) : null;
          const currentQuizId = String(quiz._id);
          
          if (sectionQuizId === currentQuizId) {
            console.log(`   ✅ Section "${section.name}" already linked to this quiz`);
            continue;
          }
        }

        if (section) {
          // Update existing section with quizId
          console.log(`   🔄 Found existing section "${section.name}" but it's not linked to this quiz`);
          console.log(`      Current quizId: ${section.quizId || 'null'}`);
          console.log(`      Updating to quizId: ${quiz._id}`);
          
          section.quizId = new Types.ObjectId(quiz._id);
          await section.save();
          fixedCount++;
          console.log(`   ✅ Fixed: Linked section "${section.name}" to quiz "${quiz.title}"`);
        } else {
          // Check if section already exists (duplicate key error prevention)
          const existingSection = await sectionModel.findOne({
            name: sectionNameLower,
            isActive: true
          });

          if (existingSection) {
            // Link existing section to this quiz
            console.log(`   🔄 Found existing section "${existingSection.name}" (duplicate name), linking to this quiz...`);
            existingSection.quizId = new Types.ObjectId(quiz._id);
            await existingSection.save();
            fixedCount++;
            console.log(`   ✅ Fixed: Linked existing section "${existingSection.name}" to quiz "${quiz.title}"`);
          } else {
            // Create new section for this quiz
            console.log(`   ➕ Section "${sectionNameLower}" not found. Creating new section...`);
            
            try {
              // Generate description based on section name
              const description = sectionNameLower
                .split(/[-_\s]+/)
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ') + ' Section';
              
              section = await sectionModel.create({
                quizId: new Types.ObjectId(quiz._id),
                name: sectionNameLower,
                description: description,
                isActive: true
              });
              
              createdCount++;
              console.log(`   ✅ Created: New section "${section.name}" for quiz "${quiz.title}"`);
            } catch (error: any) {
              if (error.code === 11000) {
                // Duplicate key error - section already exists, just update it
                console.log(`   ⚠️  Section "${sectionNameLower}" already exists (duplicate key). Finding and updating...`);
                const duplicateSection = await sectionModel.findOne({
                  name: sectionNameLower,
                  isActive: true
                });
                if (duplicateSection) {
                  duplicateSection.quizId = new Types.ObjectId(quiz._id);
                  await duplicateSection.save();
                  fixedCount++;
                  console.log(`   ✅ Fixed: Linked existing duplicate section "${duplicateSection.name}" to quiz "${quiz.title}"`);
                }
              } else {
                throw error;
              }
            }
          }
        }
      }
    }

    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`\n📊 Summary:`);
    console.log(`   Fixed (updated) sections: ${fixedCount}`);
    console.log(`   Created new sections: ${createdCount}`);
    console.log(`   Total operations: ${fixedCount + createdCount}`);

    // Verify all quizzes now have linked sections
    console.log(`\n🔍 Verification:`);
    for (const quiz of quizzes) {
      const linkedSections = await sectionModel.find({
        quizId: new Types.ObjectId(quiz._id),
        isActive: true
      }).lean();
      console.log(`   ${quiz.title}: ${linkedSections.length} section(s)`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await app.close();
  }
}

fixSectionQuizLinks();

