import { IsEnum, IsOptional, IsString } from 'class-validator';
import { GridStatus } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateGridDto {
  @ApiPropertyOptional({ enum: GridStatus }) @IsOptional() @IsEnum(GridStatus) status?: GridStatus;
  @ApiPropertyOptional() @IsOptional() @IsString() responsibleGeologistId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}
