import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ComplaintsService } from './complaints.service.js';
import { CreateComplaintDto } from './dto/create-complaint.dto.js';
import { UpdateComplaintStatusDto } from './dto/update-complaint-status.dto.js';
import { ComplaintFilterDto } from './dto/complaint-filter.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { Complaint } from '@prisma/client';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';

interface JwtUser {
  id: string;
  email: string;
  role: string;
}

@Controller('complaints')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ComplaintsController {
  constructor(private readonly complaintsService: ComplaintsService) {}

  @Post()
  @Roles('GUEST', 'HOST')
  async create(
    @CurrentUser() user: JwtUser,
    @Body() dto: CreateComplaintDto,
  ): Promise<Complaint> {
    return this.complaintsService.create(user.id, dto);
  }

  @Get()
  @Roles('GUEST', 'HOST', 'ADMIN')
  async findAll(
    @CurrentUser() user: JwtUser,
    @Query() filter: ComplaintFilterDto,
  ): Promise<PaginationResponse<Complaint>> {
    return this.complaintsService.findAll(user.id, user.role, filter);
  }

  @Get(':id')
  @Roles('GUEST', 'HOST', 'ADMIN')
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: JwtUser,
  ): Promise<Complaint> {
    return this.complaintsService.findOne(id, user.id, user.role);
  }

  @Patch(':id/status')
  @Roles('ADMIN')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateComplaintStatusDto,
  ): Promise<Complaint> {
    return this.complaintsService.updateStatus(id, dto);
  }
}
