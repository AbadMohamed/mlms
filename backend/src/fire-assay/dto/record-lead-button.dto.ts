import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RecordLeadButtonDto {
  @ApiPropertyOptional() @IsOptional() @IsNumber() leadButtonWeightG?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() leadButtonAppearance?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() leadButtonAccepted?: boolean;
}
