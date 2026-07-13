import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBatchDto {
  @ApiProperty() @IsString() batchNumber: string;
  @ApiPropertyOptional() @IsOptional() @IsString() equipment?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}
