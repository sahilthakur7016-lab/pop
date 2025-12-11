import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Attempt, AttemptDocument, AttemptStatus } from '../database/schemas/attempt.schema';
import { AttemptAnswer, AttemptAnswerDocument } from '../database/schemas/attempt-answer.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';

@Injectable()
export class ResultService {
  constructor(
    @InjectModel(Attempt.name) private attemptModel: Model<AttemptDocument>,
    @InjectModel(AttemptAnswer.name) private attemptAnswerModel: Model<AttemptAnswerDocument>,
    @InjectModel(Question.name) private questionModel: Model<QuestionDocument>,
    @InjectModel(Quiz.name) private quizModel: Model<QuizDocument>,
    @InjectModel(Section.name) private sectionModel: Model<SectionDocument>,
  ) {}

  // Get result for an attempt
  async getResult(attemptId: string, studentId: string) {
    const attempt = await this.attemptModel.findById(attemptId);
    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    // Check if student owns this attempt
    if (attempt.studentId.toString() !== studentId) {
      throw new ForbiddenException('Access denied');
    }

    // Check if result is allowed by admin (optional - can be disabled)
    // Commented out to make results available immediately after submission
    // if (!attempt.isResultAllowed) {
    //   throw new ForbiddenException('Result not available yet. Please wait for admin approval.');
    // }

    // If not evaluated, evaluate it
    if (!attempt.isEvaluated) {
      await this.evaluateAttempt(attemptId);
      // Refresh attempt
      const updatedAttempt = await this.attemptModel.findById(attemptId);
      if (!updatedAttempt) {
        throw new NotFoundException('Attempt not found');
      }
      attempt.score = updatedAttempt.score;
      attempt.totalCorrect = updatedAttempt.totalCorrect;
      attempt.totalWrong = updatedAttempt.totalWrong;
      attempt.totalNotAttempted = updatedAttempt.totalNotAttempted;
    }

    // Get section-wise breakdown
    const sectionWise = await this.getSectionWiseBreakdown(attemptId, attempt.quizId);

    // Get attempt answers (these represent the selected questions)
    const attemptAnswers = await this.attemptAnswerModel.find({
      attemptId: new Types.ObjectId(attemptId),
    }).sort({ _id: 1 }).lean();

    // Get question IDs from attempt answers
    const questionIds = attemptAnswers.map((aa: any) => aa.questionId);

    // Get detailed questions - only those that were selected for this attempt
    const questions = await this.questionModel.find({
      _id: { $in: questionIds },
      isActive: true,
    }).lean();

    // Create a map for quick lookup
    const questionMap = new Map(questions.map((q: any) => [q._id.toString(), q]));

    console.log(`[getResult] Total selected questions: ${questions.length}`);
    console.log(`[getResult] Total attempt answers: ${attemptAnswers.length}`);

    // Map attempt answers to detailed questions maintaining order
    const detailedQuestions = attemptAnswers.map((attemptAnswer: any, index) => {
      const questionId = attemptAnswer.questionId.toString();
      const question = questionMap.get(questionId);
      
      if (!question) {
        return null;
      }

      // Calculate isCorrect if not already set in attemptAnswer
      let isCorrectValue = false;
      if (attemptAnswer) {
        if (attemptAnswer.isCorrect !== undefined && attemptAnswer.isCorrect !== null) {
          isCorrectValue = attemptAnswer.isCorrect;
        } else if (attemptAnswer.selectedOptionId !== null && attemptAnswer.selectedOptionId !== undefined) {
          // Calculate on the fly if not set
          isCorrectValue = attemptAnswer.selectedOptionId === question.correctOptionId;
        }
      }

      // Debug logging for first few questions
      if (index < 3) {
        console.log(`[getResult] Question ${index + 1}:`, {
          questionId: question._id.toString(),
          selectedOptionId: attemptAnswer?.selectedOptionId ?? null,
          correctOptionId: question.correctOptionId,
          isCorrect: isCorrectValue,
        });
      }

      return {
        questionNo: index + 1,
        questionId: question._id.toString(),
        questionText: question.questionText,
        imageUrl: question.questionImage,
        sectionId: question.sectionId,
        options: question.options,
        correctOptionId: question.correctOptionId,
        selectedOptionId: attemptAnswer?.selectedOptionId ?? null,
        isCorrect: isCorrectValue,
        marks: question.marks,
        negativeMarks: question.negativeMarks,
        marksObtained: attemptAnswer?.marksObtained ?? 0,
        markedForReview: attemptAnswer?.markedForReview || false,
      };
    }).filter((q: any) => q !== null);

    return {
      score: attempt.score,
      correct: attempt.totalCorrect,
      wrong: attempt.totalWrong,
      notAttempted: attempt.totalNotAttempted,
      sectionWise,
      questions: detailedQuestions,
    };
  }

  // Get leaderboard for a quiz
  async getLeaderboard(quizId: string, limit: number = 100) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const attempts = await this.attemptModel
      .find({
        quizId: new Types.ObjectId(quizId),
        status: { $in: [AttemptStatus.SUBMITTED, AttemptStatus.AUTO_SUBMITTED] },
        isEvaluated: true,
      })
      .populate('studentId', 'name email')
      .sort({ score: -1, submitTime: 1 }) // Higher score first, earlier submission first for tie
      .limit(limit)
      .lean();

    return attempts.map((attempt: any, index: number) => ({
      rank: index + 1,
      student: {
        id: attempt.studentId._id || attempt.studentId,
        name: attempt.studentId.name || 'Unknown',
        email: attempt.studentId.email || 'Unknown',
      },
      score: attempt.score,
      correct: attempt.totalCorrect,
      wrong: attempt.totalWrong,
      notAttempted: attempt.totalNotAttempted,
      submitTime: attempt.submitTime,
    }));
  }

  // Get section-wise breakdown
  private async getSectionWiseBreakdown(attemptId: string, quizId: Types.ObjectId) {
    const quiz = await this.quizModel.findById(quizId);
    if (!quiz) {
      return [];
    }

    // Get attempt answers (these represent the selected questions)
    const attemptAnswers = await this.attemptAnswerModel.find({
      attemptId: new Types.ObjectId(attemptId),
    }).populate('questionId', 'sectionId').lean();

    // Extract questions from attempt answers
    const questions = attemptAnswers
      .map((aa: any) => aa.questionId)
      .filter((q: any) => q !== null && q !== undefined);

    const sectionMap = new Map<
      string,
      { correct: number; wrong: number; notAttempted: number }
    >();

    // Initialize sections from quiz
    quiz.sections.forEach((section) => {
      sectionMap.set(section, { correct: 0, wrong: 0, notAttempted: 0 });
    });

    // Count answers by section - only for selected questions
    for (const attemptAnswer of attemptAnswers) {
      const question = (attemptAnswer as any).questionId;
      if (!question) continue;

      const sectionId = question.sectionId || question.section;
      if (!sectionId) continue;

      const sectionStats = sectionMap.get(sectionId) || {
        correct: 0,
        wrong: 0,
        notAttempted: 0,
      };

      if (!attemptAnswer.selectedOptionId || attemptAnswer.selectedOptionId === null || attemptAnswer.selectedOptionId === undefined) {
        sectionStats.notAttempted++;
      } else if (attemptAnswer.isCorrect) {
        sectionStats.correct++;
      } else {
        sectionStats.wrong++;
      }

      sectionMap.set(sectionId, sectionStats);
    }

    // Get section names
    const sections = await this.sectionModel.find({
      name: { $in: Array.from(sectionMap.keys()) },
    });

    const sectionNameMap = new Map(sections.map((s) => [s.name, s.description || s.name]));

    return Array.from(sectionMap.entries()).map(([sectionId, stats]) => ({
      section: sectionNameMap.get(sectionId) || sectionId,
      sectionId,
      correct: stats.correct,
      wrong: stats.wrong,
      notAttempted: stats.notAttempted,
    }));
  }

  // Evaluate attempt
  private async evaluateAttempt(attemptId: string) {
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

    // Get question IDs from attempt answers
    const questionIds = attemptAnswers.map(aa => aa.questionId);

    // Get questions - only those that were selected for this attempt
    const questions = await this.questionModel.find({
      _id: { $in: questionIds },
      isActive: true,
    });

    let totalScore = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalNotAttempted = 0;

    // Evaluate only selected questions
    for (const attemptAnswer of attemptAnswers) {
      const question = questions.find(
        (q) => q._id.toString() === attemptAnswer.questionId.toString(),
      );

      if (!question) {
        continue; // Skip if question not found (shouldn't happen)
      }

      if (!attemptAnswer.selectedOptionId || attemptAnswer.selectedOptionId === null || attemptAnswer.selectedOptionId === undefined) {
        totalNotAttempted++;
        // Update the attemptAnswer to mark it as not attempted
        await this.attemptAnswerModel.findByIdAndUpdate(attemptAnswer._id, {
          isCorrect: false,
          marksObtained: 0,
        });
        continue;
      }

      const isCorrect = attemptAnswer.selectedOptionId === question.correctOptionId;
      let marksObtained = 0;

      // All questions are 5 marks: correct = +5, wrong = 0
      // Always use 5 marks per question regardless of database value
      const questionMarks = 5;

      if (isCorrect) {
        // Correct answer: give full marks (5)
        marksObtained = questionMarks;
        totalScore += questionMarks;
        totalCorrect++;
      } else {
        // Wrong answer: no marks (no negative marking)
        marksObtained = 0;
        totalScore += 0; // No change to score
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
}

