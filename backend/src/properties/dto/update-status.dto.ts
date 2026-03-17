import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PropertyStatus } from '@prisma/client';

export class UpdateStatusDto {
  @IsEnum(PropertyStatus)
  status!: PropertyStatus;

  @IsOptional()
  @IsString()
  rejectReason?: string;
}
