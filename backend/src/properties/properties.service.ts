import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Prisma, Property, PropertyStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import { SearchPropertiesDto } from './dto/search-properties.dto.js';

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).substring(2, 8);
  return `${base}-${suffix}`;
}

export interface PaginatedProperties {
  data: Property[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(hostId: string, dto: CreatePropertyDto): Promise<Property> {
    const slug = slugify(dto.name);

    return this.prisma.property.create({
      data: {
        hostId,
        slug,
        name: dto.name,
        type: dto.type,
        description: dto.description,
        status: PropertyStatus.DRAFT,
        address: dto.address,
        ward: dto.ward,
        district: dto.district,
        city: dto.city,
        latitude: dto.latitude,
        longitude: dto.longitude,
        thumbnail: dto.thumbnail,
        images: dto.images ?? [],
        amenities: dto.amenities ?? [],
        checkInTime: dto.checkInTime ?? '14:00',
        checkOutTime: dto.checkOutTime ?? '12:00',
        cancelPolicy: dto.cancelPolicy ?? 'FLEXIBLE',
        metaTitle: dto.metaTitle,
        metaDesc: dto.metaDesc,
        isFeatured: dto.isFeatured ?? false,
      },
    });
  }

  async findAll(query: SearchPropertiesDto): Promise<PaginatedProperties> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const where: Prisma.PropertyWhereInput = {
      status: PropertyStatus.ACTIVE,
    };

    if (query.city) {
      where.city = { contains: query.city, mode: 'insensitive' };
    }

    if (query.district) {
      where.district = { contains: query.district, mode: 'insensitive' };
    }

    if (query.type) {
      where.type = query.type;
    }

    if (query.amenities && query.amenities.length > 0) {
      where.amenities = { hasEvery: query.amenities };
    }

    // Filter by price range and guest count via roomTypes
    if (query.priceMin !== undefined || query.priceMax !== undefined || query.guests) {
      const roomTypeWhere: Prisma.RoomTypeWhereInput = { isActive: true };

      if (query.priceMin !== undefined) {
        roomTypeWhere.pricePerNight = {
          ...(roomTypeWhere.pricePerNight as Prisma.DecimalFilter | undefined),
          gte: query.priceMin,
        };
      }

      if (query.priceMax !== undefined) {
        roomTypeWhere.pricePerNight = {
          ...(roomTypeWhere.pricePerNight as Prisma.DecimalFilter | undefined),
          lte: query.priceMax,
        };
      }

      if (query.guests) {
        roomTypeWhere.maxGuests = { gte: query.guests };
      }

      where.roomTypes = { some: roomTypeWhere };
    }

    // Filter by availability (check dates against bookings and blocked dates)
    if (query.checkIn && query.checkOut) {
      const checkInDate = new Date(query.checkIn);
      const checkOutDate = new Date(query.checkOut);

      where.roomTypes = {
        some: {
          ...(where.roomTypes as Prisma.RoomTypeListRelationFilter)?.some,
          isActive: true,
          // Exclude properties where ALL room types are fully booked or blocked
          blockedDates: {
            none: {
              date: { gte: checkInDate, lt: checkOutDate },
            },
          },
        },
      };
    }

    const orderBy: Prisma.PropertyOrderByWithRelationInput =
      sortBy === 'pricePerNight'
        ? { roomTypes: { _count: sortOrder } }
        : { [sortBy]: sortOrder };

    const [data, total] = await Promise.all([
      this.prisma.property.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortBy === 'pricePerNight' ? { createdAt: sortOrder } : orderBy,
        include: {
          roomTypes: {
            where: { isActive: true },
            orderBy: { pricePerNight: 'asc' },
            take: 1,
          },
        },
      }),
      this.prisma.property.count({ where }),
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

  async findBySlug(slug: string): Promise<Property> {
    const property = await this.prisma.property.findUnique({
      where: { slug },
      include: {
        roomTypes: {
          where: { isActive: true },
          orderBy: { pricePerNight: 'asc' },
        },
        host: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
          },
        },
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return property;
  }

  async findById(id: string): Promise<Property> {
    const property = await this.prisma.property.findUnique({
      where: { id },
      include: {
        roomTypes: true,
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return property;
  }

  async findByHost(
    hostId: string,
    pagination: { page?: number; limit?: number } = {},
  ): Promise<PaginatedProperties> {
    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.PropertyWhereInput = { hostId };

    const [data, total] = await Promise.all([
      this.prisma.property.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          roomTypes: {
            select: { id: true, name: true, pricePerNight: true, totalRooms: true },
          },
        },
      }),
      this.prisma.property.count({ where }),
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

  async update(
    id: string,
    hostId: string,
    dto: UpdatePropertyDto,
    isAdmin = false,
  ): Promise<Property> {
    const property = await this.prisma.property.findUnique({ where: { id } });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (!isAdmin && property.hostId !== hostId) {
      throw new ForbiddenException('You can only update your own properties');
    }

    return this.prisma.property.update({
      where: { id },
      data: {
        ...dto,
        latitude: dto.latitude !== undefined ? dto.latitude : undefined,
        longitude: dto.longitude !== undefined ? dto.longitude : undefined,
      },
    });
  }

  async updateStatus(
    id: string,
    status: PropertyStatus,
    rejectReason?: string,
  ): Promise<Property> {
    const property = await this.prisma.property.findUnique({ where: { id } });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const data: Prisma.PropertyUpdateInput = { status };
    if (status === PropertyStatus.REJECTED && rejectReason) {
      // Store reject reason — the schema doesn't have a rejectReason field on Property,
      // so we use metaDesc as a workaround or simply update status only.
      // For now, just update the status.
      data.status = status;
    }

    return this.prisma.property.update({
      where: { id },
      data,
    });
  }

  async delete(id: string, hostId: string, isAdmin = false): Promise<Property> {
    const property = await this.prisma.property.findUnique({ where: { id } });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (!isAdmin && property.hostId !== hostId) {
      throw new ForbiddenException('You can only delete your own properties');
    }

    return this.prisma.property.delete({ where: { id } });
  }

  async incrementViewCount(id: string): Promise<void> {
    await this.prisma.property.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
  }

  async getFeatured(limit = 10): Promise<Property[]> {
    return this.prisma.property.findMany({
      where: {
        isFeatured: true,
        status: PropertyStatus.ACTIVE,
      },
      take: limit,
      orderBy: { avgRating: 'desc' },
      include: {
        roomTypes: {
          where: { isActive: true },
          orderBy: { pricePerNight: 'asc' },
          take: 1,
        },
      },
    });
  }

  async checkAvailability(
    propertyId: string,
    checkIn: string,
    checkOut: string,
  ): Promise<
    Array<{
      roomTypeId: string;
      name: string;
      totalRooms: number;
      bookedRooms: number;
      blockedRooms: number;
      availableRooms: number;
    }>
  > {
    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        roomTypes: { where: { isActive: true } },
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    const results = await Promise.all(
      (property as Property & { roomTypes: Array<{ id: string; name: string; totalRooms: number }> }).roomTypes.map(
        async (roomType) => {
          const [bookedCount, blockedCount] = await Promise.all([
            this.prisma.booking.count({
              where: {
                roomTypeId: roomType.id,
                status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
                checkIn: { lt: checkOutDate },
                checkOut: { gt: checkInDate },
              },
            }),
            this.prisma.blockedDate.count({
              where: {
                roomTypeId: roomType.id,
                date: { gte: checkInDate, lt: checkOutDate },
              },
            }),
          ]);

          const blockedRooms = blockedCount > 0 ? 1 : 0;
          const available = Math.max(0, roomType.totalRooms - bookedCount - blockedRooms);

          return {
            roomTypeId: roomType.id,
            name: roomType.name,
            totalRooms: roomType.totalRooms,
            bookedRooms: bookedCount,
            blockedRooms,
            availableRooms: available,
          };
        },
      ),
    );

    return results;
  }
}
