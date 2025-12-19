import { IsNotEmpty, IsString, IsBoolean } from 'class-validator';

export class MarkReviewDto {
  @IsNotEmpty()
  @IsString()
  questionId: string;

  @IsNotEmpty()
  @IsBoolean()
  markedForReview: boolean;
}

