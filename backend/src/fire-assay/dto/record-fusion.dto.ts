import { IsDateString, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RecordFusionDto {
  @ApiPropertyOptional() @IsOptional() @IsString() furnaceId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() furnaceRunNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() fusionStart?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() fusionEnd?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() fusionObservations?: string;
}
