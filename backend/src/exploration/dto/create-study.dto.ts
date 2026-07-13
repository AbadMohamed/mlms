import { IsEnum, IsOptional, IsString } from 'class-validator';
import { StudyType } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStudyDto {
  @ApiProperty() @IsString() projectId: string;
  @ApiProperty({ enum: StudyType }) @IsEnum(StudyType) type: StudyType;
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() referenceUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}
