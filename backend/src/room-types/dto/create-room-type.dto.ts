import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsInt,
  IsNumber,
  IsBoolean,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRoomTypeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxGuests!: number;

  @IsString()
  @IsNotEmpty()
  bedType!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  area?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  pricePerNight!: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @Type(() => Number)
  @IsInt()
  @Min(1)
  totalRooms!: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
