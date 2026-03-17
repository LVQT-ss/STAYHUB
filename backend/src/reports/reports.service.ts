import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { DateRangeDto } from './dto/date-range.dto.js';
import { TopListDto } from './dto/top-list.dto.js';
import { BookingStatus, PaymentStatus } from '@prisma/client';
import type { Prisma } from '@prisma/client';

export interface RevenueReport {
  totalRevenue: number;
  totalBookings: number;
  avgBookingValue: number;
  periodFrom: string;
  periodTo: string;
}

export interface PropertyReport {
  propertyId: string;
  propertyName: string;
  city: string;
  totalBookings: number;
  totalRevenue: number;
}

export interface CityReport {
  city: string;
  totalBookings: number;
  totalProperties: number;
}

export interface HostReport {
  hostId: string;
  hostName: string;
  email: string;
  totalRevenue: number;
  totalBookings: number;
  propertyCount: number;
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private buildDateFilter(
    dto: DateRangeDto,
  ): Prisma.BookingWhereInput {
    const where: Prisma.BookingWhereInput = {};

    if (dto.dateFrom || dto.dateTo) {
      where.createdAt = {};
      if (dto.dateFrom) {
        where.createdAt.gte = new Date(dto.dateFrom);
      }
      if (dto.dateTo) {
        where.createdAt.lte = new Date(dto.dateTo);
      }
    }

    return where;
  }

  async getRevenue(dto: DateRangeDto): Promise<RevenueReport> {
    const dateFilter = this.buildDateFilter(dto);

    const completedStatuses: BookingStatus[] = [
      BookingStatus.CHECKED_OUT,
      BookingStatus.CONFIRMED,
      BookingStatus.CHECKED_IN,
    ];

    const where: Prisma.BookingWhereInput = {
      ...dateFilter,
      status: { in: completedStatuses },
    };

    const aggregation = await this.prisma.booking.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: { id: true },
      _avg: { totalAmount: true },
    });

    const now = new Date();
    const periodFrom =
      dto.dateFrom ?? new Date(now.getFullYear(), 0, 1).toISOString();
    const periodTo = dto.dateTo ?? now.toISOString();

    return {
      totalRevenue: Number(aggregation._sum.totalAmount ?? 0),
      totalBookings: aggregation._count.id,
      avgBookingValue: Number(aggregation._avg.totalAmount ?? 0),
      periodFrom,
      periodTo,
    };
  }

  async getTopProperties(dto: TopListDto): Promise<PropertyReport[]> {
    const dateFilter = this.buildDateFilter(dto);

    const completedStatuses: BookingStatus[] = [
      BookingStatus.CHECKED_OUT,
      BookingStatus.CONFIRMED,
      BookingStatus.CHECKED_IN,
    ];

    const bookings = await this.prisma.booking.groupBy({
      by: ['propertyId'],
      where: {
        ...dateFilter,
        status: { in: completedStatuses },
      },
      _sum: { totalAmount: true },
      _count: { id: true },
      orderBy: { _sum: { totalAmount: 'desc' } },
      take: dto.limit,
    });

    const propertyIds = bookings.map((b) => b.propertyId);
    const properties = await this.prisma.property.findMany({
      where: { id: { in: propertyIds } },
      select: { id: true, name: true, city: true },
    });

    const propertyMap = new Map(
      properties.map((p) => [p.id, p]),
    );

    return bookings.map((b) => {
      const property = propertyMap.get(b.propertyId);
      return {
        propertyId: b.propertyId,
        propertyName: property?.name ?? 'Unknown',
        city: property?.city ?? 'Unknown',
        totalBookings: b._count.id,
        totalRevenue: Number(b._sum.totalAmount ?? 0),
      };
    });
  }

  async getTopCities(dto: TopListDto): Promise<CityReport[]> {
    const dateFilter = this.buildDateFilter(dto);

    const completedStatuses: BookingStatus[] = [
      BookingStatus.CHECKED_OUT,
      BookingStatus.CONFIRMED,
      BookingStatus.CHECKED_IN,
    ];

    // Get bookings with property city info
    const bookings = await this.prisma.booking.findMany({
      where: {
        ...dateFilter,
        status: { in: completedStatuses },
      },
      select: {
        id: true,
        property: {
          select: { city: true },
        },
      },
    });

    const cityMap = new Map<string, { bookings: number }>();

    for (const booking of bookings) {
      const city = booking.property.city;
      const entry = cityMap.get(city) ?? { bookings: 0 };
      entry.bookings += 1;
      cityMap.set(city, entry);
    }

    // Get property counts per city
    const propertyCounts = await this.prisma.property.groupBy({
      by: ['city'],
      _count: { id: true },
    });

    const propertyCountMap = new Map(
      propertyCounts.map((p) => [p.city, p._count.id]),
    );

    const results: CityReport[] = Array.from(cityMap.entries())
      .map(([city, data]) => ({
        city,
        totalBookings: data.bookings,
        totalProperties: propertyCountMap.get(city) ?? 0,
      }))
      .sort((a, b) => b.totalBookings - a.totalBookings)
      .slice(0, dto.limit);

    return results;
  }

  async getTopHosts(dto: TopListDto): Promise<HostReport[]> {
    const dateFilter = this.buildDateFilter(dto);

    const completedStatuses: BookingStatus[] = [
      BookingStatus.CHECKED_OUT,
      BookingStatus.CONFIRMED,
      BookingStatus.CHECKED_IN,
    ];

    // Get bookings joined with property to find hostId
    const bookings = await this.prisma.booking.findMany({
      where: {
        ...dateFilter,
        status: { in: completedStatuses },
      },
      select: {
        totalAmount: true,
        property: {
          select: { hostId: true },
        },
      },
    });

    const hostMap = new Map<
      string,
      { revenue: number; bookings: number }
    >();

    for (const booking of bookings) {
      const hostId = booking.property.hostId;
      const entry = hostMap.get(hostId) ?? {
        revenue: 0,
        bookings: 0,
      };
      entry.revenue += Number(booking.totalAmount);
      entry.bookings += 1;
      hostMap.set(hostId, entry);
    }

    const hostIds = Array.from(hostMap.keys());
    const hosts = await this.prisma.user.findMany({
      where: { id: { in: hostIds } },
      select: { id: true, fullName: true, email: true },
    });

    const hostInfoMap = new Map(hosts.map((h) => [h.id, h]));

    // Get property counts per host
    const propertyCounts = await this.prisma.property.groupBy({
      by: ['hostId'],
      where: { hostId: { in: hostIds } },
      _count: { id: true },
    });

    const propertyCountMap = new Map(
      propertyCounts.map((p) => [p.hostId, p._count.id]),
    );

    const results: HostReport[] = Array.from(hostMap.entries())
      .map(([hostId, data]) => {
        const host = hostInfoMap.get(hostId);
        return {
          hostId,
          hostName: host?.fullName ?? 'Unknown',
          email: host?.email ?? 'Unknown',
          totalRevenue: data.revenue,
          totalBookings: data.bookings,
          propertyCount: propertyCountMap.get(hostId) ?? 0,
        };
      })
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, dto.limit);

    return results;
  }
}
