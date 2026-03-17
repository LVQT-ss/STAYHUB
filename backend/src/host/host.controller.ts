import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  HostService,
  HostStats,
  HostRevenueDetail,
} from './host.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';

interface JwtUser {
  id: string;
  email: string;
  role: string;
}

@Controller('host')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('HOST')
export class HostController {
  constructor(private readonly hostService: HostService) {}

  @Get('stats')
  async getStats(
    @CurrentUser() user: JwtUser,
  ): Promise<HostStats> {
    return this.hostService.getStats(user.id);
  }

  @Get('revenue')
  async getRevenue(
    @CurrentUser() user: JwtUser,
  ): Promise<HostRevenueDetail> {
    return this.hostService.getRevenue(user.id);
  }
}
