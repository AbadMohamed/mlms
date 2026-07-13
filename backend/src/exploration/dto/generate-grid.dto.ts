import { IsInt, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateGridDto {
  @ApiProperty({ example: 3 }) @IsInt() @Min(1) rows: number;
  @ApiProperty({ example: 3 }) @IsInt() @Min(1) cols: number;
  @ApiProperty() @IsNumber() minLatitude: number;
  @ApiProperty() @IsNumber() maxLatitude: number;
  @ApiProperty() @IsNumber() minLongitude: number;
  @ApiProperty() @IsNumber() maxLongitude: number;
}
