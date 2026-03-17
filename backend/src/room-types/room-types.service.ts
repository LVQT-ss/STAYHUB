import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, RoomType, BlockedDate } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateRoomTypeDto } from './dto/create-room-type.dto.js';
import { UpdateRoomTypeDto } from './dto/update-room-type.dto.js';

export interface CalendarDay {
  date: string;
  bookedRooms: number;
  blockedRooms: number;
  availableRooms: number;
  isBlocked: boolean;
  blockReason: string | null;
}

@Injectable()
export class RoomTypesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(propertyId: string, dto: CreateRoomTypeDto): Promise<RoomType> {
    // Verify property exists
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return this.prisma.roomType.create({
      data: {
        propertyId,
        name: dto.name,
        description: dto.description,
        images: dto.images ?? [],
        maxGuests: dto.maxGuests,
        bedType: dto.bedType,
        area: dto.area,
        pricePerNight: dto.pricePerNight,
        currency: dto.currency ?? 'VND',
        amenities: dto.amenities ?? [],
        totalRooms: dto.totalRooms,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async findByProperty(propertyId: string): Promise<RoomType[]> {
    return this.prisma.roomType.findMany({
      where: { propertyId },
      orderBy: { pricePerNight: 'asc' },
    });
  }

  async findById(id: string): Promise<RoomType> {
    const roomType = await this.prisma.roomType.findUnique({
      where: { id },
      include: { property: true },
    });

    if (!roomType) {
      throw new NotFoundException('Room type not found');
    }

    return roomType;
  }

  async update(id: string, dto: UpdateRoomTypeDto): Promise<RoomType> {
    const roomType = await this.prisma.roomType.findUnique({ where: { id } });

    if (!roomType) {
      throw new NotFoundException('Room type not found');
    }

    return this.prisma.roomType.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string): Promise<RoomType> {
    const roomType = await this.prisma.roomType.findUnique({ where: { id } });

    if (!roomType) {
      throw new NotFoundException('Room type not found');
    }

    return this.prisma.roomType.delete({ where: { id } });
  }

  async blockDates(
    roomTypeId: string,
    dates: string[],
    reason?: string,
  ): Promise<BlockedDate[]> {
    const roomType = await this.prisma.roomType.findUnique({
      where: { id: roomTypeId },
    });

    if (!roomType) {
      throw new NotFoundException('Room type not found');
    }

    const blockedDates = await this.prisma.$transaction(
      dates.map((dateStr) =>
        this.prisma.blockedDate.upsert({
          where: {
            roomTypeId_date: {
              roomTypeId,
              date: new Date(dateStr),
            },
          },
          update: { reason: reason ?? null },
          create: {
            roomTypeId,
            date: new Date(dateStr),
            reason: reason ?? null,
          },
        }),
      ),
    );

    return blockedDates;
  }

  async unblockDates(roomTypeId: string, dates: string[]): Promise<{ count: number }> {
    const roomType = await this.prisma.roomType.findUnique({
      where: { id: roomTypeId },
    });

    if (!roomType) {
      throw new NotFoundException('Room type not found');
    }

    const result = await this.prisma.blockedDate.deleteMany({
      where: {
        roomTypeId,
        date: { in: dates.map((d) => new Date(d)) },
      },
    });

    return { count: result.count };
  }

  async getCalendar(
    roomTypeId: string,
    month: number,
    year: number,
  ): Promise<CalendarDay[]> {
    const roomType = await this.prisma.roomType.findUnique({
      where: { id: roomTypeId },
    });

    if (!roomType) {
      throw new NotFoundException('Room type not found');
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const [bookings, blockedDates] = await Promise.all([
      this.prisma.booking.findMany({
        where: {
          roomTypeId,
          status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
          checkIn: { lt: endDate },
          checkOut: { gt: startDate },
        },
        select: { checkIn: true, checkOut: true },
      }),
      this.prisma.blockedDate.findMany({
        where: {
          roomTypeId,
          date: { gte: startDate, lt: endDate },
        },
      }),
    ]);

    // Build a map of blocked dates
    const blockedMap = new Map<string, BlockedDate>();
    for (const bd of blockedDates) {
      const key = bd.date.toISOString().split('T')[0];
      blockedMap.set(key, bd);
    }

    const calendar: CalendarDay[] = [];
    const daysInMonth = new Date(year, month, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month - 1, day);
      const dateKey = currentDate.toISOString().split('T')[0];

      // Count bookings overlapping this date
      let bookedRooms = 0;
      for (const booking of bookings) {
        if (booking.checkIn <= currentDate && booking.checkOut > currentDate) {
          bookedRooms++;
        }
      }

      const blocked = blockedMap.get(dateKey);
      const blockedRooms = blocked ? 1 : 0;
      const availableRooms = Math.max(
        0,
        roomType.totalRooms - bookedRooms - blockedRooms,
      );

      calendar.push({
        date: dateKey,
        bookedRooms,
        blockedRooms,
        availableRooms,
        isBlocked: !!blocked,
        blockReason: blocked?.reason ?? null,
      });
    }

    return calendar;
  }

  async checkAvailability(
    roomTypeId: string,
    checkIn: string,
    checkOut: string,
  ): Promise<{ totalRooms: number; bookedRooms: number; blockedDates: number; availableRooms: number }> {
    const roomType = await this.prisma.roomType.findUnique({
      where: { id: roomTypeId },
    });

    if (!roomType) {
      throw new NotFoundException('Room type not found');
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    const [bookedCount, blockedCount] = await Promise.all([
      this.prisma.booking.count({
        where: {
          roomTypeId,
          status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
          checkIn: { lt: checkOutDate },
          checkOut: { gt: checkInDate },
        },
      }),
      this.prisma.blockedDate.count({
        where: {
          roomTypeId,
          date: { gte: checkInDate, lt: checkOutDate },
        },
      }),
    ]);

    const blockedRooms = blockedCount > 0 ? 1 : 0;
    const availableRooms = Math.max(0, roomType.totalRooms - bookedCount - blockedRooms);

    return {
      totalRooms: roomType.totalRooms,
      bookedRooms: bookedCount,
      blockedDates: blockedCount,
      availableRooms,
    };
  }
}
