import { IsDateString, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { DigestionMethod } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDigestionDto {
  @ApiProperty() @IsString() analyticalTestId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() digestionBatchNo?: string;
  @ApiPropertyOptional({ enum: DigestionMethod }) @IsOptional() @IsEnum(DigestionMethod) digestionMethod?: DigestionMethod;
  @ApiPropertyOptional() @IsOptional() @IsString() methodCode?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() sampleWeightG?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() reagentBatchNumbers?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() instrumentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() digestedAt?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() comments?: string;
}
