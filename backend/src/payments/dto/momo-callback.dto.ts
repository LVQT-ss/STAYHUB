import { IsString, IsInt, IsOptional } from 'class-validator';

export class MomoCallbackDto {
  @IsString()
  partnerCode!: string;

  @IsString()
  orderId!: string;

  @IsString()
  requestId!: string;

  @IsInt()
  amount!: number;

  @IsString()
  orderInfo!: string;

  @IsString()
  orderType!: string;

  @IsString()
  transId!: string;

  @IsInt()
  resultCode!: number;

  @IsString()
  message!: string;

  @IsString()
  responseTime!: string;

  @IsOptional()
  @IsString()
  extraData?: string;

  @IsString()
  signature!: string;
}
