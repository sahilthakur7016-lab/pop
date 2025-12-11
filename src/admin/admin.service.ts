import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument, QuestionType, Difficulty } from '../database/schemas/question.schema';
import { Attempt, AttemptDocument } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerDocument } from '../database/schemas/attempt-answer.schema';
import { BulkUploadLog, BulkUploadLogDocument, UploadStatus } from '../database/schemas/bulk-upload-log.schema';
import { User, UserDocument, UserRole } from '../database/schemas/user.schema';
import { Payment, PaymentDocument, PaymentStatus } from '../database/schemas/payment.schema';
import { CreateSectionDto } from './dto/create-section.dto';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { GenerateAIQuestionsDto } from './dto/generate-ai-questions.dto';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import * as csv from 'csv-parser';
import * as fs from 'fs';
import * as path from 'path';
import { Readable } from 'stream';

@Injectable()
export class AdminService {
  private openai: OpenAI | null = null;

  constructor(
    @InjectModel(Section.name) private sectionModel: Model<SectionDocument>,
    @InjectModel(Quiz.name) private quizModel: Model<QuizDocument>,
    @InjectModel(Question.name) private questionModel: Model<QuestionDocument>,
    @InjectModel(Attempt.name) private attemptModel: Model<AttemptDocument>,
    @InjectModel(AttemptAnswer.name) private attemptAnswerModel: Model<AttemptAnswerDocument>,
    @InjectModel(BulkUploadLog.name) private bulkUploadLogModel: Model<BulkUploadLogDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private configService: ConfigService,
  ) {
    // Initialize OpenAI client if API key is available
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    }
  }

  // Section Management (Quiz-specific)
  async createSection(createSectionDto: CreateSectionDto) {
    try {
      // Validate quiz exists
      const quiz = await this.quizModel.findById(createSectionDto.quizId);
      if (!quiz) {
        throw new NotFoundException('Quiz not found');
      }

      // Normalize section name (lowercase and trim)
      const sectionNameNormalized = createSectionDto.name.toLowerCase().trim();
      
      if (!sectionNameNormalized) {
        throw new BadRequestException('Section name cannot be empty');
      }

      // Check if section with same name already exists for this quiz (including inactive)
      const existingSection = await this.sectionModel.findOne({
        quizId: new Types.ObjectId(createSectionDto.quizId),
        name: sectionNameNormalized,
      });

      if (existingSection) {
        if (existingSection.isActive) {
          throw new BadRequestException(`Section with name "${createSectionDto.name}" already exists for this quiz`);
        } else {
          // Reactivate the existing inactive section
          existingSection.isActive = true;
          existingSection.description = createSectionDto.description.trim();
          await existingSection.save();
          
          // Update quiz's sections array if not already present
          if (!quiz.sections || !Array.isArray(quiz.sections)) {
            quiz.sections = [];
          }
          if (!quiz.sections.includes(sectionNameNormalized)) {
            quiz.sections.push(sectionNameNormalized);
            await quiz.save();
          }
          
          return existingSection;
        }
      }

      // Create the section
      const section = await this.sectionModel.create({
        quizId: new Types.ObjectId(createSectionDto.quizId),
        name: sectionNameNormalized,
        description: createSectionDto.description.trim(),
        isActive: true,
      });

      // Update quiz's sections array if not already present
      if (!quiz.sections || !Array.isArray(quiz.sections)) {
        quiz.sections = [];
      }
      
      if (!quiz.sections.includes(sectionNameNormalized)) {
        quiz.sections.push(sectionNameNormalized);
        await quiz.save();
      }

      return section;
    } catch (error) {
      // Handle duplicate key error (unique index violation)
      if (error.code === 11000 || error.codeName === 'DuplicateKey') {
        throw new BadRequestException(`Section with name "${createSectionDto.name}" already exists for this quiz`);
      }
      // Re-throw other known exceptions
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      // Log unexpected errors
      console.error('Error creating section:', error);
      throw new BadRequestException(`Failed to create section: ${error.message || 'Unknown error'}`);
    }
  }

  async getAllSections(quizId?: string) {
    const query: any = { isActive: true };
    if (quizId) {
      query.quizId = new Types.ObjectId(quizId);
    }
    const sections = await this.sectionModel.find(query).populate('quizId', 'title _id').sort({ createdAt: -1 }).lean();
    // Ensure quizId is properly formatted for JSON response
    return sections.map((section: any) => ({
      ...section,
      quizId: section.quizId ? {
        _id: section.quizId._id ? String(section.quizId._id) : section.quizId,
        title: section.quizId.title || null
      } : null
    }));
  }

  async getQuizSections(quizId: string) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }
    const sections = await this.sectionModel.find({
      quizId: new Types.ObjectId(quizId),
      isActive: true,
    }).sort({ createdAt: 1 }).lean();

    // Add question count for each section
    const sectionsWithCounts = await Promise.all(
      sections.map(async (section) => {
        const questionCount = await this.questionModel.countDocuments({
          quizId: new Types.ObjectId(quizId),
          sectionId: section.name,
          isActive: true,
        });
        return {
          ...section,
          questionCount,
        };
      })
    );

    return sectionsWithCounts;
  }

  async updateSection(sectionId: string, updateData: { name?: string; description?: string }) {
    const section = await this.sectionModel.findById(sectionId);
    if (!section) {
      throw new NotFoundException('Section not found');
    }

    if (!section.isActive) {
      throw new BadRequestException('Cannot update a deleted section');
    }

    // Check if name is being changed and if it conflicts with existing section
    if (updateData.name && updateData.name.toLowerCase() !== section.name) {
      const existingSection = await this.sectionModel.findOne({
        quizId: section.quizId,
        name: updateData.name.toLowerCase(),
        isActive: true,
        _id: { $ne: sectionId },
      });

      if (existingSection) {
        throw new BadRequestException(`Section with name "${updateData.name}" already exists for this quiz`);
      }

      // Update questions' sectionId if name is changed
      await this.questionModel.updateMany(
        { quizId: section.quizId, sectionId: section.name },
        { $set: { sectionId: updateData.name.toLowerCase() } }
      );

      // Update quiz's sections array
      const quiz = await this.quizModel.findById(section.quizId);
      if (quiz) {
        const index = quiz.sections.indexOf(section.name);
        if (index !== -1) {
          quiz.sections[index] = updateData.name.toLowerCase();
          await quiz.save();
        }
      }
    }

    // Update section
    if (updateData.name) {
      section.name = updateData.name.toLowerCase();
    }
    if (updateData.description) {
      section.description = updateData.description;
    }

    await section.save();
    return section;
  }

  async deleteSection(sectionId: string) {
    const section = await this.sectionModel.findById(sectionId);
    if (!section) {
      throw new NotFoundException('Section not found');
    }

    if (!section.isActive) {
      throw new BadRequestException('Section is already deleted');
    }

    // Check if section has questions
    const questionCount = await this.questionModel.countDocuments({
      quizId: section.quizId,
      sectionId: section.name,
      isActive: true,
    });

    if (questionCount > 0) {
      throw new BadRequestException(
        `Cannot delete section "${section.name}" because it has ${questionCount} question(s). Please delete or move the questions first.`
      );
    }

    // Remove section name from quiz's sections array
    const quiz = await this.quizModel.findById(section.quizId);
    if (quiz) {
      quiz.sections = quiz.sections.filter(s => s !== section.name);
      await quiz.save();
    }

    // Soft delete the section
    section.isActive = false;
    await section.save();

    return { message: 'Section deleted successfully', sectionId: section._id };
  }

  // Quiz Management
  async getAllQuizzes() {
    const quizzes = await this.quizModel
      .find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    return quizzes;
  }

  async createQuiz(createQuizDto: CreateQuizDto, userId: string) {
    // Validate end time is after start time
    const startTime = new Date(createQuizDto.startTime);
    const endTime = new Date(createQuizDto.endTime);
    
    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time');
    }

    // Sections are now optional and will be created separately per quiz
    // Duration and totalMarks are optional - they are calculated dynamically
    const quiz = await this.quizModel.create({
      title: createQuizDto.title,
      description: createQuizDto.description,
      duration: createQuizDto.duration || 0, // Default to 0, calculated dynamically
      totalMarks: createQuizDto.totalMarks || 0, // Default to 0, calculated dynamically
      startTime,
      endTime,
      sections: createQuizDto.sections?.map((s) => s.toLowerCase()) || [],
      createdBy: new Types.ObjectId(userId),
    });

    return quiz;
  }

  async updateQuiz(quizId: string, updateData: Partial<CreateQuizDto>, adminId: string, userRole?: string) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Superadmin can update any quiz, regular admin can only update their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only update quizzes you created');
    }

    // Validate sections if provided
    if (updateData.sections && updateData.sections.length > 0) {
      const normalizedSections = updateData.sections.map((s) => s.toLowerCase());
      
      // Check which sections exist in the database
      const dbSections = await this.sectionModel.find({
        name: { $in: normalizedSections },
        isActive: true,
      });
      
      const dbSectionNames = new Set(dbSections.map(s => s.name.toLowerCase()));
      
      // Check which sections are already in the quiz (allow these even if not in DB)
      const existingQuizSections = new Set((quiz.sections || []).map(s => s.toLowerCase()));
      
      // Validate: each section must either exist in DB OR be already in the quiz
      const invalidSections = normalizedSections.filter(
        section => !dbSectionNames.has(section) && !existingQuizSections.has(section)
      );
      
      if (invalidSections.length > 0) {
        throw new BadRequestException(
          `One or more sections are invalid: ${invalidSections.join(', ')}. Please ensure sections exist in the Sections page or are already part of this quiz.`
        );
      }
    }

    // Validate end time is after start time
    const startTime = updateData.startTime ? new Date(updateData.startTime) : quiz.startTime;
    const endTime = updateData.endTime ? new Date(updateData.endTime) : quiz.endTime;
    
    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time');
    }

    // Update quiz fields
    if (updateData.title) quiz.title = updateData.title;
    if (updateData.description !== undefined) quiz.description = updateData.description;
    // Duration and totalMarks are calculated dynamically (3 min per question, 5 marks per question), so we don't update them
    if (updateData.startTime) quiz.startTime = startTime;
    if (updateData.endTime) quiz.endTime = endTime;
    if (updateData.sections) quiz.sections = updateData.sections.map((s) => s.toLowerCase());

    await quiz.save();

    return quiz;
  }

  async getQuizById(quizId: string) {
    const quiz = await this.quizModel
      .findById(quizId)
      .populate('createdBy', 'name email')
      .lean();

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Get questions count per section
    const questions = await this.questionModel.find({ quizId: new Types.ObjectId(quizId) });
    const sectionWiseCount = {};

    questions.forEach((q) => {
      sectionWiseCount[q.sectionId] = (sectionWiseCount[q.sectionId] || 0) + 1;
    });

    // If quiz has no sections but has questions, derive sections from questions
    let sections = quiz.sections || [];
    if (!sections || sections.length === 0) {
      const uniqueSections = new Set<string>();
      questions.forEach((q) => {
        if (q.sectionId) {
          uniqueSections.add(q.sectionId.toLowerCase());
        }
      });
      sections = Array.from(uniqueSections);
      console.log(`[getQuizById] Quiz "${quiz.title}" has no sections in DB, derived from questions:`, sections);
      
      // Update quiz in database with derived sections (using findByIdAndUpdate to return updated doc)
      if (sections.length > 0) {
        const updatedQuiz = await this.quizModel.findByIdAndUpdate(
          quizId, 
          { sections },
          { new: true }
        ).lean();
        if (updatedQuiz) {
          sections = updatedQuiz.sections || sections;
          console.log(`[getQuizById] Updated quiz "${quiz.title}" with sections:`, sections);
        }
      }
    }

    return {
      ...quiz,
      sections, // Use derived sections if original was empty
      sectionWiseQuestionCount: sectionWiseCount,
      totalQuestions: questions.length,
    };
  }

  async publishQuiz(quizId: string) {
    const quiz = await this.quizModel.findByIdAndUpdate(
      quizId,
      { isPublished: true },
      { new: true },
    );

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return quiz;
  }

  async deleteQuiz(quizId: string, adminId: string, userRole?: string) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Superadmin can delete any quiz, regular admin can only delete their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only delete quizzes you created');
    }

    // Soft delete - set isActive to false (allow delete even if attempts exist)
    const updated = await this.quizModel.findByIdAndUpdate(
      quizId,
      { isActive: false },
      { new: true }
    );

    if (!updated) {
      throw new NotFoundException('Failed to delete quiz');
    }

    return {
      message: 'Quiz deleted successfully',
      quizId: updated._id.toString(),
    };
  }

  // Question Management
  async createQuestion(createQuestionDto: CreateQuestionDto) {
    // Validate quiz exists
    const quiz = await this.quizModel.findById(createQuestionDto.quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found. Please check the quiz ID.');
    }

    // Validate section is part of quiz
    const sectionIdLower = createQuestionDto.sectionId.toLowerCase();
    
    // If quiz has no sections, allow any section and auto-add it to quiz
    if (!quiz.sections || quiz.sections.length === 0) {
      // Add this section to quiz
      quiz.sections = [sectionIdLower];
      await quiz.save();
      console.log(`[createQuestion] Quiz "${quiz.title}" had no sections, added section: ${sectionIdLower}`);
    } else if (!quiz.sections.includes(sectionIdLower)) {
      throw new BadRequestException(
        `Section "${createQuestionDto.sectionId}" is not part of this quiz. Available sections: ${quiz.sections.join(', ')}`
      );
    }

    // Validate options array
    if (!createQuestionDto.options || createQuestionDto.options.length < 2) {
      throw new BadRequestException('At least 2 options are required');
    }

    if (createQuestionDto.options.length > 6) {
      throw new BadRequestException('Maximum 6 options allowed');
    }

    // Validate option IDs are unique
    const optionIds = createQuestionDto.options.map(opt => opt.id);
    const uniqueOptionIds = new Set(optionIds);
    if (optionIds.length !== uniqueOptionIds.size) {
      throw new BadRequestException('Option IDs must be unique');
    }

    // Validate correct option exists
    const correctOption = createQuestionDto.options.find(
      (opt) => opt.id === createQuestionDto.correctOptionId,
    );
    if (!correctOption) {
      throw new BadRequestException(
        `Correct option ID ${createQuestionDto.correctOptionId} does not exist in options. Available option IDs: ${optionIds.join(', ')}`
      );
    }

    // Validate marks
    if (createQuestionDto.marks < 0) {
      throw new BadRequestException('Marks cannot be negative');
    }

    // Set defaults if not provided
    const questionData = {
      ...createQuestionDto,
      quizId: new Types.ObjectId(createQuestionDto.quizId),
      sectionId: sectionIdLower,
      difficulty: createQuestionDto.difficulty || 'medium',
      type: createQuestionDto.type || 'mcq',
      negativeMarks: createQuestionDto.negativeMarks ?? 0,
      isActive: true,
    };

    const question = await this.questionModel.create(questionData);

    return question;
  }

  async getQuestionsByQuiz(quizId: string) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Get all questions including inactive ones (for admin view)
    const questions = await this.questionModel
      .find({ quizId: new Types.ObjectId(quizId) })
      .sort({ sectionId: 1, createdAt: 1 })
      .lean();

    // Group by section
    const questionsBySection = {};
    questions.forEach((q) => {
      if (!questionsBySection[q.sectionId]) {
        questionsBySection[q.sectionId] = [];
      }
      questionsBySection[q.sectionId].push(q);
    });

    return {
      quizId: quiz._id.toString(),
      quizTitle: quiz.title,
      totalQuestions: questions.length,
      activeQuestions: questions.filter(q => q.isActive !== false).length,
      questionsBySection,
    };
  }

  async getQuestionById(questionId: string) {
    const question = await this.questionModel.findById(questionId);
    if (!question) {
      throw new NotFoundException('Question not found');
    }
    return question;
  }

  async updateQuestion(questionId: string, updateData: Partial<CreateQuestionDto>) {
    const question = await this.questionModel.findById(questionId);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    // If updating quiz or section, validate
    if (updateData.quizId || updateData.sectionId) {
      const quizId = updateData.quizId || question.quizId.toString();
      const quiz = await this.quizModel.findById(quizId);
      if (!quiz) {
        throw new NotFoundException('Quiz not found');
      }

      const sectionId = (updateData.sectionId || question.sectionId).toLowerCase();
      if (!quiz.sections.includes(sectionId)) {
        throw new BadRequestException(`Section "${sectionId}" is not part of this quiz`);
      }
    }

    // If updating options, validate
    if (updateData.options) {
      if (updateData.options.length < 2) {
        throw new BadRequestException('At least 2 options are required');
      }

      const optionIds = updateData.options.map(opt => opt.id);
      const uniqueOptionIds = new Set(optionIds);
      if (optionIds.length !== uniqueOptionIds.size) {
        throw new BadRequestException('Option IDs must be unique');
      }

      if (updateData.correctOptionId) {
        const correctOption = updateData.options.find(
          (opt) => opt.id === updateData.correctOptionId,
        );
        if (!correctOption) {
          throw new BadRequestException('Correct option ID does not exist in options');
        }
      }
    }

    const updatedQuestion = await this.questionModel.findByIdAndUpdate(
      questionId,
      {
        ...updateData,
        sectionId: updateData.sectionId?.toLowerCase() || question.sectionId,
        quizId: updateData.quizId ? new Types.ObjectId(updateData.quizId) : question.quizId,
      },
      { new: true },
    );

    return updatedQuestion;
  }

  async deleteQuestion(questionId: string) {
    const question = await this.questionModel.findById(questionId);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    // Soft delete - set isActive to false
    const updated = await this.questionModel.findByIdAndUpdate(
      questionId, 
      { isActive: false },
      { new: true }
    );

    if (!updated) {
      throw new NotFoundException('Failed to delete question');
    }

    return { 
      message: 'Question deleted successfully',
      questionId: updated._id.toString()
    };
  }

  async generateAIQuestions(dto: GenerateAIQuestionsDto, adminId: string, userRole?: string) {
    // Check if OpenAI is configured
    if (!this.openai) {
      throw new BadRequestException('OpenAI API key is not configured. Please set OPENAI_API_KEY in environment variables.');
    }

    // Validate quiz exists
    const quiz = await this.quizModel.findById(dto.quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Superadmin can generate questions for any quiz, regular admin can only generate for their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only generate questions for quizzes you created');
    }

    // Validate section is part of quiz
    const sectionIdLower = dto.sectionId.toLowerCase();
    
    // If quiz has no sections, derive from questions or allow and auto-add
    if (!quiz.sections || quiz.sections.length === 0) {
      // Try to derive sections from existing questions
      const questions = await this.questionModel.find({ quizId: new Types.ObjectId(dto.quizId) });
      const uniqueSections = new Set<string>();
      questions.forEach((q) => {
        if (q.sectionId) uniqueSections.add(q.sectionId.toLowerCase());
      });
      
      if (uniqueSections.size > 0) {
        // Update quiz with derived sections
        quiz.sections = Array.from(uniqueSections);
        await quiz.save();
        console.log(`[generateAIQuestions] Quiz "${quiz.title}" had no sections, derived from questions:`, quiz.sections);
      } else {
        // No questions exist, add the requested section to quiz
        quiz.sections = [sectionIdLower];
        await quiz.save();
        console.log(`[generateAIQuestions] Quiz "${quiz.title}" had no sections, added section: ${sectionIdLower}`);
      }
    }
    
    // Now validate section is part of quiz (after auto-adding if needed)
    if (!quiz.sections.includes(sectionIdLower)) {
      throw new BadRequestException(
        `Section "${dto.sectionId}" is not part of this quiz. Available sections: ${quiz.sections.join(', ')}`
      );
    }

    const questionCount = dto.questionCount || 10;
    const difficulty = dto.difficulty || 'medium';

    // Create prompt for OpenAI
    const prompt = `Generate exactly ${questionCount} multiple-choice questions (MCQ) on the topic: "${dto.topic}".

Requirements:
- Difficulty level: ${difficulty}
- Each question must have exactly 4 options (A, B, C, D)
- One option must be clearly correct
- Questions should be educational and test understanding
- Format each question as JSON in this exact structure:

[
  {
    "questionText": "Question text here?",
    "options": [
      { "id": 1, "text": "Option A text" },
      { "id": 2, "text": "Option B text" },
      { "id": 3, "text": "Option C text" },
      { "id": 4, "text": "Option D text" }
    ],
    "correctOptionId": 2
  }
]

Return ONLY a valid JSON array, no additional text or markdown formatting.`;

    try {
      // Call OpenAI API
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert quiz question generator. Always return valid JSON arrays only, no markdown, no code blocks, just pure JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      });

      const responseText = completion.choices[0]?.message?.content?.trim() || '';
      
      // Parse JSON response (remove markdown code blocks if present)
      let jsonText = responseText;
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/```\n?/g, '');
      }

      const generatedQuestions = JSON.parse(jsonText);

      if (!Array.isArray(generatedQuestions)) {
        throw new BadRequestException('Invalid response format from AI');
      }

      // Validate and create questions
      const createdQuestions = [];
      const errors = [];

      for (let i = 0; i < generatedQuestions.length; i++) {
        const q = generatedQuestions[i];
        try {
          // Validate question structure
          if (!q.questionText || !q.options || !Array.isArray(q.options) || !q.correctOptionId) {
            errors.push(`Question ${i + 1}: Invalid structure`);
            continue;
          }

          if (q.options.length !== 4) {
            errors.push(`Question ${i + 1}: Must have exactly 4 options`);
            continue;
          }

          // Validate option IDs
          const optionIds = q.options.map((opt: any) => opt.id);
          if (!optionIds.includes(1) || !optionIds.includes(2) || !optionIds.includes(3) || !optionIds.includes(4)) {
            errors.push(`Question ${i + 1}: Options must have IDs 1, 2, 3, 4`);
            continue;
          }

          // Validate correct option exists
          if (!optionIds.includes(q.correctOptionId)) {
            errors.push(`Question ${i + 1}: Correct option ID not found in options`);
            continue;
          }

          // Create question
          const questionData: CreateQuestionDto = {
            quizId: dto.quizId,
            sectionId: sectionIdLower,
            questionText: q.questionText.trim(),
            options: q.options.map((opt: any) => ({
              id: opt.id,
              text: opt.text.trim(),
            })),
            correctOptionId: q.correctOptionId,
            difficulty: difficulty as Difficulty,
            marks: 1,
            negativeMarks: 0.25,
            type: QuestionType.MCQ,
          };

          const created = await this.createQuestion(questionData);
          createdQuestions.push(created);
        } catch (error: any) {
          errors.push(`Question ${i + 1}: ${error.message}`);
        }
      }

      return {
        message: `Successfully generated ${createdQuestions.length} out of ${questionCount} questions`,
        created: createdQuestions.length,
        requested: questionCount,
        errors: errors.length > 0 ? errors : undefined,
        questions: createdQuestions,
      };
    } catch (error: any) {
      console.error('OpenAI API Error:', error);
      if (error.message?.includes('JSON')) {
        throw new BadRequestException('Failed to parse AI response. Please try again.');
      }
      throw new BadRequestException(`Failed to generate questions: ${error.message || 'Unknown error'}`);
    }
  }

  async getQuizAttempts(quizId: string, adminId: string, userRole?: string) {
    // Verify quiz exists
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Superadmin can view attempts for any quiz, regular admin can only view their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only view attempts for quizzes you created');
    }

    // Get all submitted attempts for this quiz (admin can see all attempts, not just approved)
    const allAttempts = await this.attemptModel
      .find({ 
        quizId: new Types.ObjectId(quizId),
        status: { $in: ['submitted', 'auto_submitted'] } // Only show submitted attempts
      })
      .populate('studentId', 'name email')
      .sort({ submitTime: -1, createdAt: -1 })
      .lean();

    // Group attempts by student ID
    const attemptsByStudent = new Map<string, any[]>();
    allAttempts.forEach((attempt: any) => {
      const studentId = attempt.studentId._id?.toString() || attempt.studentId.toString();
      if (!attemptsByStudent.has(studentId)) {
        attemptsByStudent.set(studentId, []);
      }
      attemptsByStudent.get(studentId)!.push(attempt);
    });

    // For each student, get only last 2 attempts (already sorted by submitTime desc)
    const lastTwoAttempts: any[] = [];
    attemptsByStudent.forEach((studentAttempts) => {
      // Take only last 2 attempts (they're already sorted by submitTime desc)
      const lastTwo = studentAttempts.slice(0, 2);
      lastTwoAttempts.push(...lastTwo);
    });

    // Sort all attempts by submitTime (latest first) for display
    const sortedAttempts = lastTwoAttempts.sort((a, b) => {
      const timeA = a.submitTime ? new Date(a.submitTime).getTime() : new Date(a.startTime || a.createdAt).getTime();
      const timeB = b.submitTime ? new Date(b.submitTime).getTime() : new Date(b.startTime || b.createdAt).getTime();
      return timeB - timeA; // Descending order
    });

    return sortedAttempts.map((attempt: any) => ({
      attemptId: attempt._id.toString(),
      student: {
        id: attempt.studentId._id?.toString() || attempt.studentId.toString(),
        name: attempt.studentId?.name || 'Unknown',
        email: attempt.studentId?.email || 'Unknown',
      },
      quizTitle: quiz.title || 'Unknown Quiz',
      startTime: attempt.startTime,
      submitTime: attempt.submitTime,
      status: attempt.status,
      score: attempt.score || 0,
      totalCorrect: attempt.totalCorrect || 0,
      totalWrong: attempt.totalWrong || 0,
      totalNotAttempted: attempt.totalNotAttempted || 0,
      isEvaluated: attempt.isEvaluated || false,
      isResultAllowed: attempt.isResultAllowed || false,
    }));
  }

  async approveResult(attemptId: string, adminId: string, userRole?: string) {
    const attempt = await this.attemptModel.findById(attemptId).populate('quizId');
    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    const quiz = attempt.quizId as any;
    // Superadmin can approve results for any quiz, regular admin can only approve their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only approve results for quizzes you created');
    }

    attempt.isResultAllowed = true;
    await attempt.save();

    return {
      message: 'Result approved successfully. Student can now view their result.',
      attemptId: attempt._id.toString(),
    };
  }

  async getAllQuizzesByAdmin(adminId: string, userRole?: string) {
    // If superadmin, return all quizzes from all admins
    if (userRole === UserRole.SUPERADMIN) {
      const quizzes = await this.quizModel
        .find({ 
          isActive: { $ne: false } // Show all quizzes except explicitly deleted ones
        })
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .lean();
      // Log sections for debugging
      quizzes.forEach((quiz: any) => {
        console.log(`[getAllQuizzesByAdmin] Quiz "${quiz.title}" - Sections:`, quiz.sections, `Type: ${typeof quiz.sections}`, `Is Array: ${Array.isArray(quiz.sections)}`);
      });
      return quizzes;
    }
    
    // Regular admin - only their own quizzes
    const quizzes = await this.quizModel
      .find({ 
        createdBy: new Types.ObjectId(adminId),
        isActive: { $ne: false } // Show all quizzes except explicitly deleted ones
      })
      .sort({ createdAt: -1 })
      .lean();
    // Log sections for debugging
    quizzes.forEach((quiz: any) => {
      console.log(`[getAllQuizzesByAdmin] Quiz "${quiz.title}" - Sections:`, quiz.sections, `Type: ${typeof quiz.sections}`, `Is Array: ${Array.isArray(quiz.sections)}`);
    });
    return quizzes;
  }

  async bulkUploadQuestions(file: Express.Multer.File, quizId: string, userId: string) {
    // Validate quiz exists
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Create upload log
    const uploadLog = await this.bulkUploadLogModel.create({
      uploadedBy: new Types.ObjectId(userId),
      quizId: new Types.ObjectId(quizId),
      fileName: file.originalname,
      filePath: file.path,
      status: UploadStatus.PROCESSING,
    });

    try {
      const results = [];
      const errors = [];
      let successCount = 0;
      let failedCount = 0;

      // Read and parse CSV
      const filePath = path.join(process.cwd(), file.path);
      const stream = fs.createReadStream(filePath);
      let rowNumber = 0;

      await new Promise<void>((resolve, reject) => {
        stream
          .pipe(csv())
          .on('data', async (row: any) => {
            rowNumber++;
            try {
              // Parse CSV row to question format
              const questionData = this.parseCSVRow(row, quizId);
              const question = await this.createQuestion(questionData);
              results.push(question);
              successCount++;
            } catch (error: any) {
              errors.push(`Row ${rowNumber}: ${error.message}`);
              failedCount++;
            }
          })
          .on('end', () => {
            resolve();
          })
          .on('error', (error) => {
            reject(error);
          });
      });

      // Update upload log
      await this.bulkUploadLogModel.findByIdAndUpdate(uploadLog._id, {
        status: UploadStatus.COMPLETED,
        totalRecords: successCount + failedCount,
        successCount,
        failedCount,
        errors,
      });

      // Clean up file
      fs.unlinkSync(filePath);

      return {
        message: 'Bulk upload completed',
        successCount,
        failedCount,
        errors: errors.slice(0, 10), // Return first 10 errors
      };
    } catch (error) {
      await this.bulkUploadLogModel.findByIdAndUpdate(uploadLog._id, {
        status: UploadStatus.FAILED,
        errors: [error.message],
      });
      throw new BadRequestException(`Bulk upload failed: ${error.message}`);
    }
  }

  private parseCSVRow(row: Record<string, any>, quizId: string): CreateQuestionDto {
    // Expected CSV format:
    // sectionId,questionText,option1,option2,option3,option4,correctOption,marks,negativeMarks,difficulty,type
    const options = [];
    let optionId = 1;

    for (let i = 1; i <= 4; i++) {
      const optionText = row[`option${i}`] || row[`option_${i}`];
      if (optionText) {
        options.push({ id: optionId, text: optionText });
        optionId++;
      }
    }

    return {
      quizId,
      sectionId: row.sectionId || row.section,
      questionText: row.questionText || row.question,
      questionImage: row.questionImage || null,
      options,
      correctOptionId: parseInt(row.correctOption || row.correct, 10),
      marks: parseFloat(row.marks || 1),
      negativeMarks: parseFloat(row.negativeMarks || 0),
      difficulty: (row.difficulty as any) || 'medium',
      type: (row.type as any) || 'mcq',
    };
  }

  // Get all students (for admin to select which students to allow)
  async getAllStudents() {
    const students = await this.userModel
      .find({ role: UserRole.STUDENT, isActive: true })
      .select('_id name email')
      .sort({ name: 1 })
      .lean();
    return students;
  }

  // Get allowed students for a quiz
  async getAllowedStudents(quizId: string, adminId: string, userRole?: string) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Superadmin can manage students for any quiz, regular admin can only manage their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only manage students for quizzes you created');
    }

    if (!quiz.allowedStudents || quiz.allowedStudents.length === 0) {
      return {
        quizId: quiz._id.toString(),
        quizTitle: quiz.title,
        allowedStudents: [],
        isOpenToAll: true,
      };
    }

    const students = await this.userModel
      .find({ _id: { $in: quiz.allowedStudents }, isActive: true })
      .select('_id name email')
      .lean();

    return {
      quizId: quiz._id.toString(),
      quizTitle: quiz.title,
      allowedStudents: students,
      isOpenToAll: false,
    };
  }

  // Add students to allowed list for a quiz
  async addAllowedStudents(quizId: string, studentIds: string[], adminId: string, userRole?: string) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Superadmin can manage students for any quiz, regular admin can only manage their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only manage students for quizzes you created');
    }

    // Validate that all studentIds are valid students
    const studentObjectIds = studentIds.map((id) => new Types.ObjectId(id));
    const validStudents = await this.userModel.find({
      _id: { $in: studentObjectIds },
      role: UserRole.STUDENT,
      isActive: true,
    });

    if (validStudents.length !== studentIds.length) {
      throw new BadRequestException('Some student IDs are invalid or not active students');
    }

    // Add students to allowed list (avoid duplicates)
    const currentAllowed = quiz.allowedStudents || [];
    const currentAllowedIds = new Set(currentAllowed.map((id) => id.toString()));
    
    // Add new student IDs that aren't already in the list
    const newStudentIds = studentObjectIds.filter(
      (id) => !currentAllowedIds.has(id.toString())
    );
    
    quiz.allowedStudents = [...currentAllowed, ...newStudentIds];
    await quiz.save();

    // Verify the save
    const savedQuiz = await this.quizModel.findById(quizId);
    console.log(`[addAllowedStudents] Quiz "${quiz.title}" updated:`);
    console.log(`  - Allowed Students Count: ${savedQuiz?.allowedStudents?.length || 0}`);
    console.log(`  - Allowed Student IDs: ${savedQuiz?.allowedStudents?.map((id: any) => id.toString()).join(', ') || 'none'}`);

    return {
      message: 'Students added successfully',
      quizId: quiz._id.toString(),
      allowedCount: quiz.allowedStudents.length,
    };
  }

  // Remove students from allowed list for a quiz
  async removeAllowedStudents(quizId: string, studentIds: string[], adminId: string, userRole?: string) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Superadmin can manage students for any quiz, regular admin can only manage their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only manage students for quizzes you created');
    }

    // Remove students from allowed list
    const currentAllowed = quiz.allowedStudents || [];
    const studentIdSet = new Set(studentIds);
    quiz.allowedStudents = currentAllowed.filter(
      (id) => !studentIdSet.has(id.toString())
    );
    await quiz.save();

    return {
      message: 'Students removed successfully',
      quizId: quiz._id.toString(),
      allowedCount: quiz.allowedStudents.length,
    };
  }

  // Make quiz open to all students (clear allowed list)
  async makeQuizOpenToAll(quizId: string, adminId: string, userRole?: string) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Superadmin can manage students for any quiz, regular admin can only manage their own
    if (userRole !== UserRole.SUPERADMIN && quiz.createdBy.toString() !== adminId) {
      throw new ForbiddenException('You can only manage students for quizzes you created');
    }

    quiz.allowedStudents = [];
    await quiz.save();

    return {
      message: 'Quiz is now open to all students',
      quizId: quiz._id.toString(),
    };
  }

  // Superadmin: Delete admin and all their data
  async deleteAdmin(adminId: string, superadminId: string) {
    // Verify the admin exists and is not a superadmin
    const admin = await this.userModel.findById(adminId);
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    if (admin.role === UserRole.SUPERADMIN) {
      throw new BadRequestException('Cannot delete superadmin');
    }

    if (admin.role !== UserRole.ADMIN) {
      throw new BadRequestException('User is not an admin');
    }

    // Get all quizzes created by this admin
    const quizzes = await this.quizModel.find({
      createdBy: new Types.ObjectId(adminId),
    });

    const quizIds = quizzes.map((q) => q._id);

    // Delete all questions created by this admin (for their quizzes)
    await this.questionModel.deleteMany({
      quizId: { $in: quizIds },
    });

    // Get all attempt IDs for these quizzes
    const attempts = await this.attemptModel.find({
      quizId: { $in: quizIds },
    }).select('_id').lean();

    const attemptIds = attempts.map((a) => a._id);

    // Delete all attempt answers for these attempts
    await this.attemptAnswerModel.deleteMany({
      attemptId: { $in: attemptIds },
    });

    // Delete all attempts for quizzes created by this admin
    await this.attemptModel.deleteMany({
      quizId: { $in: quizIds },
    });

    // Delete all quizzes created by this admin
    await this.quizModel.deleteMany({
      createdBy: new Types.ObjectId(adminId),
    });

    // Delete bulk upload logs by this admin
    await this.bulkUploadLogModel.deleteMany({
      uploadedBy: new Types.ObjectId(adminId),
    });

    // Finally, delete the admin user
    await this.userModel.findByIdAndDelete(adminId);

    return {
      message: 'Admin and all their data deleted successfully',
      deletedAdmin: {
        id: adminId,
        name: admin.name,
        email: admin.email,
      },
      deletedQuizzes: quizzes.length,
    };
  }

  // Superadmin: Get all admins
  async getAllAdmins() {
    const admins = await this.userModel
      .find({ role: UserRole.ADMIN, isActive: true })
      .select('_id name email createdAt')
      .sort({ createdAt: -1 })
      .lean();

    // Get quiz count for each admin
    const adminsWithStats = await Promise.all(
      admins.map(async (admin) => {
        const quizCount = await this.quizModel.countDocuments({
          createdBy: new Types.ObjectId(admin._id),
          isActive: true,
        });

        return {
          ...admin,
          quizCount,
        };
      }),
    );

    return adminsWithStats;
  }

  async getAllUsers() {
    const users = await this.userModel
      .find({ isActive: true })
      .select('_id name email role createdAt')
      .sort({ createdAt: -1 })
      .lean();

    const usersWithCounts = await Promise.all(
      users.map(async (user) => {
        let quizCount = 0;
        let attemptCount = 0;

        if (user.role === UserRole.ADMIN) {
          quizCount = await this.quizModel.countDocuments({ createdBy: user._id, isActive: true });
        } else if (user.role === UserRole.STUDENT) {
          attemptCount = await this.attemptModel.countDocuments({ studentId: user._id });
        }

        return {
          ...user,
          quizCount,
          attemptCount,
        };
      })
    );

    return usersWithCounts;
  }

  async deleteUser(userId: string, superadminId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const superadminObjectId = new Types.ObjectId(superadminId);

    // Prevent deleting self
    if (userObjectId.toString() === superadminObjectId.toString()) {
      throw new BadRequestException('Cannot delete yourself');
    }

    const user = await this.userModel.findById(userObjectId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent deleting superadmin
    if (user.role === UserRole.SUPERADMIN) {
      throw new BadRequestException('Cannot delete superadmin');
    }

    // If user is an admin, delete all their data (same as deleteAdmin)
    if (user.role === UserRole.ADMIN) {
      return this.deleteAdmin(userId, superadminId);
    }

    // If user is a student, delete all their attempts and attempt answers
    if (user.role === UserRole.STUDENT) {
      const studentAttempts = await this.attemptModel.find({ studentId: userObjectId }).select('_id');
      const attemptIds = studentAttempts.map(a => a._id);

      if (attemptIds.length > 0) {
        // Delete all attempt answers for these attempts
        await this.attemptAnswerModel.deleteMany({ attemptId: { $in: attemptIds } });
        // Delete all attempts
        await this.attemptModel.deleteMany({ studentId: userObjectId });
      }

      // Delete the student user
      await this.userModel.findByIdAndDelete(userObjectId);

      return { message: 'Student and all associated data deleted successfully', userId };
    }

    // For any other role, just delete the user
    await this.userModel.findByIdAndDelete(userObjectId);
    return { message: 'User deleted successfully', userId };
  }

  // Get leaderboard - all students ranked by score and attempt time
  async getLeaderboard(adminId: string, userRole?: string) {
    // Get all submitted attempts that are evaluated and result allowed
    const attempts = await this.attemptModel
      .find({
        status: { $in: ['submitted', 'auto_submitted'] },
        isEvaluated: true,
        isResultAllowed: true,
      })
      .populate('studentId', 'name email')
      .populate('quizId', 'title totalMarks')
      .sort({ score: -1, submitTime: 1 }) // Sort by score (desc), then by submit time (asc - earlier is better)
      .lean();

    // Group by student and get their best attempt
    const studentBestAttempts = new Map();

    attempts.forEach((attempt: any) => {
      const studentId = attempt.studentId._id?.toString() || attempt.studentId.toString();
      const existing = studentBestAttempts.get(studentId);

      if (!existing) {
        // Calculate dynamic total marks based on questions attempted
        // Total marks = (correct + wrong + not attempted) × 5 marks per question
        const totalQuestionsAttempted = (attempt.totalCorrect || 0) + (attempt.totalWrong || 0) + (attempt.totalNotAttempted || 0);
        const dynamicTotalMarks = totalQuestionsAttempted * 5;
        
        // First attempt for this student
        studentBestAttempts.set(studentId, {
          studentId: studentId,
          studentName: attempt.studentId?.name || 'Unknown',
          studentEmail: attempt.studentId?.email || 'Unknown',
          bestScore: attempt.score,
          bestAttemptId: attempt._id.toString(),
          quizTitle: attempt.quizId?.title || 'Unknown Quiz',
          quizTotalMarks: dynamicTotalMarks, // Dynamic total based on questions attempted
          submitTime: attempt.submitTime || attempt.startTime,
          startTime: attempt.startTime,
          totalCorrect: attempt.totalCorrect,
          totalWrong: attempt.totalWrong,
          totalNotAttempted: attempt.totalNotAttempted,
        });
      } else {
        // Check if this attempt has better score or same score but earlier time
        const isBetter =
          attempt.score > existing.bestScore ||
          (attempt.score === existing.bestScore &&
            new Date(attempt.submitTime || attempt.startTime) < new Date(existing.submitTime));

        if (isBetter) {
          // Calculate dynamic total marks based on questions attempted
          const totalQuestionsAttempted = (attempt.totalCorrect || 0) + (attempt.totalWrong || 0) + (attempt.totalNotAttempted || 0);
          const dynamicTotalMarks = totalQuestionsAttempted * 5;
          
          studentBestAttempts.set(studentId, {
            ...existing,
            bestScore: attempt.score,
            bestAttemptId: attempt._id.toString(),
            quizTitle: attempt.quizId?.title || 'Unknown Quiz',
            quizTotalMarks: dynamicTotalMarks, // Dynamic total based on questions attempted
            submitTime: attempt.submitTime || attempt.startTime,
            startTime: attempt.startTime,
            totalCorrect: attempt.totalCorrect,
            totalWrong: attempt.totalWrong,
            totalNotAttempted: attempt.totalNotAttempted,
          });
        }
      }
    });

    // Convert to array and sort by score (desc), then by submit time (asc)
    const leaderboard = Array.from(studentBestAttempts.values()).sort((a, b) => {
      if (b.bestScore !== a.bestScore) {
        return b.bestScore - a.bestScore; // Higher score first
      }
      // If same score, earlier submit time is better
      return new Date(a.submitTime).getTime() - new Date(b.submitTime).getTime();
    });

    // Add rank
    return leaderboard.map((entry, index) => ({
      rank: index + 1,
      ...entry,
    }));
  }

  async getDashboardStats() {
    try {
      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      
      const startOfToday = new Date(now);
      startOfToday.setHours(0, 0, 0, 0);

      // Total counts - use Promise.all for better performance
      const [
        totalQuizzes,
        totalPublishedQuizzes,
        totalStudents,
        totalQuestions,
        totalAttempts,
        activeQuizzes
      ] = await Promise.all([
        this.quizModel.countDocuments({ isActive: true }),
        this.quizModel.countDocuments({ isActive: true, isPublished: true }),
        this.userModel.countDocuments({ role: 'student', isActive: true }),
        this.questionModel.countDocuments({ isActive: true }),
        this.attemptModel.countDocuments({}),
        this.quizModel.countDocuments({
          isActive: true,
          isPublished: true,
          startTime: { $lte: now },
          endTime: { $gte: now }
        })
      ]);

      // Weekly counts
      const [quizzesThisWeek, attemptsThisWeek] = await Promise.all([
        this.quizModel.countDocuments({
          isActive: true,
          createdAt: { $gte: startOfWeek }
        }),
        this.attemptModel.countDocuments({
          submitTime: { $gte: startOfWeek }
        })
      ]);

      // Get quizzes ending this week
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 7);
      const quizzesEndingThisWeek = await this.quizModel.countDocuments({
        isActive: true,
        isPublished: true,
        endTime: { $gte: startOfToday, $lte: endOfWeek }
      });

      // Recent quizzes (last 5)
      const recentQuizzes = await this.quizModel
        .find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title description createdAt startTime endTime isPublished')
        .lean();

      // Recent attempts with student info (last 10)
      // Only include attempts for quizzes that are still active (not soft-deleted)
      const recentAttemptsRaw = await this.attemptModel
        .find({
          submitTime: { $exists: true, $ne: null },
        })
        .populate('studentId', 'name email')
        .populate({
          path: 'quizId',
          select: 'title totalMarks isActive',
          match: { isActive: { $ne: false } }, // filter out soft-deleted quizzes
        })
        .sort({ submitTime: -1 })
        .limit(20) // fetch a few extra in case some get filtered out
        .select('score submitTime status quizId studentId totalCorrect totalWrong totalNotAttempted')
        .lean();

      // Filter out attempts where quiz is missing or inactive, then take top 10
      const filteredRecentAttempts = recentAttemptsRaw
        .filter((attempt: any) => attempt.quizId)
        .slice(0, 10);
      
      const recentAttempts = filteredRecentAttempts.map((attempt: any) => {
        // Calculate dynamic total marks based on questions attempted
        // Total marks = (correct + wrong + not attempted) × 5 marks per question
        const totalQuestionsAttempted = (attempt.totalCorrect || 0) + (attempt.totalWrong || 0) + (attempt.totalNotAttempted || 0);
        const dynamicTotalMarks = totalQuestionsAttempted * 5;
        
        return {
          ...attempt,
          totalMarks: dynamicTotalMarks // Dynamic total based on questions attempted
        };
      });

      // Get top performing quizzes (by attempt count)
      let quizAttemptCounts: any[] = [];
      try {
        quizAttemptCounts = await this.attemptModel.aggregate([
          { $group: { _id: '$quizId', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: 'quizzes',
              localField: '_id',
              foreignField: '_id',
              as: 'quiz'
            }
          },
          { $unwind: '$quiz' },
          {
            $project: {
              quizId: '$_id',
              quizTitle: '$quiz.title',
              attemptCount: '$count'
            }
          }
        ]);
      } catch (error) {
        console.error('Error fetching top quizzes:', error);
        quizAttemptCounts = [];
      }

      return {
        overview: {
          totalQuizzes: totalQuizzes || 0,
          totalPublishedQuizzes: totalPublishedQuizzes || 0,
          activeQuizzes: activeQuizzes || 0,
          totalStudents: totalStudents || 0,
          totalQuestions: totalQuestions || 0,
          totalAttempts: totalAttempts || 0
        },
        weekly: {
          newQuizzes: quizzesThisWeek || 0,
          newAttempts: attemptsThisWeek || 0,
          quizzesEndingThisWeek: quizzesEndingThisWeek || 0
        },
        recentQuizzes: recentQuizzes.map((q: any) => ({
          ...q,
          createdAt: q.createdAt?.toISOString ? q.createdAt.toISOString() : (q.createdAt ? new Date(q.createdAt).toISOString() : null),
          startTime: q.startTime?.toISOString ? q.startTime.toISOString() : (q.startTime ? new Date(q.startTime).toISOString() : null),
          endTime: q.endTime?.toISOString ? q.endTime.toISOString() : (q.endTime ? new Date(q.endTime).toISOString() : null)
        })),
        recentAttempts: recentAttempts.map((a: any) => ({
          ...a,
          submitTime: a.submitTime?.toISOString(),
          student: a.studentId,
          quiz: a.quizId
        })),
        topQuizzes: quizAttemptCounts || []
      };
    } catch (error) {
      console.error('Error in getDashboardStats:', error);
      throw error;
    }
  }

  // Payment History
  async getPaymentHistory(): Promise<{
    totalPayments: number;
    totalAmount: number;
    payments: Array<{
      _id: string;
      student: { _id: string; name: string; email: string };
      quiz: { _id: string; title: string };
      amount: number;
      currency: string;
      status: PaymentStatus;
      paidAt?: Date;
      createdAt: Date;
      attemptId?: string;
    }>;
    studentSummary: Array<{
      studentId: string;
      studentName: string;
      studentEmail: string;
      totalPayments: number;
      totalAmount: number;
    }>;
  }> {
    try {
      // Get all payments with student and quiz info
      const payments = await this.paymentModel
        .find({})
        .populate('studentId', 'name email')
        .populate('quizId', 'title')
        .sort({ createdAt: -1 })
        .lean();

      // Calculate totals
      const totalPayments = payments.length;
      const completedPayments = payments.filter((p: any) => p.status === PaymentStatus.COMPLETED);
      const totalAmount = completedPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

      // Group by student for summary
      const studentMap = new Map<string, { studentId: string; studentName: string; studentEmail: string; totalPayments: number; totalAmount: number }>();
      
      completedPayments.forEach((payment: any) => {
        const studentId = payment.studentId?._id?.toString() || payment.studentId?.toString();
        const studentName = payment.studentId?.name || 'Unknown';
        const studentEmail = payment.studentId?.email || 'Unknown';
        
        if (!studentMap.has(studentId)) {
          studentMap.set(studentId, {
            studentId,
            studentName,
            studentEmail,
            totalPayments: 0,
            totalAmount: 0,
          });
        }
        
        const student = studentMap.get(studentId)!;
        student.totalPayments += 1;
        student.totalAmount += payment.amount || 0;
      });

      const studentSummary = Array.from(studentMap.values()).sort((a, b) => b.totalAmount - a.totalAmount);

      return {
        totalPayments,
        totalAmount: totalAmount / 100, // Convert cents to dollars
        payments: payments.map((p: any) => ({
          _id: p._id.toString(),
          student: {
            _id: p.studentId?._id?.toString() || p.studentId?.toString(),
            name: p.studentId?.name || 'Unknown',
            email: p.studentId?.email || 'Unknown',
          },
          quiz: {
            _id: p.quizId?._id?.toString() || p.quizId?.toString(),
            title: p.quizId?.title || 'Unknown Quiz',
          },
          amount: (p.amount || 0) / 100, // Convert cents to dollars
          currency: p.currency || 'usd',
          status: p.status,
          paidAt: p.paidAt ? new Date(p.paidAt) : undefined,
          createdAt: new Date(p.createdAt),
          attemptId: p.attemptId?.toString(),
        })),
        studentSummary,
      };
    } catch (error) {
      console.error('Error in getPaymentHistory:', error);
      throw error;
    }
  }
}

