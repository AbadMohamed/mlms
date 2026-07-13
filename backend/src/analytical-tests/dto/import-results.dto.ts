import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AddResultDto } from './add-result.dto';

export class ImportResultsDto {
  @ApiProperty({ type: [AddResultDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddResultDto)
  results: AddResultDto[];
}
