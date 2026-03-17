import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RoomTypesService, CalendarDay } from './room-types.service.js';
import { CreateRoomTypeDto } from './dto/create-room-type.dto.js';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto.js';
import { BlockDatesDto } from './dto/block-dates.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RoomType, BlockedDate } from '@prisma/client';

@Controller()
export class RoomTypesController {
  constructor(private readonly roomTypesService: RoomTypesService) {}

  @Get('properties/:propertyId/room-types')
  async findByProperty(
    @Param('propertyId') propertyId: string,
  ): Promise<RoomType[]> {
    return this.roomTypesService.findByProperty(propertyId);
  }

  @Post('properties/:propertyId/room-types')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  async create(
    @Param('propertyId') propertyId: string,
    @Body() dto: CreateRoomTypeDto,
  ): Promise<RoomType> {
    return this.roomTypesService.create(propertyId, dto);
  }

  @Patch('room-types/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateRoomTypeDto,
  ): Promise<RoomType> {
    return this.roomTypesService.update(id, dto);
  }

  @Delete('room-types/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string): Promise<void> {
    await this.roomTypesService.delete(id);
  }

  @Post('room-types/:id/block-dates')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  async blockDates(
    @Param('id') id: string,
    @Body() dto: BlockDatesDto,
  ): Promise<BlockedDate[]> {
    return this.roomTypesService.blockDates(id, dto.dates, dto.reason);
  }

  @Delete('room-types/:id/block-dates')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  async unblockDates(
    @Param('id') id: string,
    @Body() dto: BlockDatesDto,
  ): Promise<{ count: number }> {
    return this.roomTypesService.unblockDates(id, dto.dates);
  }

  @Get('room-types/:id/calendar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  async getCalendar(
    @Param('id') id: string,
    @Query('month') month: string,
    @Query('year') year: string,
  ): Promise<CalendarDay[]> {
    return this.roomTypesService.getCalendar(
      id,
      parseInt(month, 10),
      parseInt(year, 10),
    );
  }
}
