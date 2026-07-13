import { IsEnum } from 'class-validator';
import { IcpBatchStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class ReviewBatchDto {
  @ApiProperty({ enum: IcpBatchStatus }) @IsEnum(IcpBatchStatus) status: IcpBatchStatus;
}
