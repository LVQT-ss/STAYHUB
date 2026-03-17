import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingStatus } from '@prisma/client';

export interface HostStats {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  checkedInBookings: number;
  revenueThisMonth: number;
  totalRevenue: number;
  avgRating: number;
  totalProperties: number;
  totalReviews: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  bookings: number;
}

export interface HostRevenueDetail {
  totalRevenue: number;
  monthlyRevenue: MonthlyRevenue[];
  payouts: PayoutSummary[];
  pendingPayout: number;
}

export interface PayoutSummary {
  id: string;
  amount: number;
  status: string;
  periodFrom: string;
  periodTo: string;
  processedAt: string | null;
  createdAt: string;
}

@Injectable()
export class HostService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(hostId: string): Promise<HostStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get all property IDs for this host
    const properties = await this.prisma.property.findMany({
      where: { hostId },
      select: { id: true, avgRating: true, reviewCount: true },
    });

    const propertyIds = properties.map((p) => p.id);

    const completedStatuses: BookingStatus[] = [
      BookingStatus.CHECKED_OUT,
      BookingStatus.CONFIRMED,
      BookingStatus.CHECKED_IN,
    ];

    const [
      totalBookings,
      pendingBookings,
      confirmedBookings,
      checkedInBookings,
      totalRevenueAgg,
      monthRevenueAgg,
    ] = await Promise.all([
      this.prisma.booking.count({
        where: { propertyId: { in: propertyIds } },
      }),
      this.prisma.booking.count({
        where: {
          propertyId: { in: propertyIds },
          status: BookingStatus.PENDING,
        },
      }),
      this.prisma.booking.count({
        where: {
          propertyId: { in: propertyIds },
          status: BookingStatus.CONFIRMED,
        },
      }),
      this.prisma.booking.count({
        where: {
          propertyId: { in: propertyIds },
          status: BookingStatus.CHECKED_IN,
        },
      }),
      this.prisma.booking.aggregate({
        where: {
          propertyId: { in: propertyIds },
          status: { in: completedStatuses },
        },
        _sum: { totalAmount: true },
      }),
      this.prisma.booking.aggregate({
        where: {
          propertyId: { in: propertyIds },
          status: { in: completedStatuses },
          createdAt: { gte: startOfMonth },
        },
        _sum: { totalAmount: true },
      }),
    ]);

    // Calculate average rating across all properties
    const totalReviews = properties.reduce(
      (sum, p) => sum + p.reviewCount,
      0,
    );
    const weightedRating =
      totalReviews > 0
        ? properties.reduce(
            (sum, p) => sum + Number(p.avgRating) * p.reviewCount,
            0,
          ) / totalReviews
        : 0;

    return {
      totalBookings,
      pendingBookings,
      confirmedBookings,
      checkedInBookings,
      revenueThisMonth: Number(monthRevenueAgg._sum.totalAmount ?? 0),
      totalRevenue: Number(totalRevenueAgg._sum.totalAmount ?? 0),
      avgRating: Math.round(weightedRating * 100) / 100,
      totalProperties: properties.length,
      totalReviews,
    };
  }

  async getRevenue(hostId: string): Promise<HostRevenueDetail> {
    const properties = await this.prisma.property.findMany({
      where: { hostId },
      select: { id: true },
    });

    const propertyIds = properties.map((p) => p.id);

    const completedStatuses: BookingStatus[] = [
      BookingStatus.CHECKED_OUT,
      BookingStatus.CONFIRMED,
      BookingStatus.CHECKED_IN,
    ];

    // Get all completed bookings for monthly breakdown
    const bookings = await this.prisma.booking.findMany({
      where: {
        propertyId: { in: propertyIds },
        status: { in: completedStatuses },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    // Group by month
    const monthlyMap = new Map<
      string,
      { revenue: number; bookings: number }
    >();

    let totalRevenue = 0;

    for (const booking of bookings) {
      const date = booking.createdAt;
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const entry = monthlyMap.get(monthKey) ?? {
        revenue: 0,
        bookings: 0,
      };
      const amount = Number(booking.totalAmount);
      entry.revenue += amount;
      entry.bookings += 1;
      totalRevenue += amount;
      monthlyMap.set(monthKey, entry);
    }

    const monthlyRevenue: MonthlyRevenue[] = Array.from(
      monthlyMap.entries(),
    ).map(([month, data]) => ({
      month,
      revenue: data.revenue,
      bookings: data.bookings,
    }));

    // Get payouts
    const payouts = await this.prisma.payout.findMany({
      where: { hostId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const payoutSummaries: PayoutSummary[] = payouts.map((p) => ({
      id: p.id,
      amount: Number(p.amount),
      status: p.status,
      periodFrom: p.periodFrom.toISOString(),
      periodTo: p.periodTo.toISOString(),
      processedAt: p.processedAt?.toISOString() ?? null,
      createdAt: p.createdAt.toISOString(),
    }));

    const completedPayouts = payouts
      .filter((p) => p.status === 'COMPLETED')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      totalRevenue,
      monthlyRevenue,
      payouts: payoutSummaries,
      pendingPayout: totalRevenue - completedPayouts,
    };
  }
}
