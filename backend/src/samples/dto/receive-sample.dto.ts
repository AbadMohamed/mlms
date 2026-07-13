import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { SealStatus } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ReceiveSampleDto {
  @ApiPropertyOptional() @IsOptional() @IsNumber() weightReceived?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() receptionCondition?: string;
  @ApiPropertyOptional({ enum: SealStatus }) @IsOptional() @IsEnum(SealStatus) sealStatusAtReception?: SealStatus;
}
