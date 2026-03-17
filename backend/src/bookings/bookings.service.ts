import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { EmailService, BookingEmailData } from '../email/email.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingFilterDto } from './dto/booking-filter.dto.js';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
  ) {}

  async create(guestId: string, dto: CreateBookingDto) {
    const checkIn = new Date(dto.checkIn);
    const checkOut = new Date(dto.checkOut);

    if (checkOut <= checkIn) {
      throw new BadRequestException('checkOut must be after checkIn');
    }

    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24),
    );

    return this.prisma.$transaction(async (tx) => {
      // Fetch room type with property
      const roomType = await tx.roomType.findUnique({
        where: { id: dto.roomTypeId },
        include: { property: true },
      });

      if (!roomType) {
        throw new NotFoundException('Room type not found');
      }

      if (roomType.propertyId !== dto.propertyId) {
        throw new BadRequestException(
          'Room type does not belong to the specified property',
        );
      }

      if (!roomType.isActive) {
        throw new BadRequestException('Room type is not available');
      }

      // Check for blocked dates in the requested range
      const blockedDates = await tx.blockedDate.count({
        where: {
          roomTypeId: dto.roomTypeId,
          date: {
            gte: checkIn,
            lt: checkOut,
          },
        },
      });

      if (blockedDates > 0) {
        throw new BadRequestException(
          'Some dates in the requested range are blocked',
        );
      }

      // Count overlapping bookings to prevent overbooking
      const overlappingBookings = await tx.booking.count({
        where: {
          roomTypeId: dto.roomTypeId,
          status: {
            notIn: [
              BookingStatus.CANCELLED,
              BookingStatus.REFUNDED,
              BookingStatus.NO_SHOW,
            ],
          },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
        },
      });

      if (overlappingBookings >= roomType.totalRooms) {
        throw new BadRequestException(
          'No rooms available for the selected dates',
        );
      }

      // Generate booking number: BK-YYYYMMDD-NNN
      const today = new Date();
      const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
      const startOfDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
      );
      const endOfDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 1,
      );

      const todayBookingCount = await tx.booking.count({
        where: {
          createdAt: {
            gte: startOfDay,
            lt: endOfDay,
          },
        },
      });

      const bookingNumber = `BK-${dateStr}-${String(todayBookingCount + 1).padStart(3, '0')}`;

      // Snapshot price and calculate total
      const pricePerNight = roomType.pricePerNight;
      const totalAmount = new Prisma.Decimal(pricePerNight.toNumber() * nights);

      return tx.booking.create({
        data: {
          bookingNumber,
          guestId,
          propertyId: dto.propertyId,
          roomTypeId: dto.roomTypeId,
          checkIn,
          checkOut,
          nights,
          adults: dto.adults,
          children: dto.children,
          pricePerNight,
          totalAmount,
          currency: roomType.currency,
          guestName: dto.guestName,
          guestEmail: dto.guestEmail,
          guestPhone: dto.guestPhone,
          guestNote: dto.guestNote,
          status: BookingStatus.PENDING,
        },
        include: {
          property: { select: { id: true, name: true, slug: true } },
          roomType: { select: { id: true, name: true } },
        },
      });
    });
  }

  async findAll(userId: string, role: string, filters: BookingFilterDto) {
    const { status, propertyId, dateFrom, dateTo, page, limit, sortBy, sortOrder } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.BookingWhereInput = {};

    // Role-based filtering
    if (role === 'GUEST') {
      where.guestId = userId;
    } else if (role === 'HOST') {
      where.property = { hostId: userId };
    }
    // ADMIN sees all — no extra filter

    if (status) {
      where.status = status;
    }

    if (propertyId) {
      where.propertyId = propertyId;
    }

    if (dateFrom || dateTo) {
      where.checkIn = {};
      if (dateFrom) {
        where.checkIn.gte = new Date(dateFrom);
      }
      if (dateTo) {
        where.checkIn.lte = new Date(dateTo);
      }
    }

    const orderBy: Prisma.BookingOrderByWithRelationInput = {};
    const sortField = sortBy ?? 'createdAt';
    if (
      sortField === 'createdAt' ||
      sortField === 'checkIn' ||
      sortField === 'totalAmount'
    ) {
      orderBy[sortField] = sortOrder;
    } else {
      orderBy.createdAt = sortOrder;
    }

    const [data, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          property: { select: { id: true, name: true, slug: true } },
          roomType: { select: { id: true, name: true } },
          payments: { select: { id: true, status: true, method: true, amount: true } },
        },
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string, userId: string, role: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        property: {
          select: { id: true, name: true, slug: true, hostId: true, cancelPolicy: true },
        },
        roomType: { select: { id: true, name: true, images: true } },
        payments: true,
        guest: { select: { id: true, fullName: true, email: true, avatar: true } },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    // Role-based access
    if (role === 'GUEST' && booking.guestId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (role === 'HOST' && booking.property.hostId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return booking;
  }

  async confirm(id: string, hostId: string) {
    const booking = await this.getBookingForHost(id, hostId);

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException(
        `Cannot confirm booking with status ${booking.status}`,
      );
    }

    const updated = await this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CONFIRMED,
        confirmedAt: new Date(),
      },
      include: {
        property: { select: { name: true } },
        roomType: { select: { name: true } },
      },
    });

    // Send confirmation email (non-blocking)
    this.email
      .sendBookingConfirmation(this.toEmailData(updated))
      .catch(() => {});

    return updated;
  }

  async reject(id: string, hostId: string, reason?: string) {
    const booking = await this.getBookingForHost(id, hostId);

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException(
        `Cannot reject booking with status ${booking.status}`,
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelReason: reason ?? 'Rejected by host',
      },
    });
  }

  async checkIn(id: string, hostId: string) {
    const booking = await this.getBookingForHost(id, hostId);

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException(
        `Cannot check in booking with status ${booking.status}`,
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CHECKED_IN,
        checkedInAt: new Date(),
      },
    });
  }

  async checkOut(id: string, hostId: string) {
    const booking = await this.getBookingForHost(id, hostId);

    if (booking.status !== BookingStatus.CHECKED_IN) {
      throw new BadRequestException(
        `Cannot check out booking with status ${booking.status}`,
      );
    }

    const updated = await this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CHECKED_OUT,
        checkedOutAt: new Date(),
      },
      include: {
        property: { select: { name: true } },
        roomType: { select: { name: true } },
      },
    });

    // Send review invite email 1 hour later would be ideal (scheduler),
    // but for now we send immediately (non-blocking)
    const reviewUrl = `https://stayhub.vn/account/bookings/${updated.id}`;
    this.email
      .sendReviewInvite(
        {
          guestName: updated.guestName,
          guestEmail: updated.guestEmail,
          bookingNumber: updated.bookingNumber,
          propertyName: updated.property.name,
        },
        reviewUrl,
      )
      .catch(() => {});

    return updated;
  }

  async cancel(id: string, guestId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        property: { select: { cancelPolicy: true } },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.guestId !== guestId) {
      throw new ForbiddenException('Access denied');
    }

    if (
      booking.status !== BookingStatus.PENDING &&
      booking.status !== BookingStatus.CONFIRMED
    ) {
      throw new BadRequestException(
        `Cannot cancel booking with status ${booking.status}`,
      );
    }

    // Cancellation policy check
    const now = new Date();
    const checkInDate = new Date(booking.checkIn);
    const hoursUntilCheckIn =
      (checkInDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    const policy = booking.property.cancelPolicy;

    let freeCancellation = false;

    if (policy === 'FLEXIBLE') {
      // Free cancellation if more than 24 hours before check-in
      freeCancellation = hoursUntilCheckIn > 24;
    } else if (policy === 'MODERATE') {
      // Free cancellation if more than 3 days before check-in
      freeCancellation = hoursUntilCheckIn > 72;
    } else if (policy === 'STRICT') {
      // Free cancellation if more than 7 days before check-in
      freeCancellation = hoursUntilCheckIn > 168;
    }

    if (!freeCancellation && booking.status === BookingStatus.CONFIRMED) {
      throw new BadRequestException(
        `Cancellation not allowed under "${policy}" policy. ` +
          `Check-in is less than the required notice period.`,
      );
    }

    const updated = await this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelReason: 'Cancelled by guest',
      },
      include: {
        property: { select: { name: true } },
        roomType: { select: { name: true } },
      },
    });

    // Send cancellation email (non-blocking)
    this.email
      .sendBookingCancellation(this.toEmailData(updated))
      .catch(() => {});

    return updated;
  }

  async getStats(hostId?: string) {
    const where: Prisma.BookingWhereInput = {};

    if (hostId) {
      where.property = { hostId };
    }

    const statusCounts = await this.prisma.booking.groupBy({
      by: ['status'],
      where,
      _count: { status: true },
    });

    const stats: Record<string, number> = {};
    for (const val of Object.values(BookingStatus)) {
      stats[val] = 0;
    }
    for (const row of statusCounts) {
      stats[row.status] = row._count.status;
    }

    const totalRevenue = await this.prisma.booking.aggregate({
      where: {
        ...where,
        status: {
          in: [
            BookingStatus.CONFIRMED,
            BookingStatus.CHECKED_IN,
            BookingStatus.CHECKED_OUT,
          ],
        },
      },
      _sum: { totalAmount: true },
    });

    return {
      byStatus: stats,
      totalBookings: Object.values(stats).reduce((a, b) => a + b, 0),
      totalRevenue: totalRevenue._sum.totalAmount ?? new Prisma.Decimal(0),
    };
  }

  // --- Private helpers ---

  private async getBookingForHost(id: string, hostId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        property: { select: { hostId: true } },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.property.hostId !== hostId) {
      throw new ForbiddenException('Access denied');
    }

    return booking;
  }

  private toEmailData(
    booking: {
      guestName: string;
      guestEmail: string;
      bookingNumber: string;
      checkIn: Date;
      checkOut: Date;
      nights: number;
      totalAmount: { toNumber?: () => number } | number;
      currency: string;
      property: { name: string };
      roomType: { name: string };
    },
  ): BookingEmailData {
    const amount =
      typeof booking.totalAmount === 'number'
        ? booking.totalAmount
        : typeof booking.totalAmount?.toNumber === 'function'
          ? booking.totalAmount.toNumber()
          : Number(booking.totalAmount);

    return {
      guestName: booking.guestName,
      guestEmail: booking.guestEmail,
      bookingNumber: booking.bookingNumber,
      propertyName: booking.property.name,
      roomTypeName: booking.roomType.name,
      checkIn: booking.checkIn.toLocaleDateString('vi-VN'),
      checkOut: booking.checkOut.toLocaleDateString('vi-VN'),
      nights: booking.nights,
      totalAmount: new Intl.NumberFormat('vi-VN').format(amount),
      currency: booking.currency,
    };
  }
}
