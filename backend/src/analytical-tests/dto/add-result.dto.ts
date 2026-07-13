import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddResultDto {
  @ApiProperty() @IsString() analyte: string;
  @ApiProperty() @IsNumber() value: number;
  @ApiProperty() @IsString() unit: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() detectionLimit?: number;
}
