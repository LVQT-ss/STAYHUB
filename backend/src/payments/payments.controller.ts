import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PaymentStatus, PaymentMethod } from '@prisma/client';
import { PaymentsService } from './payments.service.js';
import { BankTransferDto } from './dto/bank-transfer.dto.js';
import { MomoCallbackDto } from './dto/momo-callback.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';

interface AuthUser {
  id: string;
  email: string;
  role: string;
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('momo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GUEST')
  createMomoPayment(
    @CurrentUser() user: AuthUser,
    @Body('bookingId') bookingId: string,
  ) {
    return this.paymentsService.createMomoPayment(bookingId, user.id);
  }

  @Post('momo/callback')
  handleMomoCallback(@Body() data: MomoCallbackDto) {
    return this.paymentsService.handleMomoCallback(data);
  }

  @Post('bank-transfer')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('GUEST')
  createBankTransfer(
    @CurrentUser() user: AuthUser,
    @Body() dto: BankTransferDto,
  ) {
    return this.paymentsService.createBankTransfer(dto.bookingId, user.id, dto);
  }

  @Patch(':id/confirm')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  confirmPayment(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.paymentsService.confirmPayment(id, user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findAll(
    @Query('status') status?: PaymentStatus,
    @Query('method') method?: PaymentMethod,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.paymentsService.findAll(
      { status, method },
      {
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 10,
      },
    );
  }

  @Get('booking/:bookingId')
  @UseGuards(JwtAuthGuard)
  findByBooking(@Param('bookingId') bookingId: string) {
    return this.paymentsService.findByBooking(bookingId);
  }
}
