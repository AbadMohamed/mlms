import { IsEnum, IsOptional, IsString } from 'class-validator';
import { SampleStatus } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSampleStatusDto {
  @ApiProperty({ enum: SampleStatus }) @IsEnum(SampleStatus) toStatus: SampleStatus;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}
