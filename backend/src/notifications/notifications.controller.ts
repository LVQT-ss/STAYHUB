import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { Notification } from '@prisma/client';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';

interface JwtUser {
  id: string;
  email: string;
  role: string;
}

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  async findAll(
    @CurrentUser() user: JwtUser,
    @Query() pagination: PaginationDto,
  ): Promise<PaginationResponse<Notification>> {
    return this.notificationsService.findAll(user.id, pagination);
  }

  @Patch(':id/read')
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser() user: JwtUser,
  ): Promise<Notification> {
    return this.notificationsService.markAsRead(id, user.id);
  }

  @Patch('read-all')
  async markAllAsRead(
    @CurrentUser() user: JwtUser,
  ): Promise<{ count: number }> {
    return this.notificationsService.markAllAsRead(user.id);
  }
}
