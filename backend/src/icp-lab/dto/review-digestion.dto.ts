import { IsEnum, IsOptional, IsString } from 'class-validator';
import { QaQcOutcome } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReviewDigestionDto {
  @ApiProperty({ enum: QaQcOutcome }) @IsEnum(QaQcOutcome) qualityStatus: QaQcOutcome;
  @ApiPropertyOptional() @IsOptional() @IsString() qualityNotes?: string;
}
