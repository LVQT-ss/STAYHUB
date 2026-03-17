import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingFilterDto } from './dto/booking-filter.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';

interface AuthUser {
  id: string;
  email: string;
  role: string;
}

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @Roles('GUEST')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthUser, @Query() filters: BookingFilterDto) {
    return this.bookingsService.findAll(user.id, user.role, filters);
  }

  @Get('stats')
  getStats(@CurrentUser() user: AuthUser) {
    if (user.role === 'ADMIN') {
      return this.bookingsService.getStats();
    }
    return this.bookingsService.getStats(user.id);
  }

  @Get(':id')
  findById(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.bookingsService.findById(id, user.id, user.role);
  }

  @Patch(':id/confirm')
  @Roles('HOST')
  confirm(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.bookingsService.confirm(id, user.id);
  }

  @Patch(':id/reject')
  @Roles('HOST')
  reject(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body('reason') reason?: string,
  ) {
    return this.bookingsService.reject(id, user.id, reason);
  }

  @Patch(':id/check-in')
  @Roles('HOST')
  checkIn(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.bookingsService.checkIn(id, user.id);
  }

  @Patch(':id/check-out')
  @Roles('HOST')
  checkOut(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.bookingsService.checkOut(id, user.id);
  }

  @Patch(':id/cancel')
  @Roles('GUEST')
  cancel(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.bookingsService.cancel(id, user.id);
  }
}
