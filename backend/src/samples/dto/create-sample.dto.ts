import { IsArray, IsBoolean, IsEnum, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';
import { RockType, SamplePriority, SamplingMethod, SealStatus } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSampleDto {
  @ApiProperty() @IsString() sampleCode: string;
  @ApiProperty() @IsString() projectId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() mineSiteId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() drillHoleId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() explorationGridId?: string;
  @ApiPropertyOptional({ enum: RockType }) @IsOptional() @IsEnum(RockType) rockType?: RockType;
  @ApiPropertyOptional() @IsOptional() @IsNumber() depth?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() weightCollected?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() latitude?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() longitude?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() weather?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() remarks?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() requestedTests?: string[];
  @ApiPropertyOptional({ enum: SamplePriority }) @IsOptional() @IsEnum(SamplePriority) priority?: SamplePriority;
  @ApiPropertyOptional() @IsOptional() @IsString() collectorId?: string;

  // --- Phase 2: Sampling Method ---
  @ApiPropertyOptional({ enum: SamplingMethod }) @IsOptional() @IsEnum(SamplingMethod) samplingMethod?: SamplingMethod;

  // Channel sampling
  @ApiPropertyOptional() @IsOptional() @IsNumber() channelLength?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() channelWidth?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() channelOrientation?: string;

  // Chip sampling
  @ApiPropertyOptional() @IsOptional() @IsInt() chipCount?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() areaCovered?: number;

  // Bulk sampling
  @ApiPropertyOptional() @IsOptional() @IsString() bulkContainer?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bulkTransportDetails?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bulkStorageLocation?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bulkProcessingTest?: string;

  // Borehole / drill core sampling
  @ApiPropertyOptional() @IsOptional() @IsString() coreId?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() fromDepth?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() toDepth?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() coreLength?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() recoveryPercent?: number;

  // Quartering
  @ApiPropertyOptional() @IsOptional() @IsNumber() originalWeight?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() reducedWeight?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() quarteringEquipment?: string;

  // Anti-fraud / tamper evidence
  @ApiPropertyOptional() @IsOptional() @IsString() sealNumber?: string;
  @ApiPropertyOptional({ enum: SealStatus }) @IsOptional() @IsEnum(SealStatus) sealStatus?: SealStatus;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isBlindSample?: boolean;
}
