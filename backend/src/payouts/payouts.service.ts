import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePayoutDto } from './dto/create-payout.dto.js';
import { PayoutFilterDto } from './dto/payout-filter.dto.js';
import { PaginationResponse } from '../common/dto/pagination-response.dto.js';
import type { Payout, Prisma } from '@prisma/client';

@Injectable()
export class PayoutsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    filter: PayoutFilterDto,
  ): Promise<PaginationResponse<Payout>> {
    const { page, limit, sortOrder, status, hostId } = filter;
    const skip = (page - 1) * limit;

    const where: Prisma.PayoutWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (hostId) {
      where.hostId = hostId;
    }

    const [data, total] = await Promise.all([
      this.prisma.payout.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: sortOrder },
        include: {
          host: {
            select: {
              id: true,
              fullName: true,
              email: true,
              bankName: true,
              bankAccount: true,
              bankHolder: true,
            },
          },
        },
      }),
      this.prisma.payout.count({ where }),
    ]);

    return new PaginationResponse(data, total, page, limit);
  }

  async create(dto: CreatePayoutDto): Promise<Payout> {
    const host = await this.prisma.user.findUnique({
      where: { id: dto.hostId },
    });

    if (!host) {
      throw new NotFoundException('Host not found');
    }

    if (host.role !== 'HOST') {
      throw new BadRequestException('User is not a host');
    }

    if (!host.bankName || !host.bankAccount || !host.bankHolder) {
      throw new BadRequestException(
        'Host does not have complete bank information',
      );
    }

    return this.prisma.payout.create({
      data: {
        hostId: dto.hostId,
        amount: dto.amount,
        bankName: host.bankName,
        bankAccount: host.bankAccount,
        bankHolder: host.bankHolder,
        periodFrom: new Date(dto.periodFrom),
        periodTo: new Date(dto.periodTo),
      },
      include: {
        host: {
          select: {
            id: true,
            fullName: true,
            email: true,
            bankName: true,
            bankAccount: true,
            bankHolder: true,
          },
        },
      },
    });
  }

  async complete(id: string): Promise<Payout> {
    const payout = await this.prisma.payout.findUnique({
      where: { id },
    });

    if (!payout) {
      throw new NotFoundException('Payout not found');
    }

    if (payout.status === 'COMPLETED') {
      throw new BadRequestException('Payout is already completed');
    }

    return this.prisma.payout.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        processedAt: new Date(),
      },
    });
  }
}
