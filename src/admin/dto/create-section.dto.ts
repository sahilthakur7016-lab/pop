import { IsNotEmpty, IsString, IsMongoId } from 'class-validator';

export class CreateSectionDto {
  @IsNotEmpty()
  @IsMongoId()
  quizId: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  description: string;
}

