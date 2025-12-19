import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StudentService } from './student.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../database/schemas/user.schema';
import { SaveAnswerDto } from './dto/save-answer.dto';
import { MarkReviewDto } from './dto/mark-review.dto';
import { LogType } from '../database/schemas/quiz-log.schema';

@ApiTags('Student')
@ApiBearerAuth('JWT-auth')
@Controller('student')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STUDENT)
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Get('quizzes')
  @ApiOperation({ summary: 'Get all available quizzes for student' })
  @ApiResponse({ status: 200, description: 'List of available quizzes' })
  async getAvailableQuizzes(@CurrentUser() user: any) {
    console.log(`[StudentController] getAvailableQuizzes called for user: ${user.email} (${user.sub})`);
    const result = await this.studentService.getAvailableQuizzes(user.sub);
    console.log(`[StudentController] Returning ${result.length} quizzes`);
    return result;
  }

  @Get('quizzes/:quizId/question-count')
  @ApiOperation({ summary: 'Get question count and sections for a quiz' })
  @ApiResponse({ status: 200, description: 'Question count and sections for the quiz' })
  async getQuizQuestionCount(@Param('quizId') quizId: string, @CurrentUser() user: any) {
    console.log(`[StudentController] getQuizQuestionCount called for quizId: ${quizId}`);
    return this.studentService.getQuizQuestionCount(quizId, user.sub);
  }

  @Get('quizzes/:quizId/sections')
  @ApiOperation({ summary: 'Get sections for a quiz' })
  @ApiResponse({ status: 200, description: 'Sections for the quiz with question counts' })
  async getQuizSections(@Param('quizId') quizId: string, @CurrentUser() user: any) {
    return this.studentService.getQuizSections(quizId, user.sub);
  }

  @Post('quizzes/:quizId/start')
  @HttpCode(HttpStatus.CREATED)
  async startQuiz(
    @Param('quizId') quizId: string,
    @Body() body: { questionCount?: number; selectedSections?: string[] },
    @CurrentUser() user: any,
  ) {
    return this.studentService.startQuiz(quizId, user.sub, body.questionCount, body.selectedSections);
  }

  @Get('attempts/:attemptId/sections')
  @ApiOperation({ summary: 'Get sections info for an attempt' })
  @ApiResponse({ status: 200, description: 'Sections with question numbers' })
  async getAttemptSections(
    @Param('attemptId') attemptId: string,
    @CurrentUser() user: any,
  ) {
    return this.studentService.getAttemptSections(attemptId, user.sub);
  }

  @Get('attempts/:attemptId/questions/:questionNo')
  async getQuestion(
    @Param('attemptId') attemptId: string,
    @Param('questionNo') questionNo: number,
    @CurrentUser() user: any,
  ) {
    return this.studentService.getQuestion(attemptId, questionNo, user.sub);
  }

  @Post('attempts/:attemptId/answer')
  @HttpCode(HttpStatus.OK)
  async saveAnswer(
    @Param('attemptId') attemptId: string,
    @Body() saveAnswerDto: SaveAnswerDto,
    @CurrentUser() user: any,
  ) {
    return this.studentService.saveAnswer(attemptId, saveAnswerDto, user.sub);
  }

  @Post('attempts/:attemptId/review')
  @HttpCode(HttpStatus.OK)
  async markForReview(
    @Param('attemptId') attemptId: string,
    @Body() markReviewDto: MarkReviewDto,
    @CurrentUser() user: any,
  ) {
    return this.studentService.markForReview(attemptId, markReviewDto, user.sub);
  }

  @Get('attempts/:attemptId/remaining-time')
  async getRemainingTime(@Param('attemptId') attemptId: string, @CurrentUser() user: any) {
    return this.studentService.getRemainingTime(attemptId, user.sub);
  }

  @Post('attempts/:attemptId/submit')
  @HttpCode(HttpStatus.OK)
  async submitQuiz(@Param('attemptId') attemptId: string, @CurrentUser() user: any) {
    return this.studentService.submitQuiz(attemptId, user.sub);
  }

  @Post('attempts/:attemptId/log')
  @HttpCode(HttpStatus.OK)
  async logActivity(
    @Param('attemptId') attemptId: string,
    @Query('type') type: LogType,
    @Body() metadata: any,
    @CurrentUser() user: any,
  ) {
    return this.studentService.logActivity(attemptId, user.sub, type, metadata);
  }
}

