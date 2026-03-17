import {
  IsInt,
  IsString,
  IsArray,
  IsOptional,
  Min,
  Max,
  ArrayMaxSize,
} from 'class-validator';

export class CreateReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  overallRating!: number;

  @IsInt()
  @Min(1)
  @Max(5)
  cleanlinessRating!: number;

  @IsInt()
  @Min(1)
  @Max(5)
  locationRating!: number;

  @IsInt()
  @Min(1)
  @Max(5)
  serviceRating!: number;

  @IsInt()
  @Min(1)
  @Max(5)
  valueRating!: number;

  @IsString()
  content!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  images?: string[];
}
