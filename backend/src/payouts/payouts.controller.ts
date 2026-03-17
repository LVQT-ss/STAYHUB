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
import { PayoutsService } from './payouts.service.js';
import { CreatePayoutDto } from './dto/create-payout.dto.js';
import { PayoutFilterDto } from './dto/payout-filter.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import type { Payout } from '@prisma/client';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';

@Controller('payouts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class PayoutsController {
  constructor(private readonly payoutsService: PayoutsService) {}

  @Get()
  async findAll(
    @Query() filter: PayoutFilterDto,
  ): Promise<PaginationResponse<Payout>> {
    return this.payoutsService.findAll(filter);
  }

  @Post()
  async create(@Body() dto: CreatePayoutDto): Promise<Payout> {
    return this.payoutsService.create(dto);
  }

  @Patch(':id/complete')
  async complete(@Param('id') id: string): Promise<Payout> {
    return this.payoutsService.complete(id);
  }
}
