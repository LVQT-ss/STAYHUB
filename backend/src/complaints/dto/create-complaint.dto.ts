import {
  IsString,
  IsOptional,
  IsArray,
  ArrayMaxSize,
  IsNotEmpty,
} from 'class-validator';

export class CreateComplaintDto {
  @IsString()
  @IsNotEmpty()
  subject!: string;

  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  images?: string[];

  @IsOptional()
  @IsString()
  bookingRef?: string;
}
