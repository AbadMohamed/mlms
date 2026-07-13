import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { IcpLabService } from './icp-lab.service';
import { CreateDigestionDto } from './dto/create-digestion.dto';
import { ReviewDigestionDto } from './dto/review-digestion.dto';
import { CreateIcpBatchDto } from './dto/create-batch.dto';
import { AddBatchSamplesDto } from './dto/add-batch-samples.dto';
import { AddQcSampleDto } from './dto/add-qc-sample.dto';
import { ImportBatchResultsDto } from './dto/import-batch-results.dto';
import { ReviewBatchDto } from './dto/review-batch.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('icp-lab')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class IcpLabController {
  constructor(private service: IcpLabService) {}

  // Digestion
  @Post('icp/digestions')
  @Roles(UserRole.ADMIN, UserRole.CHEMIST, UserRole.LAB_TECHNICIAN, UserRole.LAB_MANAGER)
  createDigestion(@Body() dto: CreateDigestionDto, @CurrentUser() user: any) {
    return this.service.createDigestion(dto, user.id);
  }

  @Get('icp/digestions')
  findDigestions(@Query('status') status?: string) {
    return this.service.findDigestions(status);
  }

  @Get('icp/digestions/:id')
  findDigestion(@Param('id') id: string) {
    return this.service.findDigestion(id);
  }

  @Patch('icp/digestions/:id/review')
  reviewDigestion(@Param('id') id: string, @Body() dto: ReviewDigestionDto) {
    return this.service.reviewDigestion(id, dto);
  }

  // Batches
  @Post('icp/batches')
  @Roles(UserRole.ADMIN, UserRole.CHEMIST, UserRole.LAB_MANAGER)
  createBatch(@Body() dto: CreateIcpBatchDto, @CurrentUser() user: any) {
    return this.service.createBatch(dto, user.id);
  }

  @Get('icp/batches')
  findBatches(@Query('status') status?: string) {
    return this.service.findBatches(status);
  }

  @Get('icp/batches/:id')
  findBatch(@Param('id') id: string) {
    return this.service.findBatch(id);
  }

  @Post('icp/batches/:id/samples')
  addSamples(@Param('id') id: string, @Body() dto: AddBatchSamplesDto) {
    return this.service.addSamples(id, dto);
  }

  @Post('icp/batches/:id/qc-sample')
  addQcSample(@Param('id') id: string, @Body() dto: AddQcSampleDto) {
    return this.service.addQcSample(id, dto);
  }

  @Patch('icp/batches/:id/review')
  @Roles(UserRole.ADMIN, UserRole.CHEMIST, UserRole.QUALITY_OFFICER, UserRole.LAB_MANAGER)
  reviewBatch(@Param('id') id: string, @Body() dto: ReviewBatchDto, @CurrentUser() user: any) {
    return this.service.reviewBatch(id, dto, user.id);
  }

  // Multi-element results import
  @Post('icp/results/import')
  importResults(@Body() dto: ImportBatchResultsDto, @CurrentUser() user: any) {
    return this.service.importResults(dto, user.id);
  }
}
