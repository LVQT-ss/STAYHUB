import { IsOptional, IsString } from 'class-validator';

export class BankTransferDto {
  @IsString()
  bookingId!: string;

  @IsOptional()
  @IsString()
  bankTransRef?: string;

  @IsOptional()
  @IsString()
  receiptImage?: string;
}
