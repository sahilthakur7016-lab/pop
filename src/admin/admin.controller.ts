import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../database/schemas/user.schema';
import { CreateSectionDto } from './dto/create-section.dto';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { GenerateAIQuestionsDto } from './dto/generate-ai-questions.dto';
import { diskStorage } from 'multer';
import { extname } from 'path';

@ApiTags('Admin')
@ApiBearerAuth('JWT-auth')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Section Management
  @Post('sections')
  @HttpCode(HttpStatus.CREATED)
  async createSection(@Body() createSectionDto: CreateSectionDto) {
    return this.adminService.createSection(createSectionDto);
  }

  @Get('sections')
  @ApiOperation({ summary: 'Get all active sections (optionally filtered by quizId)' })
  @ApiResponse({ status: 200, description: 'List of active sections' })
  async getAllSections(@Query('quizId') quizId?: string) {
    return this.adminService.getAllSections(quizId);
  }

  @Get('quizzes/:quizId/sections')
  @ApiOperation({ summary: 'Get all sections for a specific quiz' })
  @ApiResponse({ status: 200, description: 'List of sections for the quiz' })
  async getQuizSections(@Param('quizId') quizId: string) {
    return this.adminService.getQuizSections(quizId);
  }

  @Put('sections/:sectionId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a section' })
  @ApiResponse({ status: 200, description: 'Section updated successfully' })
  async updateSection(
    @Param('sectionId') sectionId: string,
    @Body() updateData: { name?: string; description?: string },
  ) {
    return this.adminService.updateSection(sectionId, updateData);
  }

  @Delete('sections/:sectionId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a section (soft delete)' })
  @ApiResponse({ status: 200, description: 'Section deleted successfully' })
  @ApiResponse({ status: 404, description: 'Section not found' })
  @ApiResponse({ status: 400, description: 'Cannot delete section - it is being used in quizzes' })
  async deleteSection(@Param('sectionId') sectionId: string) {
    return this.adminService.deleteSection(sectionId);
  }

  // Quiz Management
  @Post('quizzes')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new quiz' })
  async createQuiz(@Body() createQuizDto: CreateQuizDto, @CurrentUser() user: any) {
    return this.adminService.createQuiz(createQuizDto, user.sub);
  }

  @Get('quizzes')
  @ApiOperation({ summary: 'Get all quizzes (all quizzes for superadmin, own quizzes for regular admin)' })
  @ApiResponse({ status: 200, description: 'List of quizzes' })
  async getAllQuizzes(@CurrentUser() user: any) {
    return this.adminService.getAllQuizzesByAdmin(user.sub, user.role);
  }

  @Get('dashboard/stats')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard statistics' })
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('quizzes/:quizId/attempts')
  @ApiOperation({ summary: 'Get all student attempts for a quiz (superadmin can view any quiz, regular admin can only view their own)' })
  @ApiResponse({ status: 200, description: 'List of student attempts' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async getQuizAttempts(@Param('quizId') quizId: string, @CurrentUser() user: any) {
    return this.adminService.getQuizAttempts(quizId, user.sub, user.role);
  }

  @Get('quizzes/:quizId')
  @ApiOperation({ summary: 'Get quiz details by ID' })
  @ApiResponse({ status: 200, description: 'Quiz details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async getQuizById(@Param('quizId') quizId: string) {
    return this.adminService.getQuizById(quizId);
  }

  @Put('quizzes/:quizId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a quiz (only by quiz creator)' })
  @ApiResponse({ status: 200, description: 'Quiz updated successfully' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  async updateQuiz(
    @Param('quizId') quizId: string,
    @Body() updateData: Partial<CreateQuizDto>,
    @CurrentUser() user: any,
  ) {
    return this.adminService.updateQuiz(quizId, updateData, user.sub, user.role);
  }

  @Patch('quizzes/:quizId/publish')
  @ApiOperation({ summary: 'Publish a quiz' })
  @ApiResponse({ status: 200, description: 'Quiz published successfully' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async publishQuiz(@Param('quizId') quizId: string) {
    return this.adminService.publishQuiz(quizId);
  }

  @Delete('quizzes/:quizId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a quiz (superadmin can delete any quiz, regular admin can only delete their own)' })
  @ApiResponse({ status: 200, description: 'Quiz deleted successfully' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  @ApiResponse({ status: 400, description: 'Cannot delete quiz with attempts' })
  async deleteQuiz(@Param('quizId') quizId: string, @CurrentUser() user: any) {
    return this.adminService.deleteQuiz(quizId, user.sub, user.role);
  }

  // Question Management
  @Post('questions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create a new question',
    description: 'Add a question to a specific section of a quiz. All fields like marks, negative marks, difficulty, and type can be set by admin.'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Question created successfully',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        quizId: '507f1f77bcf86cd799439012',
        sectionId: 'quant',
        questionText: 'What is 2 + 2?',
        options: [
          { id: 1, text: '3' },
          { id: 2, text: '4' },
          { id: 3, text: '5' },
          { id: 4, text: '6' }
        ],
        correctOptionId: 2,
        marks: 3,
        negativeMarks: -1,
        difficulty: 'medium',
        type: 'mcq',
        isActive: true
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async createQuestion(@Body() createQuestionDto: CreateQuestionDto) {
    return this.adminService.createQuestion(createQuestionDto);
  }

  @Get('quizzes/:quizId/questions')
  @ApiOperation({ 
    summary: 'Get all questions for a quiz',
    description: 'Retrieve all questions grouped by section for a specific quiz'
  })
  @ApiResponse({ status: 200, description: 'Questions retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async getQuestionsByQuiz(@Param('quizId') quizId: string) {
    return this.adminService.getQuestionsByQuiz(quizId);
  }

  @Get('questions/:questionId')
  @ApiOperation({ summary: 'Get a specific question by ID' })
  @ApiResponse({ status: 200, description: 'Question retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Question not found' })
  async getQuestionById(@Param('questionId') questionId: string) {
    return this.adminService.getQuestionById(questionId);
  }

  @Put('questions/:questionId')
  @ApiOperation({ 
    summary: 'Update a question',
    description: 'Update any field of an existing question. Admin can modify marks, negative marks, difficulty, type, options, etc.'
  })
  @ApiResponse({ status: 200, description: 'Question updated successfully' })
  @ApiResponse({ status: 404, description: 'Question not found' })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  async updateQuestion(
    @Param('questionId') questionId: string,
    @Body() updateData: Partial<CreateQuestionDto>,
  ) {
    return this.adminService.updateQuestion(questionId, updateData);
  }

  @Delete('questions/:questionId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a question (soft delete)' })
  @ApiResponse({ status: 200, description: 'Question deleted successfully' })
  @ApiResponse({ status: 404, description: 'Question not found' })
  async deleteQuestion(@Param('questionId') questionId: string) {
    return this.adminService.deleteQuestion(questionId);
  }

  @Post('questions/bulk')
  @ApiOperation({ summary: 'Bulk upload questions from CSV file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'CSV file containing questions',
        },
        quizId: {
          type: 'string',
          description: 'Quiz ID to add questions to',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
          cb(null, true);
        } else {
          cb(new Error('Only CSV files are allowed'), false);
        }
      },
    }),
  )
  async bulkUploadQuestions(
    @UploadedFile() file: Express.Multer.File,
    @Body('quizId') quizId: string,
    @CurrentUser() user: any,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    return this.adminService.bulkUploadQuestions(file, quizId, user.sub);
  }

  @Post('questions/generate-ai')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Generate questions using AI (OpenAI)' })
  @ApiResponse({ status: 201, description: 'Questions generated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed or OpenAI error' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async generateAIQuestions(
    @Body() generateDto: GenerateAIQuestionsDto,
    @CurrentUser() user: any,
  ) {
    return this.adminService.generateAIQuestions(generateDto, user.sub, user.role);
  }

  // Student Access Management
  @Get('students')
  @ApiOperation({ summary: 'Get all students (for managing quiz access)' })
  @ApiResponse({ status: 200, description: 'List of all active students' })
  async getAllStudents() {
    return this.adminService.getAllStudents();
  }

  @Get('quizzes/:quizId/allowed-students')
  @ApiOperation({ summary: 'Get allowed students for a quiz' })
  @ApiResponse({ status: 200, description: 'List of allowed students for the quiz' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async getAllowedStudents(@Param('quizId') quizId: string, @CurrentUser() user: any) {
    return this.adminService.getAllowedStudents(quizId, user.sub, user.role);
  }

  @Post('quizzes/:quizId/allowed-students')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add students to allowed list for a quiz' })
  @ApiResponse({ status: 200, description: 'Students added successfully' })
  @ApiResponse({ status: 400, description: 'Invalid student IDs' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async addAllowedStudents(
    @Param('quizId') quizId: string,
    @Body('studentIds') studentIds: string[],
    @CurrentUser() user: any,
  ) {
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      throw new BadRequestException('studentIds must be a non-empty array');
    }
    return this.adminService.addAllowedStudents(quizId, studentIds, user.sub, user.role);
  }

  @Delete('quizzes/:quizId/allowed-students')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove students from allowed list for a quiz' })
  @ApiResponse({ status: 200, description: 'Students removed successfully' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async removeAllowedStudents(
    @Param('quizId') quizId: string,
    @Body('studentIds') studentIds: string[],
    @CurrentUser() user: any,
  ) {
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      throw new BadRequestException('studentIds must be a non-empty array');
    }
    return this.adminService.removeAllowedStudents(quizId, studentIds, user.sub, user.role);
  }

  @Patch('quizzes/:quizId/make-open-to-all')
  @ApiOperation({ summary: 'Make quiz open to all students (clear allowed list)' })
  @ApiResponse({ status: 200, description: 'Quiz is now open to all students' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  async makeQuizOpenToAll(@Param('quizId') quizId: string, @CurrentUser() user: any) {
    return this.adminService.makeQuizOpenToAll(quizId, user.sub, user.role);
  }

  @Patch('attempts/:attemptId/approve-result')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve result viewing for a student attempt (only by quiz creator)' })
  @ApiResponse({ status: 200, description: 'Result approved successfully' })
  @ApiResponse({ status: 403, description: 'Access denied - not the quiz creator' })
  @ApiResponse({ status: 404, description: 'Attempt not found' })
  async approveResult(@Param('attemptId') attemptId: string, @CurrentUser() user: any) {
    return this.adminService.approveResult(attemptId, user.sub, user.role);
  }

  // Superadmin endpoints
  @Get('superadmin/admins')
  @ApiOperation({ summary: 'Get all admins (superadmin only)' })
  @ApiResponse({ status: 200, description: 'List of all admins' })
  @ApiResponse({ status: 403, description: 'Access denied - superadmin only' })
  async getAllAdmins(@CurrentUser() user: any) {
    // Check if user is superadmin
    if (user.role !== UserRole.SUPERADMIN) {
      throw new ForbiddenException('Only superadmin can access this endpoint');
    }
    return this.adminService.getAllAdmins();
  }

  @Delete('superadmin/admins/:adminId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete an admin and all their data (superadmin only)' })
  @ApiResponse({ status: 200, description: 'Admin and all their data deleted successfully' })
  @ApiResponse({ status: 403, description: 'Access denied - superadmin only' })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 400, description: 'Cannot delete superadmin' })
  async deleteAdmin(@Param('adminId') adminId: string, @CurrentUser() user: any) {
    // Check if user is superadmin
    if (user.role !== UserRole.SUPERADMIN) {
      throw new ForbiddenException('Only superadmin can delete admins');
    }
    return this.adminService.deleteAdmin(adminId, user.sub);
  }

  @Get('superadmin/users')
  @ApiOperation({ summary: 'Get all users (students and admins) - superadmin only' })
  @ApiResponse({ status: 200, description: 'List of all users' })
  @ApiResponse({ status: 403, description: 'Access denied - superadmin only' })
  async getAllUsers(@CurrentUser() user: any) {
    if (user.role !== UserRole.SUPERADMIN) {
      throw new ForbiddenException('Only superadmin can access this endpoint');
    }
    return this.adminService.getAllUsers();
  }

  @Delete('superadmin/users/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete any user (student or admin) and all their data - superadmin only' })
  @ApiResponse({ status: 200, description: 'User and all their data deleted successfully' })
  @ApiResponse({ status: 403, description: 'Access denied - superadmin only' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 400, description: 'Cannot delete superadmin' })
  async deleteUser(@Param('userId') userId: string, @CurrentUser() user: any) {
    if (user.role !== UserRole.SUPERADMIN) {
      throw new ForbiddenException('Only superadmin can delete users');
    }
    return this.adminService.deleteUser(userId, user.sub);
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get leaderboard - all students ranked by score and attempt time' })
  @ApiResponse({ status: 200, description: 'Leaderboard data' })
  async getLeaderboard(@CurrentUser() user: any) {
    return this.adminService.getLeaderboard(user.sub, user.role);
  }

  @Get('payments/history')
  @ApiOperation({ summary: 'Get payment history - all student payments with summary' })
  @ApiResponse({ status: 200, description: 'Payment history data' })
  async getPaymentHistory() {
    return this.adminService.getPaymentHistory();
  }
}

