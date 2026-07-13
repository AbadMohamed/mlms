import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RecordAasResultDto {
  @ApiPropertyOptional() @IsOptional() @IsString() aasInstrumentId?: string;
  @ApiProperty() @IsNumber() auResultGpt: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() detectionLimit?: number;
}
