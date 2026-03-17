import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { PropertiesModule } from './properties/properties.module.js';
import { RoomTypesModule } from './room-types/room-types.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { ComplaintsModule } from './complaints/complaints.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { PayoutsModule } from './payouts/payouts.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { HostModule } from './host/host.module.js';
import { EmailModule } from './email/email.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    PrismaModule,
    EmailModule,
    AuthModule,
    UsersModule,
    PropertiesModule,
    RoomTypesModule,
    BookingsModule,
    PaymentsModule,
    ReviewsModule,
    FavoritesModule,
    ComplaintsModule,
    NotificationsModule,
    PayoutsModule,
    ReportsModule,
    SettingsModule,
    HostModule,
  ],
})
export class AppModule {}
