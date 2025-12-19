import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Attempt, AttemptDocument, AttemptStatus } from '../database/schemas/attempt.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import {
  AttemptAnswer,
  AttemptAnswerDocument,
  AnswerStatus,
} from '../database/schemas/attempt-answer.schema';
import { QuizLog, QuizLogDocument, LogType } from '../database/schemas/quiz-log.schema';
import { SaveAnswerDto } from './dto/save-answer.dto';
import { MarkReviewDto } from './dto/mark-review.dto';
import { PaymentService } from '../payment/payment.service';
import { Payment, PaymentDocument, PaymentStatus } from '../database/schemas/payment.schema';

@Injectable()
export class StudentService {
  constructor(
    @InjectModel(Quiz.name) private quizModel: Model<QuizDocument>,
    @InjectModel(Question.name) private questionModel: Model<QuestionDocument>,
    @InjectModel(Attempt.name) private attemptModel: Model<AttemptDocument>,
    @InjectModel(AttemptAnswer.name) private attemptAnswerModel: Model<AttemptAnswerDocument>,
    @InjectModel(QuizLog.name) private quizLogModel: Model<QuizLogDocument>,
    @InjectModel(Section.name) private sectionModel: Model<SectionDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    private paymentService: PaymentService,
  ) {}

  // Get all available quizzes for student
  async getAvailableQuizzes(studentId: string) {
    const now = new Date();
    const studentObjectId = new Types.ObjectId(studentId);
    
    console.log(`[getAvailableQuizzes] Student ID: ${studentId}`);
    console.log(`[getAvailableQuizzes] Current time: ${now.toISOString()}`);
    
    // Find all published quizzes (show all published quizzes regardless of isActive)
    // This ensures all admin/superadmin created quizzes are visible to students
    const allQuizzes = await this.quizModel
      .find({
        isPublished: true, // Only check if published, not isActive
      })
      .select('title description duration totalMarks startTime endTime sections allowedStudents isPublished isActive')
      .lean();

    console.log(`[getAvailableQuizzes] Total published quizzes: ${allQuizzes.length}`);
    
    // Log each quiz's status
    allQuizzes.forEach((quiz) => {
      const startTime = new Date(quiz.startTime);
      const endTime = new Date(quiz.endTime);
      const inTimeWindow = now >= startTime && now <= endTime;
      
      console.log(`  Quiz: "${quiz.title}"`);
      console.log(`    - Published: ${quiz.isPublished}, Active: ${quiz.isActive || 'not set'}`);
      console.log(`    - Start: ${startTime.toISOString()}`);
      console.log(`    - End: ${endTime.toISOString()}`);
      console.log(`    - In Time Window: ${inTimeWindow ? '✅ YES' : '❌ NO'}`);
      console.log(`    - Allowed Students: ${quiz.allowedStudents?.length || 0}`);
      if (quiz.allowedStudents && quiz.allowedStudents.length > 0) {
        const allowedIds = quiz.allowedStudents.map((id: any) => id.toString());
        console.log(`    - Allowed IDs: ${allowedIds.join(', ')}`);
      }
    });

    console.log(`[getAvailableQuizzes] Found ${allQuizzes.length} published quizzes (checking time window and access)`);

    // Show ALL published quizzes regardless of:
    // - Which admin created them
    // - allowedStudents list
    // - Time window (show all, even if expired or not started - for display purposes)
    const quizzes = allQuizzes.map((quiz) => {
      // Determine quiz status based on time window (for display only, not for blocking)
      const startTime = new Date(quiz.startTime);
      const endTime = new Date(quiz.endTime);
      let status = 'available'; // available, not_started, expired (for display only)
      
      if (now < startTime) {
        status = 'not_started';
      } else if (now > endTime) {
        status = 'expired';
      } else {
        status = 'available';
      }
      
      console.log(`[getAvailableQuizzes] Quiz "${quiz.title}": Status=${status}, Showing to all students`);
      
      return {
        ...quiz,
        status, // Add status field (for display only, students can still attempt)
      };
    });

    console.log(`[getAvailableQuizzes] Returning ${quizzes.length} quizzes for student`);

    // Get latest attempt for each quiz (for showing attempt count or latest attempt)
    const attempts = await this.attemptModel.find({
      studentId: new Types.ObjectId(studentId),
      quizId: { $in: quizzes.map((q) => q._id) },
    }).sort({ createdAt: -1 });

    // Group attempts by quizId to get latest attempt for each quiz
    const latestAttemptsByQuiz = new Map();
    attempts.forEach((attempt) => {
      const quizId = attempt.quizId.toString();
      if (!latestAttemptsByQuiz.has(quizId)) {
        latestAttemptsByQuiz.set(quizId, attempt);
      }
    });

    // Count attempts per quiz in the last 24 hours
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    const attemptCountsByQuiz = new Map<string, number>();
    attempts.forEach((attempt) => {
      const quizId = attempt.quizId.toString();
      // Use startTime or createdAt timestamp
      const attemptTime = attempt.startTime || (attempt as any).createdAt || new Date();
      const attemptDate = attemptTime instanceof Date ? attemptTime : new Date(attemptTime);
      // Only count attempts in the last 24 hours
      if (attemptDate >= twentyFourHoursAgo) {
        attemptCountsByQuiz.set(quizId, (attemptCountsByQuiz.get(quizId) || 0) + 1);
      }
    });

    return quizzes.map((quiz) => {
      const { allowedStudents, ...quizData } = quiz;
      const quizId = quiz._id.toString();
      const latestAttempt = latestAttemptsByQuiz.get(quizId);
      const attemptCount = attemptCountsByQuiz.get(quizId) || 0;
      
      return {
        ...quizData,
        status: quiz.status, // Include status: 'available', 'not_started', 'expired'
        attemptCount: attemptCount, // Total number of attempts
        latestAttemptId: latestAttempt?._id?.toString(), // Latest attempt ID
        hasAttempted: attemptCount > 0, // Whether student has attempted at least once
        isResultAllowed: latestAttempt?.isResultAllowed || false, // Whether result is approved by admin
      };
    });
  }

  // Get question count for a quiz
  async getQuizQuestionCount(quizId: string, studentId: string) {
    // Check if quiz exists and is available
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz || !quiz.isPublished || !quiz.isActive) {
      throw new NotFoundException('Quiz not found or not available');
    }

    // Check if student is allowed to take this quiz (optional - allow all students)
    // Commented out to allow all students to access any quiz
    // if (quiz.allowedStudents && quiz.allowedStudents.length > 0) {
    //   const isAllowed = quiz.allowedStudents.some(
    //     (allowedId) => allowedId.toString() === studentId
    //   );
    //   if (!isAllowed) {
    //     throw new ForbiddenException('You are not allowed to take this quiz. Please contact your administrator.');
    //   }
    // }

    // Get quiz sections
    const sections = await this.sectionModel.find({
      quizId: new Types.ObjectId(quizId),
      isActive: true,
    }).sort({ createdAt: 1 }).lean();

    // Get total active questions count per section
    const sectionsWithCount = await Promise.all(
      sections.map(async (section: any) => {
        const count = await this.questionModel.countDocuments({
          quizId: new Types.ObjectId(quizId),
          sectionId: section.name,
          isActive: true,
        });
        return {
          _id: section._id.toString(),
          name: section.name,
          description: section.description,
          questionCount: count,
        };
      })
    );

    // Get total active questions count
    const questionCount = await this.questionModel.countDocuments({
      quizId: new Types.ObjectId(quizId),
      isActive: true,
    });

    return {
      totalQuestions: questionCount,
      quizId: quiz._id.toString(),
      quizTitle: quiz.title,
      sections: sectionsWithCount,
    };
  }

  // Get quiz sections for student
  async getQuizSections(quizId: string, studentId: string) {
    // Check if quiz exists and is available
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz || !quiz.isPublished || !quiz.isActive) {
      throw new NotFoundException('Quiz not found or not available');
    }

    // Check if student is allowed to take this quiz (optional - allow all students)
    // Commented out to allow all students to access any quiz
    // if (quiz.allowedStudents && quiz.allowedStudents.length > 0) {
    //   const isAllowed = quiz.allowedStudents.some(
    //     (allowedId) => allowedId.toString() === studentId
    //   );
    //   if (!isAllowed) {
    //     throw new ForbiddenException('You are not allowed to take this quiz. Please contact your administrator.');
    //   }
    // }

    // Get quiz sections with question count
    const sections = await this.sectionModel.find({
      quizId: new Types.ObjectId(quizId),
      isActive: true,
    }).sort({ createdAt: 1 }).lean();

    const sectionsWithCount = await Promise.all(
      sections.map(async (section: any) => {
        const count = await this.questionModel.countDocuments({
          quizId: new Types.ObjectId(quizId),
          sectionId: section.name,
          isActive: true,
        });
        return {
          _id: section._id.toString(),
          name: section.name,
          description: section.description,
          questionCount: count,
        };
      })
    );

    return {
      sections: sectionsWithCount,
      quizId: quiz._id.toString(),
      quizTitle: quiz.title,
    };
  }

  // Start quiz attempt
  async startQuiz(quizId: string, studentId: string, questionCount?: number, selectedSections?: string[]) {
    // Check if quiz exists and is available
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz || !quiz.isPublished || !quiz.isActive) {
      throw new NotFoundException('Quiz not found or not available');
    }

    // Check if student is allowed to take this quiz (optional - allow all students)
    // Commented out to allow all students to start any quiz
    // if (quiz.allowedStudents && quiz.allowedStudents.length > 0) {
    //   const isAllowed = quiz.allowedStudents.some(
    //     (allowedId) => allowedId.toString() === studentId
    //   );
    //   if (!isAllowed) {
    //     throw new ForbiddenException('You are not allowed to take this quiz. Please contact your administrator.');
    //   }
    // }

    // Get all active questions for the quiz
    let questionQuery: any = {
      quizId: new Types.ObjectId(quizId),
      isActive: true,
    };

    // Filter by selected sections if provided
    if (selectedSections && selectedSections.length > 0) {
      questionQuery.sectionId = { $in: selectedSections.map(s => s.toLowerCase()) };
    }

    const allQuestions = await this.questionModel.find(questionQuery).sort({ sectionId: 1, createdAt: 1 }).lean();

    const totalAvailableQuestions = allQuestions.length;

    // Validate question count if provided
    if (questionCount) {
      if (questionCount > totalAvailableQuestions) {
        throw new BadRequestException(
          `Insufficient questions. The quiz has only ${totalAvailableQuestions} question(s) available, but you requested ${questionCount} question(s).`
        );
      }
      if (questionCount < 1) {
        throw new BadRequestException('Question count must be at least 1');
      }
    }

    // Check payment requirement: Payment day = 5 attempts (1 free + 4 paid)
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    // Count attempts in the last 24 hours (for first free attempt reset)
    const attemptCount24h = await this.attemptModel.countDocuments({
      quizId: new Types.ObjectId(quizId),
      studentId: new Types.ObjectId(studentId),
      createdAt: { $gte: twentyFourHoursAgo }, // Only count attempts in last 24 hours
    });

    // Check payment requirement
    const paymentCheck = await this.paymentService.checkPaymentRequired(quizId, studentId);

    // If first attempt in 24 hours, it's free
    if (attemptCount24h === 0 && !paymentCheck.requiresPayment) {
      // First attempt is free - allow
    } else {
      // Check if payment allows this attempt
      if (paymentCheck.requiresPayment && !paymentCheck.hasValidPayment) {
        // Check if it's because 5 attempts used
        if (paymentCheck.attemptCount >= 5) {
          throw new BadRequestException('MAX_ATTEMPTS_REACHED: You have used all 5 attempts (1 free + 4 paid) for today. Please wait 24 hours to attempt again.');
        }
        throw new BadRequestException('Payment required for this attempt. First attempt is free, additional attempts require payment.');
      }
    }

    // If has valid payment or first attempt, allow

    // Check if student has an in-progress attempt
    let attempt = await this.attemptModel.findOne({
      quizId: new Types.ObjectId(quizId),
      studentId: new Types.ObjectId(studentId),
      status: AttemptStatus.IN_PROGRESS,
    });

    // If no in-progress attempt, create a new one
    if (!attempt) {
      // Select questions based on questionCount
      let selectedQuestions = allQuestions;
      if (questionCount && questionCount < totalAvailableQuestions) {
        // If sections are selected, distribute questions equally across sections
        if (selectedSections && selectedSections.length > 0) {
          // Group questions by section
          const questionsBySection: { [key: string]: any[] } = {};
          selectedSections.forEach(section => {
            const sectionLower = section.toLowerCase();
            questionsBySection[sectionLower] = allQuestions.filter(q => q.sectionId === sectionLower);
            // Shuffle questions within each section
            questionsBySection[sectionLower] = questionsBySection[sectionLower].sort(() => Math.random() - 0.5);
          });

          // Calculate questions per section (equal distribution)
          const numSections = selectedSections.length;
          const baseQuestionsPerSection = Math.floor(questionCount / numSections);
          const remainder = questionCount % numSections;

          // Distribute questions equally, ensuring each section gets at least some questions
          const selectedQuestionsList: any[] = [];
          let totalSelected = 0;
          
          // First pass: distribute base questions to each section
          selectedSections.forEach((section, index) => {
            const sectionLower = section.toLowerCase();
            const sectionQuestions = questionsBySection[sectionLower] || [];
            
            // Calculate how many questions to take from this section
            // Add 1 extra question to first 'remainder' sections to handle remainder
            const questionsToTake = baseQuestionsPerSection + (index < remainder ? 1 : 0);
            
            // Ensure we don't take more than available
            const actualQuestionsToTake = Math.min(questionsToTake, sectionQuestions.length);
            
            // Take random questions from this section
            selectedQuestionsList.push(...sectionQuestions.slice(0, actualQuestionsToTake));
            totalSelected += actualQuestionsToTake;
          });

          // Second pass: if we didn't get enough questions, distribute remaining from other sections
          if (totalSelected < questionCount) {
            const remainingNeeded = questionCount - totalSelected;
            const selectedQuestionIds = new Set(selectedQuestionsList.map(q => q._id.toString()));
            let remainingDistributed = 0;
            
            selectedSections.forEach((section) => {
              if (remainingDistributed >= remainingNeeded) return;
              
              const sectionLower = section.toLowerCase();
              const sectionQuestions = questionsBySection[sectionLower] || [];
              
              // Get questions not already selected
              const availableQuestions = sectionQuestions.filter(q => !selectedQuestionIds.has(q._id.toString()));
              
              if (availableQuestions.length > 0) {
                const toAdd = Math.min(remainingNeeded - remainingDistributed, availableQuestions.length);
                const questionsToAdd = availableQuestions.slice(0, toAdd);
                selectedQuestionsList.push(...questionsToAdd);
                questionsToAdd.forEach(q => selectedQuestionIds.add(q._id.toString()));
                remainingDistributed += toAdd;
              }
            });
          }

          // Shuffle the final list to mix questions from different sections
          selectedQuestions = selectedQuestionsList.sort(() => Math.random() - 0.5);
        } else {
          // If no sections selected, use old random selection
          const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
          selectedQuestions = shuffled.slice(0, questionCount);
        }
        
        // Sort selected questions by section to maintain order
        selectedQuestions.sort((a, b) => {
          if (a.sectionId < b.sectionId) return -1;
          if (a.sectionId > b.sectionId) return 1;
          return 0;
        });
      }

      // Create new attempt with selected question count
      attempt = await this.attemptModel.create({
        quizId: new Types.ObjectId(quizId),
        studentId: new Types.ObjectId(studentId),
        startTime: now,
        status: AttemptStatus.IN_PROGRESS,
        selectedQuestionCount: questionCount || totalAvailableQuestions,
      });

      // Payment is not linked to specific attempt
      // One payment allows 4 attempts (attempts 2-5)
      // Payment validity is checked by counting attempts after payment date

      // Initialize attempt answers only for selected questions
      const attemptAnswers = selectedQuestions.map((q) => ({
        attemptId: attempt._id,
        questionId: q._id,
        status: AnswerStatus.NOT_ANSWERED,
      }));

      await this.attemptAnswerModel.insertMany(attemptAnswers);
    }

    // Calculate dynamic duration: 3 minutes per question
    const selectedQuestionCount = attempt.selectedQuestionCount || totalAvailableQuestions;
    const dynamicDuration = selectedQuestionCount * 3; // 3 minutes per question

    return {
      quizId: quiz._id.toString(),
      attemptId: attempt._id.toString(),
      duration: dynamicDuration, // Dynamic duration based on questions selected
      serverTime: new Date().toISOString(),
      selectedQuestionCount: selectedQuestionCount,
    };
  }

  // Get sections info for an attempt
  async getAttemptSections(attemptId: string, studentId: string) {
    const attempt = await this.validateAttempt(attemptId, studentId);

    // Get all attempt answers (these represent the selected questions)
    const attemptAnswers = await this.attemptAnswerModel
      .find({ attemptId: new Types.ObjectId(attemptId) })
      .populate('questionId', 'sectionId')
      .sort({ _id: 1 })
      .lean();

    // Extract questions from attempt answers
    const questions = attemptAnswers
      .map((aa: any) => aa.questionId)
      .filter((q: any) => q !== null && q !== undefined);

    // Group questions by section and count
    const sectionMap = new Map<string, number[]>();
    let questionNo = 1;

    questions.forEach((q: any) => {
      const sectionId = q.sectionId;
      if (!sectionMap.has(sectionId)) {
        sectionMap.set(sectionId, []);
      }
      sectionMap.get(sectionId)!.push(questionNo);
      questionNo++;
    });

    // Get section descriptions from database for proper names
    const sectionDocs = await this.sectionModel.find({
      name: { $in: Array.from(sectionMap.keys()) },
      isActive: true,
    }).lean();

    const sectionNameMap = new Map(
      sectionDocs.map((s: any) => [s.name, s.description || s.name])
    );

    // Get quiz title
    const quiz = await this.quizModel.findById(attempt.quizId).select('title').lean();
    const quizTitle = quiz?.title || 'Quiz';

    // Convert to array format with proper section names
    const sections = Array.from(sectionMap.entries()).map(([sectionId, questionNumbers]) => {
      // Try to get description from database, otherwise capitalize
      const sectionName = sectionNameMap.get(sectionId) || 
                         (sectionId.charAt(0).toUpperCase() + sectionId.slice(1));
      return {
        name: sectionName,
        questions: questionNumbers,
      };
    });

    return {
      sections,
      totalQuestions: questions.length,
      quizTitle: quizTitle,
      quizId: attempt.quizId.toString(),
    };
  }

  // Get question by number
  async getQuestion(attemptId: string, questionNo: number, studentId: string) {
    const attempt = await this.validateAttempt(attemptId, studentId);

    // Get all attempt answers (these represent the selected questions)
    const attemptAnswers = await this.attemptAnswerModel
      .find({ attemptId: new Types.ObjectId(attemptId) })
      .populate('questionId')
      .sort({ _id: 1 })
      .lean();

    // Extract questions from attempt answers
    const questions = attemptAnswers
      .map((aa: any) => aa.questionId)
      .filter((q: any) => q !== null && q !== undefined);

    if (questionNo < 1 || questionNo > questions.length) {
      throw new BadRequestException('Invalid question number');
    }

    const question = questions[questionNo - 1];

    // Get attempt answer
    const attemptAnswer = await this.attemptAnswerModel.findOne({
      attemptId: new Types.ObjectId(attemptId),
      questionId: question._id,
    });

    return {
      questionId: question._id.toString(),
      section: question.sectionId,
      questionNo,
      questionText: question.questionText,
      questionImage: question.questionImage,
      options: question.options,
      status: attemptAnswer?.status || AnswerStatus.NOT_ANSWERED,
      markedForReview: attemptAnswer?.markedForReview || false,
      selectedOptionId: attemptAnswer?.selectedOptionId ?? null,
    };
  }

  // Save answer
  async saveAnswer(attemptId: string, saveAnswerDto: SaveAnswerDto, studentId: string) {
    const attempt = await this.validateAttempt(attemptId, studentId);

    const question = await this.questionModel.findById(saveAnswerDto.questionId);
    if (!question || question.quizId.toString() !== attempt.quizId.toString()) {
      throw new NotFoundException('Question not found');
    }

    let status = AnswerStatus.NOT_ANSWERED;
    
    // If option is selected, mark as answered
    if (saveAnswerDto.selectedOptionId !== null && saveAnswerDto.selectedOptionId !== undefined) {
      status = AnswerStatus.ANSWERED;
    }
    
    // If marked for review, set review status
    if (saveAnswerDto.markedForReview) {
      status = AnswerStatus.REVIEW;
    }

    // Prepare update object - only update selectedOptionId if it's provided
    const updateData: any = {
      markedForReview: saveAnswerDto.markedForReview || false,
      status,
    };

    // Only update selectedOptionId if it's explicitly provided (not undefined)
    if (saveAnswerDto.selectedOptionId !== null && saveAnswerDto.selectedOptionId !== undefined) {
      updateData.selectedOptionId = saveAnswerDto.selectedOptionId;
    } else if (saveAnswerDto.selectedOptionId === null) {
      // Explicitly set to null if null is passed (for skip/clear)
      updateData.selectedOptionId = null;
    }

    await this.attemptAnswerModel.findOneAndUpdate(
      {
        attemptId: new Types.ObjectId(attemptId),
        questionId: new Types.ObjectId(saveAnswerDto.questionId),
      },
      updateData,
      { upsert: true },
    );

    console.log(`[saveAnswer] Saved answer for question ${saveAnswerDto.questionId}:`, {
      selectedOptionId: updateData.selectedOptionId,
      markedForReview: updateData.markedForReview,
      status: updateData.status,
    });

    return { message: 'Answer saved successfully' };
  }

  // Mark for review
  async markForReview(attemptId: string, markReviewDto: MarkReviewDto, studentId: string) {
    const attempt = await this.validateAttempt(attemptId, studentId);

    const question = await this.questionModel.findById(markReviewDto.questionId);
    if (!question || question.quizId.toString() !== attempt.quizId.toString()) {
      throw new NotFoundException('Question not found');
    }

    const attemptAnswer = await this.attemptAnswerModel.findOne({
      attemptId: new Types.ObjectId(attemptId),
      questionId: new Types.ObjectId(markReviewDto.questionId),
    });

    let status = AnswerStatus.REVIEW;
    if (markReviewDto.markedForReview && attemptAnswer?.selectedOptionId) {
      status = AnswerStatus.REVIEW;
    } else if (!markReviewDto.markedForReview && attemptAnswer?.selectedOptionId) {
      status = AnswerStatus.ANSWERED;
    } else {
      status = AnswerStatus.NOT_ANSWERED;
    }

    await this.attemptAnswerModel.findOneAndUpdate(
      {
        attemptId: new Types.ObjectId(attemptId),
        questionId: new Types.ObjectId(markReviewDto.questionId),
      },
      {
        markedForReview: markReviewDto.markedForReview,
        status,
      },
      { upsert: true },
    );

    return { message: 'Review status updated' };
  }

  // Get remaining time
  async getRemainingTime(attemptId: string, studentId: string) {
    const attempt = await this.validateAttempt(attemptId, studentId);

    const quiz = await this.quizModel.findById(attempt.quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Calculate dynamic duration: 3 minutes per question
    const selectedQuestionCount = attempt.selectedQuestionCount || 0;
    const dynamicDuration = selectedQuestionCount * 3; // 3 minutes per question

    const startTime = new Date(attempt.startTime);
    const durationMs = dynamicDuration * 60 * 1000; // Convert minutes to milliseconds
    const endTime = new Date(startTime.getTime() + durationMs);
    const now = new Date();

    const remainingMs = Math.max(0, endTime.getTime() - now.getTime());
    const remainingSeconds = Math.floor(remainingMs / 1000);

    return {
      remainingTime: remainingSeconds,
      serverTime: now.toISOString(),
    };
  }

  // Submit quiz
  async submitQuiz(attemptId: string, studentId: string) {
    const attempt = await this.validateAttempt(attemptId, studentId);

    if (attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Quiz already submitted');
    }

    // Update attempt status
    await this.attemptModel.findByIdAndUpdate(attempt._id, {
      status: AttemptStatus.SUBMITTED,
      submitTime: new Date(),
    });

    // Evaluate quiz
    await this.evaluateQuiz(attemptId);

    return { 
      message: 'Quiz submitted successfully',
      quizId: attempt.quizId.toString()
    };
  }

  // Evaluate quiz
  private async evaluateQuiz(attemptId: string) {
    const attempt = await this.attemptModel.findById(attemptId);
    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    const quiz = await this.quizModel.findById(attempt.quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    // Get attempt answers (these represent the selected questions)
    const attemptAnswers = await this.attemptAnswerModel.find({
      attemptId: new Types.ObjectId(attemptId),
    });

    // Get only questions that were actually selected for this attempt
    const questionIds = attemptAnswers.map((aa) => aa.questionId);
    const questions = await this.questionModel.find({
      _id: { $in: questionIds },
      isActive: true,
    });

    let totalScore = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalNotAttempted = 0;

    // All questions are evaluated with fixed marks:
    // - Correct: +5 marks
    // - Wrong:   0 marks (no negative marking)
    const questionMarks = 5;

    for (const attemptAnswer of attemptAnswers) {
      const question = questions.find(
        (q) => q._id.toString() === attemptAnswer.questionId.toString(),
      );

      if (!question) {
        continue;
      }

      if (
        attemptAnswer.selectedOptionId === null ||
        attemptAnswer.selectedOptionId === undefined
      ) {
        totalNotAttempted++;
        await this.attemptAnswerModel.findByIdAndUpdate(attemptAnswer._id, {
          isCorrect: false,
          marksObtained: 0,
        });
        continue;
      }

      const isCorrect =
        attemptAnswer.selectedOptionId === question.correctOptionId;
      let marksObtained = 0;

      if (isCorrect) {
        marksObtained = questionMarks;
        totalScore += questionMarks;
        totalCorrect++;
      } else {
        marksObtained = 0;
        totalWrong++;
      }

      await this.attemptAnswerModel.findByIdAndUpdate(attemptAnswer._id, {
        isCorrect,
        marksObtained,
      });
    }

    await this.attemptModel.findByIdAndUpdate(attemptId, {
      score: totalScore,
      totalCorrect,
      totalWrong,
      totalNotAttempted,
      isEvaluated: true,
    });
  }

  // Log quiz activity (tab switch, etc.)
  async logActivity(attemptId: string, studentId: string, type: LogType, metadata?: Record<string, any>) {
    await this.quizLogModel.create({
      attemptId: new Types.ObjectId(attemptId),
      studentId: new Types.ObjectId(studentId),
      type,
      metadata,
    });
  }

  // Validate attempt
  private async validateAttempt(attemptId: string, studentId: string): Promise<AttemptDocument> {
    const attempt = await this.attemptModel.findById(attemptId);
    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    if (attempt.studentId.toString() !== studentId) {
      throw new ForbiddenException('Access denied');
    }

    if (attempt.status !== AttemptStatus.IN_PROGRESS) {
      throw new BadRequestException('Quiz is not in progress');
    }

    return attempt;
  }
}

