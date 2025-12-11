import { IsNotEmpty, IsString, IsNumber, IsBoolean, IsOptional } from 'class-validator';

export class SaveAnswerDto {
  @IsNotEmpty()
  @IsString()
  questionId: string;

  @IsOptional()
  @IsNumber()
  selectedOptionId?: number;

  @IsOptional()
  @IsBoolean()
  markedForReview?: boolean;
}

