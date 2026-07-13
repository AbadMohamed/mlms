import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { QaQcOutcome } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReviewFireAssayDto {
  @ApiProperty({ enum: ['ANALYST', 'QAQC', 'SUPERVISOR'] })
  @IsIn(['ANALYST', 'QAQC', 'SUPERVISOR'])
  reviewType: 'ANALYST' | 'QAQC' | 'SUPERVISOR';

  @ApiPropertyOptional({ enum: QaQcOutcome }) @IsOptional() @IsEnum(QaQcOutcome) outcome?: QaQcOutcome;
  @ApiPropertyOptional() @IsOptional() @IsString() certificateNo?: string;
}
