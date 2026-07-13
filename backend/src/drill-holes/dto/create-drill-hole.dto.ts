import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDrillHoleDto {
  @ApiProperty() @IsString() mineSiteId: string;
  @ApiProperty() @IsString() holeNumber: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() depthTotal?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() azimuth?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() dip?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() latitude?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() longitude?: number;
}
