import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WeighPortionDto {
  @ApiProperty() @IsNumber() testPortionG: number;
  @ApiPropertyOptional() @IsOptional() @IsString() balanceId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() balanceCalibrationStatus?: string;
}
