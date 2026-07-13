import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAnalyticalTestDto {
  @ApiProperty() @IsString() sampleId: string;
  @ApiProperty() @IsString() testMethodId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() instrumentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() analystId?: string;
}
