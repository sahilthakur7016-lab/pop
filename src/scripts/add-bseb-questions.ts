import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import {
  Question,
  QuestionDocument,
  Difficulty,
  QuestionType,
} from '../database/schemas/question.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';

type BsebSectionId = 'hindi' | 'english' | 'maths' | 'science' | 'social science';

interface QuestionTemplate {
  section: BsebSectionId;
  questionText: string;
  options: Array<{ id: number; text: string }>;
  correctOptionId: number;
  marks?: number;
  negativeMarks?: number;
  difficulty?: Difficulty;
}

// --- Dynamic generators so that every section gets 100 different questions ---

function generateEnglishQuestions(count: number): QuestionTemplate[] {
  const templates: QuestionTemplate[] = [];

  for (let i = 0; i < count; i++) {
    const pattern = i % 4;

    if (pattern === 0) {
      // Tense (Present Perfect Continuous) – class 10 grammar
      const subjects = ['He', 'She', 'They', 'Ravi', 'The boy', 'The girl'];
      const verbs = ['study', 'play', 'work', 'read', 'live', 'learn'];
      const subject = subjects[i % subjects.length];
      const verb = verbs[i % verbs.length];
      const year = 2010 + (i % 10);

      // Rotate correct option between 1–4 so pattern is not always option A
      const correctIndex = (i % 4) + 1;
      const options = [
        { id: 1, text: `has been ${verb}ing` },
        { id: 2, text: `have ${verb}ed` },
        { id: 3, text: `${verb}s` },
        { id: 4, text: `is ${verb}ing` },
      ];

      templates.push({
        section: 'english',
        questionText: `Fill in the blank with correct form: ${subject} ____ here since ${year}.`,
        options,
        correctOptionId: options[correctIndex - 1].id,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else if (pattern === 1) {
      // Reported speech
      const options = [
        { id: 1, text: 'He said that he had finished his homework.' },
        { id: 2, text: 'He said that he has finished his homework.' },
        { id: 3, text: 'He said that I had finished my homework.' },
        { id: 4, text: 'He told that he finished his homework.' },
      ];
      const correctIndex = (i % 4) + 1;

      templates.push({
        section: 'english',
        questionText: 'Choose the correct indirect speech: He said, "I have finished my homework."',
        options,
        correctOptionId: options[correctIndex - 1].id,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else if (pattern === 2) {
      // Voice
      const options = [
        { id: 1, text: 'The student was praised by the teacher.' },
        { id: 2, text: 'The teacher was praised by the student.' },
        { id: 3, text: 'The student is praised by the teacher.' },
        { id: 4, text: 'The teacher has praised the student.' },
      ];
      const correctIndex = (i % 4) + 1;

      templates.push({
        section: 'english',
        questionText: 'Change the voice: "The teacher praised the student."',
        options,
        correctOptionId: options[correctIndex - 1].id,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else {
      // Synonym / vocabulary
      const words = ['benevolent', 'brave', 'ancient', 'rapid', 'silent'];
      const synonyms = ['kind', 'courageous', 'old', 'fast', 'quiet'];
      const idx = i % words.length;

      const options = [
        { id: 1, text: synonyms[idx] },
        { id: 2, text: 'sad' },
        { id: 3, text: 'angry' },
        { id: 4, text: 'lazy' },
      ];
      const correctIndex = (i % 4) + 1;

      templates.push({
        section: 'english',
        questionText: `Choose the correct synonym of "${words[idx]}".`,
        options,
        correctOptionId: options[correctIndex - 1].id,
        marks: 1,
        difficulty: Difficulty.EASY,
      });
    }
  }

  return templates;
}

function generateHindiQuestions(count: number): QuestionTemplate[] {
  const templates: QuestionTemplate[] = [];

  for (let i = 0; i < count; i++) {
    const pattern = i % 3;

    if (pattern === 0) {
      // Vilom shabd – class 10 vocab
      const words = ['खुश', 'अमीर', 'उजाला', 'मित्र', 'साहस', 'ज्ञान', 'नीति', 'शक्ति'];
      const antonyms = ['दुखी', 'गरीब', 'अँधेरा', 'शत्रु', 'कायरता', 'अज्ञान', 'अन्याय', 'दुर्बलता'];
      const wIndex = i % words.length;

      templates.push({
        section: 'hindi',
        questionText: `शब्द '${words[wIndex]}' का विलोम (विपरीतार्थक शब्द) चुनिए।`,
        options: [
          { id: 1, text: antonyms[wIndex] },
          { id: 2, text: words[(wIndex + 1) % words.length] },
          { id: 3, text: 'सुंदर' },
          { id: 4, text: 'बड़ा' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.EASY,
      });
    } else if (pattern === 1) {
      // Muhavare
      templates.push({
        section: 'hindi',
        questionText: 'मुहावरे का सही अर्थ चुनिए: "आँखों का तारा"',
        options: [
          { id: 1, text: 'बहुत प्रिय व्यक्ति' },
          { id: 2, text: 'बहुत गुस्से वाला' },
          { id: 3, text: 'बहुत गरीब' },
          { id: 4, text: 'बहुत चालाक' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.EASY,
      });
    } else {
      // Samas
      templates.push({
        section: 'hindi',
        questionText: '“रक्तदान” शब्द में कौन-सा समास है?',
        options: [
          { id: 1, text: 'तत्पुरुष समास' },
          { id: 2, text: 'द्वंद्व समास' },
          { id: 3, text: 'बहुव्रीहि समास' },
          { id: 4, text: 'कर्मधारय समास' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    }
  }

  return templates;
}

function generateMathsQuestions(count: number): QuestionTemplate[] {
  const templates: QuestionTemplate[] = [];

  for (let i = 0; i < count; i++) {
    const pattern = i % 5;

    if (pattern === 0) {
      // Linear equation
      const x = 2 + (i % 8);
      const rhs = 3 * x + 4;
      templates.push({
        section: 'maths',
        questionText: `Solve for x: 3x + 4 = ${rhs}`,
        options: [
          { id: 1, text: String(x) },
          { id: 2, text: String(x - 1) },
          { id: 3, text: String(x + 1) },
          { id: 4, text: String(x + 2) },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else if (pattern === 1) {
      // Percentage
      const base = 100 + 10 * (i % 10);
      const percent = 10 + (i % 5) * 5; // 10,15,20...
      const value = (base * percent) / 100;
      templates.push({
        section: 'maths',
        questionText: `What is ${percent}% of ${base}?`,
        options: [
          { id: 1, text: String(value) },
          { id: 2, text: String(value - 5) },
          { id: 3, text: String(value + 5) },
          { id: 4, text: String(value + 10) },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else if (pattern === 2) {
      // Area of rectangle
      const length = 5 + (i % 15);
      const breadth = 4 + (i % 10);
      const area = length * breadth;
      templates.push({
        section: 'maths',
        questionText: `A rectangle has length ${length} cm and breadth ${breadth} cm. What is its area?`,
        options: [
          { id: 1, text: `${area} cm²` },
          { id: 2, text: `${area + 5} cm²` },
          { id: 3, text: `${area - 5} cm²` },
          { id: 4, text: `${area + 10} cm²` },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.EASY,
      });
    } else if (pattern === 3) {
      // Simple interest
      const p = 1000 + 100 * (i % 10);
      const r = 5 + (i % 5);
      const t = 2 + (i % 3);
      const si = (p * r * t) / 100;
      templates.push({
        section: 'maths',
        questionText: `Find the simple interest on ₹${p} at ${r}% per annum for ${t} years.`,
        options: [
          { id: 1, text: `₹${si}` },
          { id: 2, text: `₹${si - 50}` },
          { id: 3, text: `₹${si + 50}` },
          { id: 4, text: `₹${si + 100}` },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else {
      // Probability (fair die)
      const desired = 1 + (i % 6);
      templates.push({
        section: 'maths',
        questionText: `A fair die is thrown once. What is the probability of getting ${desired}?`,
        options: [
          { id: 1, text: '1/6' },
          { id: 2, text: '1/3' },
          { id: 3, text: '1/2' },
          { id: 4, text: '1/12' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    }
  }

  return templates;
}

function generateScienceQuestions(count: number): QuestionTemplate[] {
  const templates: QuestionTemplate[] = [];

  for (let i = 0; i < count; i++) {
    const pattern = i % 4;

    if (pattern === 0) {
      // Human body organ-function
      const organs = ['heart', 'lungs', 'brain', 'stomach'];
      const functions = ['pumping blood', 'exchange of gases', 'controlling activities', 'digestion of food'];
      const idx = i % organs.length;

      templates.push({
        section: 'science',
        questionText: `Which organ is mainly responsible for ${functions[idx]} in the human body?`,
        options: [
          { id: 1, text: organs[idx] },
          { id: 2, text: organs[(idx + 1) % organs.length] },
          { id: 3, text: organs[(idx + 2) % organs.length] },
          { id: 4, text: organs[(idx + 3) % organs.length] },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.EASY,
      });
    } else if (pattern === 1) {
      // Physics – speed
      const distance = 60 + 10 * (i % 10);
      const time = 2 + (i % 4);
      const speed = distance / time;
      templates.push({
        section: 'science',
        questionText: `A car travels ${distance} km in ${time} hours. What is its speed?`,
        options: [
          { id: 1, text: `${speed} km/h` },
          { id: 2, text: `${speed + 5} km/h` },
          { id: 3, text: `${speed - 5} km/h` },
          { id: 4, text: `${speed + 10} km/h` },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else if (pattern === 2) {
      // Chemistry – symbols
      const elements = ['Sodium', 'Potassium', 'Calcium', 'Iron'];
      const symbols = ['Na', 'K', 'Ca', 'Fe'];
      const idx = i % elements.length;
      templates.push({
        section: 'science',
        questionText: `What is the chemical symbol of ${elements[idx]}?`,
        options: [
          { id: 1, text: symbols[idx] },
          { id: 2, text: 'H' },
          { id: 3, text: 'O' },
          { id: 4, text: 'C' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.EASY,
      });
    } else {
      // Environment – greenhouse gases
      templates.push({
        section: 'science',
        questionText: 'Which gas is mainly responsible for the greenhouse effect?',
        options: [
          { id: 1, text: 'Carbon dioxide' },
          { id: 2, text: 'Oxygen' },
          { id: 3, text: 'Nitrogen' },
          { id: 4, text: 'Helium' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    }
  }

  return templates;
}

function generateSocialScienceQuestions(count: number): QuestionTemplate[] {
  const templates: QuestionTemplate[] = [];

  for (let i = 0; i < count; i++) {
    const pattern = i % 4;

    if (pattern === 0) {
      // Constitution / polity
      templates.push({
        section: 'social science',
        questionText: 'Who is known as the "Father of the Indian Constitution"?',
        options: [
          { id: 1, text: 'Dr. B. R. Ambedkar' },
          { id: 2, text: 'Mahatma Gandhi' },
          { id: 3, text: 'Jawaharlal Nehru' },
          { id: 4, text: 'Sardar Patel' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.EASY,
      });
    } else if (pattern === 1) {
      // Geography – rivers
      templates.push({
        section: 'social science',
        questionText: 'The river Ganga originates from which place?',
        options: [
          { id: 1, text: 'Gangotri' },
          { id: 2, text: 'Sunderbans' },
          { id: 3, text: 'Kanyakumari' },
          { id: 4, text: 'Chennai' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else if (pattern === 2) {
      // Economics – sectors
      templates.push({
        section: 'social science',
        questionText: 'In which sector does a teacher working in a school belong?',
        options: [
          { id: 1, text: 'Tertiary sector' },
          { id: 2, text: 'Primary sector' },
          { id: 3, text: 'Secondary sector' },
          { id: 4, text: 'None of these' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    } else {
      // Government roles – state vs centre
      const states = ['Bihar', 'Uttar Pradesh', 'Maharashtra', 'Gujarat', 'Rajasthan', 'Punjab'];
      const state = states[i % states.length];
      templates.push({
        section: 'social science',
        questionText: `Which level of government mainly makes laws for the state of ${state}?`,
        options: [
          { id: 1, text: 'State government' },
          { id: 2, text: 'Central government only' },
          { id: 3, text: 'Village panchayat only' },
          { id: 4, text: 'International agencies' },
        ],
        correctOptionId: 1,
        marks: 1,
        difficulty: Difficulty.MEDIUM,
      });
    }
  }

  return templates;
}

async function addBsebQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));

  try {
    // Find BSEB quiz
    const bsebQuiz = await quizModel.findOne({ title: /BSEB/i, isActive: true });

    if (!bsebQuiz) {
      console.log('❌ BSEB quiz not found. Please create it first.');
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: ${bsebQuiz.title} (${bsebQuiz._id})`);

    const targetSectionNames: BsebSectionId[] = [
      'hindi',
      'english',
      'maths',
      'science',
      'social science',
    ];

    const sections = await sectionModel.find({
      quizId: bsebQuiz._id,
      name: { $in: targetSectionNames },
      isActive: true,
    });

    if (sections.length === 0) {
      console.log('❌ No sections found for BSEB quiz.');
      await app.close();
      return;
    }

    console.log('\n📚 Sections in BSEB quiz:');
    sections.forEach((s) => {
      console.log(`   - ${s.description || s.name} (${s.name})`);
    });

    // Remove old placeholder questions for this quiz
    const deleted = await questionModel.deleteMany({ quizId: bsebQuiz._id });
    console.log(`\n🧹 Removed ${deleted.deletedCount} existing question(s) for BSEB quiz.`);

    const MAX_QUESTIONS_PER_SECTION = 100;
    let totalAdded = 0;

    for (const section of sections) {
      const sectionId = section.name.toLowerCase() as BsebSectionId;
      let templates: QuestionTemplate[] = [];

      if (sectionId === 'english') {
        templates = generateEnglishQuestions(MAX_QUESTIONS_PER_SECTION);
      } else if (sectionId === 'hindi') {
        templates = generateHindiQuestions(MAX_QUESTIONS_PER_SECTION);
      } else if (sectionId === 'maths') {
        templates = generateMathsQuestions(MAX_QUESTIONS_PER_SECTION);
      } else if (sectionId === 'science') {
        templates = generateScienceQuestions(MAX_QUESTIONS_PER_SECTION);
      } else if (sectionId === 'social science') {
        templates = generateSocialScienceQuestions(MAX_QUESTIONS_PER_SECTION);
      } else {
        console.log(`\n⚠️  No generator defined for section "${section.name}", skipping.`);
        continue;
      }

      console.log(`\n📝 Creating ${MAX_QUESTIONS_PER_SECTION} question(s) for "${section.name}"...`);

      const bulkQuestions = [];
      for (let i = 0; i < templates.length; i++) {
        const base = templates[i];
        bulkQuestions.push({
          quizId: bsebQuiz._id,
          sectionId,
          // Keep question text clean (no Q1/Q2 suffix)
          questionText: base.questionText,
          options: base.options,
          correctOptionId: base.correctOptionId,
          marks: base.marks ?? 1,
          negativeMarks: base.negativeMarks ?? 0,
          difficulty: base.difficulty ?? Difficulty.MEDIUM,
          type: QuestionType.MCQ,
          isActive: true,
        });
      }

      await questionModel.insertMany(bulkQuestions);
      totalAdded += bulkQuestions.length;
      console.log(`   ✅ Added ${bulkQuestions.length} question(s) to "${section.name}".`);
    }

    console.log('\n📊 Summary for BSEB quiz:');
    console.log(`   Total new questions added: ${totalAdded}`);

    const finalTotal = await questionModel.countDocuments({
      quizId: bsebQuiz._id,
      isActive: true,
    });
    console.log(`   Total active questions in BSEB quiz: ${finalTotal}`);

    console.log('\n✅ BSEB question seeding completed.');
  } catch (error: any) {
    console.error('❌ Error while adding BSEB questions:', error.message || error);
    if (error.stack) {
      console.error(error.stack);
    }
  } finally {
    await app.close();
    console.log('\n✅ Database connection closed');
  }
}

addBsebQuestions();


