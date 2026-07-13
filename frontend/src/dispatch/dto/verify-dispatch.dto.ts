import { IsInt, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class VerifyDispatchDto {
  @ApiPropertyOptional() @IsOptional() @IsInt() receivedCount?: number;
}
