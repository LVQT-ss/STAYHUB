import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ReportsService,
  RevenueReport,
  PropertyReport,
  CityReport,
  HostReport,
} from './reports.service.js';
import { DateRangeDto } from './dto/date-range.dto.js';
import { TopListDto } from './dto/top-list.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('revenue')
  async getRevenue(
    @Query() dto: DateRangeDto,
  ): Promise<RevenueReport> {
    return this.reportsService.getRevenue(dto);
  }

  @Get('properties')
  async getTopProperties(
    @Query() dto: TopListDto,
  ): Promise<PropertyReport[]> {
    return this.reportsService.getTopProperties(dto);
  }

  @Get('cities')
  async getTopCities(
    @Query() dto: TopListDto,
  ): Promise<CityReport[]> {
    return this.reportsService.getTopCities(dto);
  }

  @Get('hosts')
  async getTopHosts(
    @Query() dto: TopListDto,
  ): Promise<HostReport[]> {
    return this.reportsService.getTopHosts(dto);
  }
}
