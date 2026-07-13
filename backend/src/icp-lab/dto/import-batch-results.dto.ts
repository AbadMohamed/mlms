import { IsArray, IsNumber, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class ElementResult {
  @ApiProperty() @IsString() analyte: string;
  @ApiProperty() @IsNumber() value: number;
  @ApiProperty() @IsString() unit: string;
  @ApiProperty({ required: false }) detectionLimit?: number;
}

export class ImportBatchResultsDto {
  @ApiProperty() @IsString() analyticalTestId: string;
  @ApiProperty({ type: [ElementResult] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ElementResult)
  results: ElementResult[];
}
