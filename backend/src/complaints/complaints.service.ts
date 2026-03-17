import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ComplaintStatus } from '@prisma/client';
import { CreateComplaintDto } from './dto/create-complaint.dto.js';
import { UpdateComplaintStatusDto } from './dto/update-complaint-status.dto.js';
import { ComplaintFilterDto } from './dto/complaint-filter.dto.js';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';
import type { Complaint, Prisma } from '@prisma/client';

@Injectable()
export class ComplaintsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    dto: CreateComplaintDto,
  ): Promise<Complaint> {
    return this.prisma.complaint.create({
      data: {
        userId,
        subject: dto.subject,
        content: dto.content,
        images: dto.images ?? [],
        bookingRef: dto.bookingRef,
      },
    });
  }

  async findAll(
    userId: string,
    role: string,
    filter: ComplaintFilterDto,
  ): Promise<PaginationResponse<Complaint>> {
    const { page, limit, sortOrder, status } = filter;
    const skip = (page - 1) * limit;

    const where: Prisma.ComplaintWhereInput = {};

    // Non-admins only see their own complaints
    if (role !== 'ADMIN') {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    const [data, total] = await Promise.all([
      this.prisma.complaint.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: sortOrder },
        include: {
          user: {
            select: { id: true, fullName: true, email: true },
          },
        },
      }),
      this.prisma.complaint.count({ where }),
    ]);

    return new PaginationResponse(data, total, page, limit);
  }

  async findOne(
    id: string,
    userId: string,
    role: string,
  ): Promise<Complaint> {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });

    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    if (role !== 'ADMIN' && complaint.userId !== userId) {
      throw new ForbiddenException(
        'You can only view your own complaints',
      );
    }

    return complaint;
  }

  async updateStatus(
    id: string,
    dto: UpdateComplaintStatusDto,
  ): Promise<Complaint> {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    const data: Prisma.ComplaintUpdateInput = {
      status: dto.status,
    };

    if (dto.adminNote !== undefined) {
      data.adminNote = dto.adminNote;
    }

    if (
      dto.status === ComplaintStatus.RESOLVED ||
      dto.status === ComplaintStatus.CLOSED
    ) {
      data.resolvedAt = new Date();
    }

    return this.prisma.complaint.update({
      where: { id },
      data,
    });
  }
}
