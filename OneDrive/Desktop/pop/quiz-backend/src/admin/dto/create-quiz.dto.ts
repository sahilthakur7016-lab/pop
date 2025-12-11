import { IsNotEmpty, IsString, IsNumber, IsArray, IsDateString, Min, IsOptional } from 'class-validator';

export class CreateQuizDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  duration?: number; // Optional - calculated dynamically based on questions (3 min per question)

  @IsOptional()
  @IsNumber()
  @Min(0)
  totalMarks?: number; // Optional - calculated dynamically based on questions (5 marks per question)

  @IsNotEmpty()
  @IsDateString()
  startTime: string;

  @IsNotEmpty()
  @IsDateString()
  endTime: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  sections?: string[]; // Optional - sections will be created separately per quiz
}

