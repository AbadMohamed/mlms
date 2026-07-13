import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateIcpBatchDto {
  @ApiProperty() @IsString() batchNumber: string;
  @ApiPropertyOptional() @IsOptional() @IsString() instrumentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() runId?: string;
}
