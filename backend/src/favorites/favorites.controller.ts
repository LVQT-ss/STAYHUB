import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FavoritesService } from './favorites.service.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { Favorite } from '@prisma/client';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';

interface JwtUser {
  id: string;
  email: string;
  role: string;
}

@Controller('favorites')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('GUEST')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  async findAll(
    @CurrentUser() user: JwtUser,
    @Query() pagination: PaginationDto,
  ): Promise<PaginationResponse<Favorite>> {
    return this.favoritesService.findAll(user.id, pagination);
  }

  @Post(':propertyId')
  async add(
    @CurrentUser() user: JwtUser,
    @Param('propertyId') propertyId: string,
  ): Promise<Favorite> {
    return this.favoritesService.add(user.id, propertyId);
  }

  @Delete(':propertyId')
  async remove(
    @CurrentUser() user: JwtUser,
    @Param('propertyId') propertyId: string,
  ): Promise<Favorite> {
    return this.favoritesService.remove(user.id, propertyId);
  }
}
