import { IsArray, IsDateString, IsOptional, IsString } from 'class-validator';

export class BlockDatesDto {
  @IsArray()
  @IsDateString({}, { each: true })
  dates!: string[];

  @IsOptional()
  @IsString()
  reason?: string;
}
