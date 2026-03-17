import {
  IsString,
  IsDateString,
  IsInt,
  Min,
  IsOptional,
  IsEmail,
} from 'class-validator';

export class CreateBookingDto {
  @IsString()
  propertyId!: string;

  @IsString()
  roomTypeId!: string;

  @IsDateString()
  checkIn!: string;

  @IsDateString()
  checkOut!: string;

  @IsInt()
  @Min(1)
  adults!: number;

  @IsInt()
  @Min(0)
  children!: number;

  @IsString()
  guestName!: string;

  @IsEmail()
  guestEmail!: string;

  @IsString()
  guestPhone!: string;

  @IsOptional()
  @IsString()
  guestNote?: string;
}
