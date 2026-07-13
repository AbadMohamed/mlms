import { IsOptional, IsString, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFireAssayDto {
  @ApiProperty() @IsString() analyticalTestId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() prepBatchId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() pulverizerId?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() finalPowderWeightG?: number;
}
