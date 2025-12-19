import { IsNotEmpty, IsString, IsArray, IsNumber, IsEnum, IsOptional, ValidateNested, Min, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuestionType, Difficulty } from '../../database/schemas/question.schema';

export class OptionDto {
  @ApiProperty({ description: 'Option ID (must be unique within question)', example: 1 })
  @IsNotEmpty({ message: 'Option ID is required' })
  @IsNumber({}, { message: 'Option ID must be a number' })
  id: number;

  @ApiProperty({ description: 'Option text', example: 'Option A' })
  @IsNotEmpty({ message: 'Option text is required' })
  @IsString({ message: 'Option text must be a string' })
  text: string;
}

export class CreateQuestionDto {
  @ApiProperty({ description: 'Quiz ID to which this question belongs', example: '507f1f77bcf86cd799439011' })
  @IsNotEmpty({ message: 'Quiz ID is required' })
  @IsString({ message: 'Quiz ID must be a string' })
  quizId: string;

  @ApiProperty({ description: 'Section ID (must be one of the sections in the quiz)', example: 'quant', enum: ['quant', 'verbal', 'lr', 'di'] })
  @IsNotEmpty({ message: 'Section ID is required' })
  @IsString({ message: 'Section ID must be a string' })
  sectionId: string;

  @ApiProperty({ description: 'Question text', example: 'What is 2 + 2?' })
  @IsNotEmpty({ message: 'Question text is required' })
  @IsString({ message: 'Question text must be a string' })
  questionText: string;

  @ApiPropertyOptional({ description: 'Optional image URL for the question', example: 'https://example.com/question-image.png' })
  @IsOptional()
  @IsString({ message: 'Question image must be a string' })
  questionImage?: string;

  @ApiProperty({ 
    description: 'Array of options (minimum 2, maximum 6)', 
    type: [OptionDto],
    example: [
      { id: 1, text: 'Option 1' },
      { id: 2, text: 'Option 2' },
      { id: 3, text: 'Option 3' },
      { id: 4, text: 'Option 4' }
    ]
  })
  @IsNotEmpty({ message: 'Options are required' })
  @IsArray({ message: 'Options must be an array' })
  @ArrayMinSize(2, { message: 'At least 2 options are required' })
  @ArrayMaxSize(6, { message: 'Maximum 6 options allowed' })
  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  options: OptionDto[];

  @ApiProperty({ description: 'ID of the correct option (must match one of the option IDs)', example: 2 })
  @IsNotEmpty({ message: 'Correct option ID is required' })
  @IsNumber({}, { message: 'Correct option ID must be a number' })
  correctOptionId: number;

  @ApiPropertyOptional({ 
    description: 'Difficulty level of the question', 
    enum: Difficulty, 
    default: Difficulty.MEDIUM,
    example: 'medium'
  })
  @IsOptional()
  @IsEnum(Difficulty, { message: 'Difficulty must be one of: easy, medium, hard' })
  difficulty?: Difficulty;

  @ApiProperty({ description: 'Marks awarded for correct answer', example: 3, minimum: 0 })
  @IsNotEmpty({ message: 'Marks are required' })
  @IsNumber({}, { message: 'Marks must be a number' })
  @Min(0, { message: 'Marks cannot be negative' })
  marks: number;

  @ApiPropertyOptional({ 
    description: 'Negative marks for wrong answer (usually negative number)', 
    example: -1,
    default: 0
  })
  @IsOptional()
  @IsNumber({}, { message: 'Negative marks must be a number' })
  negativeMarks?: number;

  @ApiPropertyOptional({ 
    description: 'Type of question', 
    enum: QuestionType, 
    default: QuestionType.MCQ,
    example: 'mcq'
  })
  @IsOptional()
  @IsEnum(QuestionType, { message: 'Type must be one of: mcq, numeric, typed' })
  type?: QuestionType;
}
