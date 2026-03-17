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
import { PropertiesService } from './properties.service.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import { SearchPropertiesDto } from './dto/search-properties.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Property } from '@prisma/client';
import { PaginatedProperties } from './properties.service.js';

interface RequestUser {
  id: string;
  email: string;
  role: string;
}

@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Get()
  async findAll(@Query() query: SearchPropertiesDto): Promise<PaginatedProperties> {
    return this.propertiesService.findAll(query);
  }

  @Get('featured')
  async getFeatured(@Query('limit') limit?: string): Promise<Property[]> {
    const parsedLimit = limit ? parseInt(limit, 10) : 10;
    return this.propertiesService.getFeatured(parsedLimit);
  }

  @Get(':slug')
  async findBySlug(@Param('slug') slug: string): Promise<Property> {
    const property = await this.propertiesService.findBySlug(slug);
    // Fire and forget — don't await to avoid slowing down response
    void this.propertiesService.incrementViewCount(property.id);
    return property;
  }

  @Get(':id/availability')
  async checkAvailability(
    @Param('id') id: string,
    @Query('checkIn') checkIn: string,
    @Query('checkOut') checkOut: string,
  ): Promise<
    Array<{
      roomTypeId: string;
      name: string;
      totalRooms: number;
      bookedRooms: number;
      blockedRooms: number;
      availableRooms: number;
    }>
  > {
    return this.propertiesService.checkAvailability(id, checkIn, checkOut);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  async create(
    @CurrentUser() user: RequestUser,
    @Body() dto: CreatePropertyDto,
  ): Promise<Property> {
    return this.propertiesService.create(user.id, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
    @Body() dto: UpdatePropertyDto,
  ): Promise<Property> {
    const isAdmin = user.role === 'ADMIN';
    return this.propertiesService.update(id, user.id, dto, isAdmin);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('HOST', 'ADMIN')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<void> {
    const isAdmin = user.role === 'ADMIN';
    await this.propertiesService.delete(id, user.id, isAdmin);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusDto,
  ): Promise<Property> {
    return this.propertiesService.updateStatus(id, dto.status, dto.rejectReason);
  }
}
