import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min, Max } from 'class-validator';

export class GenerateAIQuestionsDto {
  @ApiProperty({ description: 'Quiz ID to which questions will be added', example: '507f1f77bcf86cd799439011' })
  @IsNotEmpty({ message: 'Quiz ID is required' })
  @IsString({ message: 'Quiz ID must be a string' })
  quizId: string;

  @ApiProperty({ description: 'Section ID where questions will be added', example: 'quant' })
  @IsNotEmpty({ message: 'Section ID is required' })
  @IsString({ message: 'Section ID must be a string' })
  sectionId: string;

  @ApiProperty({ description: 'Topic or subject for question generation', example: 'C Programming Basics' })
  @IsNotEmpty({ message: 'Topic is required' })
  @IsString({ message: 'Topic must be a string' })
  topic: string;

  @ApiProperty({ description: 'Number of questions to generate (default: 10)', example: 10, default: 10 })
  @IsNumber({}, { message: 'Question count must be a number' })
  @Min(1, { message: 'At least 1 question must be generated' })
  @Max(20, { message: 'Maximum 20 questions can be generated at once' })
  questionCount?: number;

  @ApiProperty({ description: 'Difficulty level', example: 'medium', enum: ['easy', 'medium', 'hard'], default: 'medium' })
  @IsString({ message: 'Difficulty must be a string' })
  difficulty?: 'easy' | 'medium' | 'hard';
}

