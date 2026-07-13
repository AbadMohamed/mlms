import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { SamplesService } from './samples.service';
import { CreateSampleDto } from './dto/create-sample.dto';
import { UpdateSampleStatusDto } from './dto/update-sample-status.dto';
import { ReceiveSampleDto } from './dto/receive-sample.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('samples')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('samples')
export class SamplesController {
  constructor(private service: SamplesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.GEOLOGIST, UserRole.LAB_MANAGER)
  create(@Body() dto: CreateSampleDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll(
    @Query('projectId') projectId?: string,
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('search') search?: string,
  ) {
    return this.service.findAll({ projectId, status, priority, search });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/receive')
  @Roles(UserRole.ADMIN, UserRole.LAB_MANAGER, UserRole.LAB_TECHNICIAN)
  receive(@Param('id') id: string, @Body() dto: ReceiveSampleDto, @CurrentUser() user: any) {
    return this.service.receive(id, dto, user.id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateSampleStatusDto, @CurrentUser() user: any) {
    return this.service.updateStatus(id, dto, user.id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
