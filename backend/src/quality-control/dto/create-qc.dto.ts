import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { QcType } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateQcDto {
  @ApiPropertyOptional() @IsOptional() @IsString() sampleId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() analyticalTestId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() icpBatchId?: string;
  @ApiProperty({ enum: QcType }) @IsEnum(QcType) type: QcType;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isBlind?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsNumber() expectedValue?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() measuredValue?: number;
}
