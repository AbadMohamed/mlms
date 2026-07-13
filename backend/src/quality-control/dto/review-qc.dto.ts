import { IsEnum, IsOptional, IsString } from 'class-validator';
import { QcResultStatus } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReviewQcDto {
  @ApiProperty({ enum: QcResultStatus }) @IsEnum(QcResultStatus) status: QcResultStatus;
  @ApiPropertyOptional() @IsOptional() @IsString() comments?: string;
}
