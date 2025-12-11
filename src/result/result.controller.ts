import { Controller, Get, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ResultService } from './result.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../database/schemas/user.schema';

@ApiTags('Result')
@ApiBearerAuth('JWT-auth')
@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ResultController {
  constructor(private readonly resultService: ResultService) {}

  @Get('student/attempts/:attemptId/result')
  @Roles(UserRole.STUDENT)
  async getResult(@Param('attemptId') attemptId: string, @CurrentUser() user: any) {
    return this.resultService.getResult(attemptId, user.sub);
  }

  @Get('leaderboard/:quizId')
  async getLeaderboard(
    @Param('quizId') quizId: string,
    @Query('limit') limit?: number,
  ) {
    return this.resultService.getLeaderboard(quizId, limit ? parseInt(limit.toString(), 10) : 100);
  }
}

