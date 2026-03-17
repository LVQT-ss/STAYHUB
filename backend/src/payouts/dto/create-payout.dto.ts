import {
  IsString,
  IsNumber,
  IsDateString,
  IsNotEmpty,
  IsPositive,
} from 'class-validator';

export class CreatePayoutDto {
  @IsString()
  @IsNotEmpty()
  hostId!: string;

  @IsNumber()
  @IsPositive()
  amount!: number;

  @IsDateString()
  periodFrom!: string;

  @IsDateString()
  periodTo!: string;
}
