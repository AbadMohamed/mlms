import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { FireAssayService } from './fire-assay.service';
import { CreateFireAssayDto } from './dto/create-fire-assay.dto';
import { WeighPortionDto } from './dto/weigh-portion.dto';
import { AddFluxDto } from './dto/add-flux.dto';
import { RecordFusionDto } from './dto/record-fusion.dto';
import { RecordLeadButtonDto } from './dto/record-lead-button.dto';
import { RecordCupellationDto } from './dto/record-cupellation.dto';
import { RecordBeadDto } from './dto/record-bead.dto';
import { RecordAasResultDto } from './dto/record-aas-result.dto';
import { ReviewFireAssayDto } from './dto/review-fire-assay.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('fire-assay')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('fire-assay')
export class FireAssayController {
  constructor(private service: FireAssayService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.CHEMIST, UserRole.LAB_TECHNICIAN, UserRole.LAB_MANAGER)
  create(@Body() dto: CreateFireAssayDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(@Query('stage') stage?: string) {
    return this.service.findAll(stage);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/weigh')
  weighPortion(@Param('id') id: string, @Body() dto: WeighPortionDto) {
    return this.service.weighPortion(id, dto);
  }

  @Patch(':id/flux')
  addFlux(@Param('id') id: string, @Body() dto: AddFluxDto) {
    return this.service.addFlux(id, dto);
  }

  @Patch(':id/fusion')
  recordFusion(@Param('id') id: string, @Body() dto: RecordFusionDto) {
    return this.service.recordFusion(id, dto);
  }

  @Patch(':id/lead-button')
  recordLeadButton(@Param('id') id: string, @Body() dto: RecordLeadButtonDto) {
    return this.service.recordLeadButton(id, dto);
  }

  @Patch(':id/cupellation')
  recordCupellation(@Param('id') id: string, @Body() dto: RecordCupellationDto) {
    return this.service.recordCupellation(id, dto);
  }

  @Patch(':id/bead')
  recordBead(@Param('id') id: string, @Body() dto: RecordBeadDto) {
    return this.service.recordBead(id, dto);
  }

  @Patch(':id/aas-result')
  recordAasResult(@Param('id') id: string, @Body() dto: RecordAasResultDto, @CurrentUser() user: any) {
    return this.service.recordAasResult(id, dto, user.id);
  }

  @Patch(':id/review')
  @Roles(UserRole.ADMIN, UserRole.CHEMIST, UserRole.QUALITY_OFFICER, UserRole.LAB_MANAGER)
  review(@Param('id') id: string, @Body() dto: ReviewFireAssayDto, @CurrentUser() user: any) {
    return this.service.review(id, dto, user.id);
  }
}
