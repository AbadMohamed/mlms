import { IsArray, IsEnum, IsOptional, IsString, ArrayMinSize } from 'class-validator';
import { TransportMethod } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDispatchDto {
  @ApiProperty() @IsString() fromLocation: string;
  @ApiProperty() @IsString() toLaboratory: string;
  @ApiPropertyOptional({ enum: TransportMethod }) @IsOptional() @IsEnum(TransportMethod) transportMethod?: TransportMethod;
  @ApiPropertyOptional() @IsOptional() @IsString() vehicleNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() driverName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() route?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() courierName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() trackingNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
  @ApiProperty({ type: [String] }) @IsArray() @ArrayMinSize(1) sampleIds: string[];
}
