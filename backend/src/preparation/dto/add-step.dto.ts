import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { PreparationStepType } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddStepDto {
  @ApiProperty() @IsString() sampleId: string;
  @ApiProperty({ enum: PreparationStepType }) @IsEnum(PreparationStepType) stepType: PreparationStepType;
  @ApiPropertyOptional() @IsOptional() @IsNumber() weightBefore?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() weightAfter?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() operatorNotes?: string;
}
