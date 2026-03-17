import { IsOptional, IsEnum } from 'class-validator';
import { ComplaintStatus } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto.js';

export class ComplaintFilterDto extends PaginationDto {
  @IsOptional()
  @IsEnum(ComplaintStatus)
  status?: ComplaintStatus;
}
