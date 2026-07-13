import { IsArray, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddBatchSamplesDto {
  @ApiProperty({ type: [String] }) @IsArray() @ArrayMinSize(1) analyticalTestIds: string[];
}
