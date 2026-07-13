import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RecordBeadDto {
  @ApiPropertyOptional() @IsOptional() @IsString() beadId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() beadStatus?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() beadComments?: string;
}
