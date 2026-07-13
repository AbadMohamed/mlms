import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { QcType } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddQcSampleDto {
  @ApiProperty({ enum: QcType, description: 'BLANK, CRM (Standard), or DUPLICATE' }) @IsEnum(QcType) type: QcType;
  @ApiPropertyOptional() @IsOptional() @IsNumber() expectedValue?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() measuredValue?: number;
}
