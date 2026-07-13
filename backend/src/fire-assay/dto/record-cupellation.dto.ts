import { IsEnum, IsOptional, IsString } from 'class-validator';
import { QaQcOutcome } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RecordCupellationDto {
  @ApiPropertyOptional() @IsOptional() @IsString() cupellationBatch?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() cupellationFurnace?: string;
  @ApiPropertyOptional({ enum: QaQcOutcome }) @IsOptional() @IsEnum(QaQcOutcome) cupellationOutcome?: QaQcOutcome;
}
