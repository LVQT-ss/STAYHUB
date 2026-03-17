import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateSettingsDto } from './dto/update-settings.dto.js';
import type { Setting } from '@prisma/client';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Setting[]> {
    return this.prisma.setting.findMany({
      orderBy: { key: 'asc' },
    });
  }

  async update(dto: UpdateSettingsDto): Promise<Setting[]> {
    const operations = Object.entries(dto.settings).map(
      ([key, value]) =>
        this.prisma.setting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        }),
    );

    return Promise.all(operations);
  }
}
