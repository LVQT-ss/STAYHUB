import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { HostReplyDto } from './dto/host-reply.dto.js';
import { ReviewFilterDto } from './dto/review-filter.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { Review } from '@prisma/client';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';

interface JwtUser {
  id: string;
  email: string;
  role: string;
}

@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('properties/:propertyId/reviews')
  async findByProperty(
    @Param('propertyId') propertyId: string,
    @Query() filter: ReviewFilterDto,
  ): Promise<PaginationResponse<Review>> {
    return this.reviewsService.findByProperty(propertyId, filter);
  }

  @Post('bookings/:bookingId/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GUEST')
  async create(
    @Param('bookingId') bookingId: string,
    @CurrentUser() user: JwtUser,
    @Body() dto: CreateReviewDto,
  ): Promise<Review> {
    return this.reviewsService.create(bookingId, user.id, dto);
  }

  @Patch('reviews/:id/reply')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST')
  async addHostReply(
    @Param('id') id: string,
    @CurrentUser() user: JwtUser,
    @Body() dto: HostReplyDto,
  ): Promise<Review> {
    return this.reviewsService.addHostReply(id, user.id, dto);
  }

  @Delete('reviews/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async remove(@Param('id') id: string): Promise<Review> {
    return this.reviewsService.remove(id);
  }
}
