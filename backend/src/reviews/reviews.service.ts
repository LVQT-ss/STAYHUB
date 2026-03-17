import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingStatus } from '@prisma/client';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { HostReplyDto } from './dto/host-reply.dto.js';
import { ReviewFilterDto } from './dto/review-filter.dto.js';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';
import type { Review } from '@prisma/client';
import type { Prisma } from '@prisma/client';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByProperty(
    propertyId: string,
    filter: ReviewFilterDto,
  ): Promise<PaginationResponse<Review>> {
    const { page, limit, sortBy, sortOrder, minRating } = filter;
    const skip = (page - 1) * limit;

    const where: Prisma.ReviewWhereInput = {
      propertyId,
      isApproved: true,
    };

    if (minRating) {
      where.overallRating = { gte: minRating };
    }

    const orderBy: Prisma.ReviewOrderByWithRelationInput =
      sortBy === 'overallRating'
        ? { overallRating: sortOrder }
        : { createdAt: sortOrder };

    const [data, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          guest: {
            select: { id: true, fullName: true, avatar: true },
          },
        },
      }),
      this.prisma.review.count({ where }),
    ]);

    return new PaginationResponse(data, total, page, limit);
  }

  async create(
    bookingId: string,
    guestId: string,
    dto: CreateReviewDto,
  ): Promise<Review> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { review: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.guestId !== guestId) {
      throw new ForbiddenException('You can only review your own bookings');
    }

    if (booking.status !== BookingStatus.CHECKED_OUT) {
      throw new BadRequestException(
        'You can only review after checkout',
      );
    }

    if (booking.review) {
      throw new BadRequestException(
        'A review already exists for this booking',
      );
    }

    const review = await this.prisma.review.create({
      data: {
        bookingId,
        guestId,
        propertyId: booking.propertyId,
        overallRating: dto.overallRating,
        cleanlinessRating: dto.cleanlinessRating,
        locationRating: dto.locationRating,
        serviceRating: dto.serviceRating,
        valueRating: dto.valueRating,
        content: dto.content,
        images: dto.images ?? [],
      },
      include: {
        guest: {
          select: { id: true, fullName: true, avatar: true },
        },
      },
    });

    // Update property aggregate ratings
    const aggregation = await this.prisma.review.aggregate({
      where: { propertyId: booking.propertyId, isApproved: true },
      _avg: { overallRating: true },
      _count: { id: true },
    });

    await this.prisma.property.update({
      where: { id: booking.propertyId },
      data: {
        avgRating: aggregation._avg.overallRating ?? 0,
        reviewCount: aggregation._count.id,
      },
    });

    return review;
  }

  async addHostReply(
    reviewId: string,
    hostId: string,
    dto: HostReplyDto,
  ): Promise<Review> {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
      include: { property: { select: { hostId: true } } },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.property.hostId !== hostId) {
      throw new ForbiddenException(
        'You can only reply to reviews on your own properties',
      );
    }

    return this.prisma.review.update({
      where: { id: reviewId },
      data: {
        hostReply: dto.hostReply,
        hostRepliedAt: new Date(),
      },
    });
  }

  async remove(id: string): Promise<Review> {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    const deleted = await this.prisma.review.delete({ where: { id } });

    // Recalculate property stats
    const aggregation = await this.prisma.review.aggregate({
      where: { propertyId: review.propertyId, isApproved: true },
      _avg: { overallRating: true },
      _count: { id: true },
    });

    await this.prisma.property.update({
      where: { id: review.propertyId },
      data: {
        avgRating: aggregation._avg.overallRating ?? 0,
        reviewCount: aggregation._count.id,
      },
    });

    return deleted;
  }
}
