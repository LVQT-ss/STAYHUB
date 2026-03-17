import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PaymentMethod, PaymentStatus, BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BankTransferDto } from './dto/bank-transfer.dto.js';
import { MomoCallbackDto } from './dto/momo-callback.dto.js';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createMomoPayment(bookingId: string, userId: string) {
    const booking = await this.getBookingForPayment(bookingId, userId);

    const payment = await this.prisma.payment.create({
      data: {
        bookingId: booking.id,
        userId,
        amount: booking.totalAmount,
        method: PaymentMethod.MOMO,
        status: PaymentStatus.PENDING,
        currency: booking.currency,
      },
    });

    // Stub MoMo payment URL — replace with real MoMo API integration
    const momoPaymentUrl = `https://test-payment.momo.vn/v2/gateway/pay?orderId=${payment.id}&amount=${booking.totalAmount.toString()}`;

    return {
      payment,
      payUrl: momoPaymentUrl,
    };
  }

  async handleMomoCallback(data: MomoCallbackDto) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: data.orderId,
        method: PaymentMethod.MOMO,
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException('Payment already processed');
    }

    const isSuccess = data.resultCode === 0;

    const updatedPayment = await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: isSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILED,
        momoTransId: data.transId,
        paidAt: isSuccess ? new Date() : undefined,
      },
    });

    // If payment succeeded, update booking status to CONFIRMED
    if (isSuccess) {
      await this.prisma.booking.update({
        where: { id: payment.bookingId },
        data: {
          status: BookingStatus.CONFIRMED,
          confirmedAt: new Date(),
        },
      });
    }

    return updatedPayment;
  }

  async createBankTransfer(bookingId: string, userId: string, dto: BankTransferDto) {
    const booking = await this.getBookingForPayment(bookingId, userId);

    return this.prisma.payment.create({
      data: {
        bookingId: booking.id,
        userId,
        amount: booking.totalAmount,
        method: PaymentMethod.BANK_TRANSFER,
        status: PaymentStatus.PENDING,
        currency: booking.currency,
        bankTransRef: dto.bankTransRef,
        receiptImage: dto.receiptImage,
      },
      include: {
        booking: {
          select: { id: true, bookingNumber: true, totalAmount: true },
        },
      },
    });
  }

  async confirmPayment(paymentId: string, adminId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException(
        `Cannot confirm payment with status ${payment.status}`,
      );
    }

    const updatedPayment = await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: PaymentStatus.SUCCESS,
        confirmedById: adminId,
        confirmedAt: new Date(),
        paidAt: new Date(),
      },
    });

    // Auto-confirm the booking when payment is confirmed
    await this.prisma.booking.update({
      where: { id: payment.bookingId },
      data: {
        status: BookingStatus.CONFIRMED,
        confirmedAt: new Date(),
      },
    });

    return updatedPayment;
  }

  async findByBooking(bookingId: string) {
    return this.prisma.payment.findMany({
      where: { bookingId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll(
    filters: { status?: PaymentStatus; method?: PaymentMethod },
    pagination: { page: number; limit: number },
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.PaymentWhereInput = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.method) {
      where.method = filters.method;
    }

    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          booking: {
            select: {
              id: true,
              bookingNumber: true,
              guestName: true,
              guestEmail: true,
              property: { select: { id: true, name: true } },
            },
          },
        },
      }),
      this.prisma.payment.count({ where }),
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

  // --- Private helpers ---

  private async getBookingForPayment(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.guestId !== userId) {
      throw new BadRequestException('You can only pay for your own bookings');
    }

    if (
      booking.status !== BookingStatus.PENDING &&
      booking.status !== BookingStatus.CONFIRMED
    ) {
      throw new BadRequestException(
        `Cannot create payment for booking with status ${booking.status}`,
      );
    }

    // Check for existing successful payment
    const existingPayment = await this.prisma.payment.findFirst({
      where: {
        bookingId,
        status: PaymentStatus.SUCCESS,
      },
    });

    if (existingPayment) {
      throw new BadRequestException('Booking already has a successful payment');
    }

    return booking;
  }
}
