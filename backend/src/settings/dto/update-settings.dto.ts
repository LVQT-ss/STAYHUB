import { IsObject, IsNotEmpty } from 'class-validator';
import type { Prisma } from '@prisma/client';

export class UpdateSettingsDto {
  @IsObject()
  @IsNotEmpty()
  settings!: Record<string, Prisma.InputJsonValue>;
}
