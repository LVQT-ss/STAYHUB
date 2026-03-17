import { IsString, IsNotEmpty } from 'class-validator';

export class HostReplyDto {
  @IsString()
  @IsNotEmpty()
  hostReply!: string;
}
