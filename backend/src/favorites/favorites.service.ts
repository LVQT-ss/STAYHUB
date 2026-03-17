import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';
import type { Favorite } from '@prisma/client';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    userId: string,
    pagination: PaginationDto,
  ): Promise<PaginationResponse<Favorite>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where = { userId };

    const [data, total] = await Promise.all([
      this.prisma.favorite.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: {
              id: true,
              name: true,
              slug: true,
              thumbnail: true,
              city: true,
              district: true,
              avgRating: true,
              reviewCount: true,
            },
          },
        },
      }),
      this.prisma.favorite.count({ where }),
    ]);

    return new PaginationResponse(data, total, page, limit);
  }

  async add(userId: string, propertyId: string): Promise<Favorite> {
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const existing = await this.prisma.favorite.findUnique({
      where: { userId_propertyId: { userId, propertyId } },
    });

    if (existing) {
      throw new ConflictException('Property is already in favorites');
    }

    return this.prisma.favorite.create({
      data: { userId, propertyId },
    });
  }

  async remove(userId: string, propertyId: string): Promise<Favorite> {
    const favorite = await this.prisma.favorite.findUnique({
      where: { userId_propertyId: { userId, propertyId } },
    });

    if (!favorite) {
      throw new NotFoundException('Favorite not found');
    }

    return this.prisma.favorite.delete({
      where: { userId_propertyId: { userId, propertyId } },
    });
  }
}
