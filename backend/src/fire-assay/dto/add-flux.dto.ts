import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AddFluxDto {
  @ApiPropertyOptional() @IsOptional() @IsString() fluxBatchNo?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() fluxType?: string;
}
