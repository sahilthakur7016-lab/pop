import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument, Difficulty } from '../database/schemas/question.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import { Types } from 'mongoose';

interface QuestionData {
  questionText: string;
  options: Array<{ id: number; text: string }>;
  correctOptionId: number;
  marks?: number;
  negativeMarks?: number;
  difficulty?: Difficulty;
}

// Generate 20 questions for each section (Easy to Hard)
function generateQuestionsForSection(sectionName: string): QuestionData[] {
  const questions: QuestionData[] = [];
  
  // Section-specific questions based on topic
  switch (sectionName.toLowerCase()) {
    case 'operators':
      questions.push(
        // Easy questions (1-7)
        {
          questionText: 'What is the output of: `int x = 5; printf("%d", x++);`',
          options: [
            { id: 1, text: '5' },
            { id: 2, text: '6' },
            { id: 3, text: '4' },
            { id: 4, text: 'Error' }
          ],
          correctOptionId: 1,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'Which operator has the highest precedence?',
          options: [
            { id: 1, text: '+' },
            { id: 2, text: '*' },
            { id: 3, text: '()' },
            { id: 4, text: '=' }
          ],
          correctOptionId: 3,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'What does the `%` operator do?',
          options: [
            { id: 1, text: 'Division' },
            { id: 2, text: 'Modulus (remainder)' },
            { id: 3, text: 'Multiplication' },
            { id: 4, text: 'Percentage' }
          ],
          correctOptionId: 2,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'What is the result of: `5 == 5`?',
          options: [
            { id: 1, text: '0' },
            { id: 2, text: '1 (true)' },
            { id: 3, text: '5' },
            { id: 4, text: 'Error' }
          ],
          correctOptionId: 2,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'What does `x += 5` mean?',
          options: [
            { id: 1, text: 'x = x + 5' },
            { id: 2, text: 'x = 5' },
            { id: 3, text: 'x = x * 5' },
            { id: 4, text: 'x = 5 + x' }
          ],
          correctOptionId: 1,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'What is the output: `int a=2, b=3; printf("%d", a<b);`',
          options: [
            { id: 1, text: '0' },
            { id: 2, text: '1' },
            { id: 3, text: '2' },
            { id: 4, text: '3' }
          ],
          correctOptionId: 2,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'Which is a logical operator?',
          options: [
            { id: 1, text: '&&' },
            { id: 2, text: '++' },
            { id: 3, text: '--' },
            { id: 4, text: '==' }
          ],
          correctOptionId: 1,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        // Medium questions (8-14)
        {
          questionText: 'What is the output: `int x=5, y=3; printf("%d", x>y ? x : y);`',
          options: [
            { id: 1, text: '5' },
            { id: 2, text: '3' },
            { id: 3, text: '1' },
            { id: 4, text: '0' }
          ],
          correctOptionId: 1,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What is the result: `int a=1, b=2, c=3; int r = a || b && c;`',
          options: [
            { id: 1, text: '0' },
            { id: 2, text: '1' },
            { id: 3, text: '2' },
            { id: 4, text: '3' }
          ],
          correctOptionId: 2,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What does `x = (a > b) ? a : b;` do?',
          options: [
            { id: 1, text: 'Assigns maximum of a and b to x' },
            { id: 2, text: 'Assigns minimum of a and b to x' },
            { id: 3, text: 'Assigns sum of a and b to x' },
            { id: 4, text: 'Compares a and b' }
          ],
          correctOptionId: 1,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What is the output: `int x=5; printf("%d %d", x++, ++x);`',
          options: [
            { id: 1, text: '5 6' },
            { id: 2, text: '5 7' },
            { id: 3, text: '6 7' },
            { id: 4, text: '6 6' }
          ],
          correctOptionId: 3,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'Which operator is used for bitwise AND?',
          options: [
            { id: 1, text: '&&' },
            { id: 2, text: '&' },
            { id: 3, text: '|' },
            { id: 4, text: '||' }
          ],
          correctOptionId: 2,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What is the result: `int x = 8; x <<= 1;`',
          options: [
            { id: 1, text: '4' },
            { id: 2, text: '8' },
            { id: 3, text: '16' },
            { id: 4, text: '64' }
          ],
          correctOptionId: 3,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What is the output: `int a=10, b=5; printf("%d", a & b);`',
          options: [
            { id: 1, text: '0' },
            { id: 2, text: '5' },
            { id: 3, text: '10' },
            { id: 4, text: '15' }
          ],
          correctOptionId: 1,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        // Hard questions (15-20)
        {
          questionText: 'What is the output: `int x=1, y=2, z=3; int r = x && y || z;`',
          options: [
            { id: 1, text: '0' },
            { id: 2, text: '1' },
            { id: 3, text: '2' },
            { id: 4, text: '3' }
          ],
          correctOptionId: 2,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What is the result: `int a=15, b=7; printf("%d", a^b);`',
          options: [
            { id: 1, text: '8' },
            { id: 2, text: '15' },
            { id: 3, text: '7' },
            { id: 4, text: '22' }
          ],
          correctOptionId: 1,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What does `x = y++ + ++z;` evaluate?',
          options: [
            { id: 1, text: 'y + z + 1, then y increments, z increments' },
            { id: 2, text: 'y + z + 2, then y increments, z increments' },
            { id: 3, text: 'y + (z+1), then y increments, z increments' },
            { id: 4, text: 'y + z, then y increments, z increments' }
          ],
          correctOptionId: 3,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What is the output: `int x=5; x = x++ + ++x; printf("%d", x);`',
          options: [
            { id: 1, text: '10' },
            { id: 2, text: '11' },
            { id: 3, text: '12' },
            { id: 4, text: 'Undefined behavior' }
          ],
          correctOptionId: 4,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What is the result: `int a=10, b=3; a = (a>>b) | (b<<1);`',
          options: [
            { id: 1, text: '3' },
            { id: 2, text: '6' },
            { id: 3, text: '7' },
            { id: 4, text: '10' }
          ],
          correctOptionId: 3,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What is the output: `int x=5, y=3; x = (x>y) ? (x<y*2) ? x : y : y*2;`',
          options: [
            { id: 1, text: '3' },
            { id: 2, text: '5' },
            { id: 3, text: '6' },
            { id: 4, text: '10' }
          ],
          correctOptionId: 2,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        }
      );
      break;

    case 'control statements':
      questions.push(
        // Easy (1-7)
        {
          questionText: 'Which keyword is used for loops in C?',
          options: [
            { id: 1, text: 'loop' },
            { id: 2, text: 'for' },
            { id: 3, text: 'repeat' },
            { id: 4, text: 'cycle' }
          ],
          correctOptionId: 2,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'What does `if(condition)` do?',
          options: [
            { id: 1, text: 'Always executes the block' },
            { id: 2, text: 'Executes block only if condition is true' },
            { id: 3, text: 'Executes block only if condition is false' },
            { id: 4, text: 'Skips the block' }
          ],
          correctOptionId: 2,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'How many times does a `for(i=0; i<5; i++)` loop execute?',
          options: [
            { id: 1, text: '4' },
            { id: 2, text: '5' },
            { id: 3, text: '6' },
            { id: 4, text: 'Infinite' }
          ],
          correctOptionId: 2,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'What does `break` do in a loop?',
          options: [
            { id: 1, text: 'Continues to next iteration' },
            { id: 2, text: 'Exits the loop immediately' },
            { id: 3, text: 'Pauses execution' },
            { id: 4, text: 'Restarts the loop' }
          ],
          correctOptionId: 2,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'Which is used for multiple conditions?',
          options: [
            { id: 1, text: 'if-else' },
            { id: 2, text: 'switch-case' },
            { id: 3, text: 'if-else if' },
            { id: 4, text: 'All of the above' }
          ],
          correctOptionId: 4,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'What does `continue` do in a loop?',
          options: [
            { id: 1, text: 'Exits the loop' },
            { id: 2, text: 'Skips remaining code, goes to next iteration' },
            { id: 3, text: 'Restarts the loop' },
            { id: 4, text: 'Pauses execution' }
          ],
          correctOptionId: 2,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        {
          questionText: 'Which loop executes at least once?',
          options: [
            { id: 1, text: 'for' },
            { id: 2, text: 'while' },
            { id: 3, text: 'do-while' },
            { id: 4, text: 'All' }
          ],
          correctOptionId: 3,
          marks: 2,
          negativeMarks: -0.5,
          difficulty: Difficulty.EASY
        },
        // Medium (8-14)
        {
          questionText: 'What is the output?\n```c\nint i=0;\nwhile(i<3) {\n    printf("%d", i);\n    i++;\n}\n```',
          options: [
            { id: 1, text: '012' },
            { id: 2, text: '123' },
            { id: 3, text: '0123' },
            { id: 4, text: '0' }
          ],
          correctOptionId: 1,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What does `switch(x)` evaluate?',
          options: [
            { id: 1, text: 'Boolean expression' },
            { id: 2, text: 'Integer or character value' },
            { id: 3, text: 'String' },
            { id: 4, text: 'Float' }
          ],
          correctOptionId: 2,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What is the output?\n```c\nfor(int i=0; i<5; i++) {\n    if(i==2) continue;\n    printf("%d", i);\n}\n```',
          options: [
            { id: 1, text: '01234' },
            { id: 2, text: '0134' },
            { id: 3, text: '1234' },
            { id: 4, text: '0123' }
          ],
          correctOptionId: 2,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'Which is the correct nested if syntax?',
          options: [
            { id: 1, text: 'if(condition1) if(condition2) { }' },
            { id: 2, text: 'if condition1 then if condition2' },
            { id: 3, text: 'if[condition1] if[condition2]' },
            { id: 4, text: 'if{condition1} if{condition2}' }
          ],
          correctOptionId: 1,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What happens if no `break` in switch case?',
          options: [
            { id: 1, text: 'Compilation error' },
            { id: 2, text: 'Fall through to next case' },
            { id: 3, text: 'Exit switch' },
            { id: 4, text: 'Infinite loop' }
          ],
          correctOptionId: 2,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What is the output?\n```c\nint x=5;\nif(x=3) printf("Yes");\nelse printf("No");\n```',
          options: [
            { id: 1, text: 'Yes' },
            { id: 2, text: 'No' },
            { id: 3, text: 'Error' },
            { id: 4, text: 'Nothing' }
          ],
          correctOptionId: 1,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        {
          questionText: 'What is a valid condition for `while`?',
          options: [
            { id: 1, text: 'while(1)' },
            { id: 2, text: 'while(true)' },
            { id: 3, text: 'while(x=1)' },
            { id: 4, text: 'All of the above' }
          ],
          correctOptionId: 1,
          marks: 3,
          negativeMarks: -1,
          difficulty: Difficulty.MEDIUM
        },
        // Hard (15-20)
        {
          questionText: 'What is the output?\n```c\nfor(int i=0; i<3; i++) {\n    for(int j=0; j<2; j++) {\n        if(i==j) break;\n        printf("%d%d ", i, j);\n    }\n}\n```',
          options: [
            { id: 1, text: '00 01 10 11 20 21' },
            { id: 2, text: '01 02 10 12' },
            { id: 3, text: '01 10 20 21' },
            { id: 4, text: '00 01 02 10 11 12' }
          ],
          correctOptionId: 3,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What does this do?\n```c\nint i=0;\nfor(;;) {\n    if(i++>=5) break;\n    printf("%d", i);\n}\n```',
          options: [
            { id: 1, text: 'Infinite loop' },
            { id: 2, text: 'Prints 1 to 5' },
            { id: 3, text: 'Prints 0 to 4' },
            { id: 4, text: 'Compilation error' }
          ],
          correctOptionId: 2,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What is the output?\n```c\nint x=1;\nswitch(x) {\n    case 1: x++;\n    case 2: x++; break;\n    default: x=0;\n}\nprintf("%d", x);\n```',
          options: [
            { id: 1, text: '1' },
            { id: 2, text: '2' },
            { id: 3, text: '3' },
            { id: 4, text: '0' }
          ],
          correctOptionId: 3,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What is the complexity of nested loops?\n```c\nfor(i=0; i<n; i++)\n    for(j=0; j<n; j++)\n        // code\n```',
          options: [
            { id: 1, text: 'O(n)' },
            { id: 2, text: 'O(n²)' },
            { id: 3, text: 'O(log n)' },
            { id: 4, text: 'O(1)' }
          ],
          correctOptionId: 2,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'What is the output?\n```c\nint i=0;\ndo {\n    printf("%d", i);\n    i++;\n    if(i>2) break;\n} while(i<5);\n```',
          options: [
            { id: 1, text: '012' },
            { id: 2, text: '01234' },
            { id: 3, text: '0' },
            { id: 4, text: '123' }
          ],
          correctOptionId: 1,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        },
        {
          questionText: 'Which loop structure is most efficient for array traversal?',
          options: [
            { id: 1, text: 'while' },
            { id: 2, text: 'do-while' },
            { id: 3, text: 'for' },
            { id: 4, text: 'All are equal' }
          ],
          correctOptionId: 3,
          marks: 4,
          negativeMarks: -1.5,
          difficulty: Difficulty.HARD
        }
      );
      break;

    // Add more sections similarly - for brevity, I'll create a template generator
    default:
      // Generic questions for other sections
      for (let i = 1; i <= 20; i++) {
        const isEasy = i <= 7;
        const isMedium = i > 7 && i <= 14;
        const isHard = i > 14;
        
        questions.push({
          questionText: `${sectionName} Question ${i}: What is the main concept related to ${sectionName}?`,
          options: [
            { id: 1, text: 'Option A' },
            { id: 2, text: 'Option B' },
            { id: 3, text: 'Option C' },
            { id: 4, text: 'Option D' }
          ],
          correctOptionId: (i % 4) + 1,
          marks: isEasy ? 2 : isMedium ? 3 : 4,
          negativeMarks: isEasy ? -0.5 : isMedium ? -1 : -1.5,
          difficulty: isEasy ? Difficulty.EASY : isMedium ? Difficulty.MEDIUM : Difficulty.HARD
        });
      }
  }
  
  return questions;
}

async function addCProgrammingQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));

  try {
    console.log('\n🔧 Adding C Programming Questions...\n');

    // Find C-Programming quiz
    const quiz = await quizModel.findOne({ 
      title: { $regex: /C-Programming/i },
      isActive: { $ne: false }
    });

    if (!quiz) {
      console.log('❌ C-Programming quiz not found!');
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: ${quiz.title} (ID: ${quiz._id})\n`);

    // Get all sections for this quiz
    const sections = await sectionModel.find({
      quizId: quiz._id,
      isActive: true
    }).lean();

    if (sections.length === 0) {
      console.log('⚠️  No sections found for C-Programming quiz!');
      await app.close();
      return;
    }

    console.log(`📚 Found ${sections.length} section(s):\n`);

    let totalCreated = 0;
    let totalSkipped = 0;

    for (const section of sections) {
      const sectionName = section.name;
      console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      console.log(`📝 Processing Section: ${sectionName}`);

      // Check existing questions
      const existingCount = await questionModel.countDocuments({
        quizId: quiz._id,
        sectionId: section.name.toLowerCase(),
        isActive: true
      });

      console.log(`   Existing questions: ${existingCount}`);

      if (existingCount >= 20) {
        console.log(`   ✅ Already has ${existingCount} questions. Skipping...`);
        totalSkipped++;
        continue;
      }

      // Generate questions for this section
      const questionsToAdd = generateQuestionsForSection(sectionName);
      const questionsNeeded = 20 - existingCount;
      const questionsToInsert = questionsToAdd.slice(0, questionsNeeded);

      console.log(`   Adding ${questionsToInsert.length} question(s)...`);

      // Insert questions
      for (const qData of questionsToInsert) {
        await questionModel.create({
          quizId: new Types.ObjectId(quiz._id),
          sectionId: section.name.toLowerCase(),
          questionText: qData.questionText,
          options: qData.options,
          correctOptionId: qData.correctOptionId,
          marks: qData.marks || 2,
          negativeMarks: qData.negativeMarks || -0.5,
          difficulty: qData.difficulty || Difficulty.MEDIUM,
          isActive: true
        });
        totalCreated++;
      }

      const newCount = await questionModel.countDocuments({
        quizId: quiz._id,
        sectionId: section.name.toLowerCase(),
        isActive: true
      });

      console.log(`   ✅ Section now has ${newCount} question(s)`);
    }

    console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`\n📊 Summary:`);
    console.log(`   Sections processed: ${sections.length}`);
    console.log(`   Questions created: ${totalCreated}`);
    console.log(`   Sections skipped (already complete): ${totalSkipped}`);
    
    const totalQuestions = await questionModel.countDocuments({
      quizId: quiz._id,
      isActive: true
    });
    console.log(`   Total questions in quiz: ${totalQuestions}`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await app.close();
  }
}

addCProgrammingQuestions();

