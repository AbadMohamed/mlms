import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DrillHolesService } from './drill-holes.service';
import { CreateDrillHoleDto } from './dto/create-drill-hole.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('drill-holes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('drill-holes')
export class DrillHolesController {
  constructor(private service: DrillHolesService) {}

  @Post() create(@Body() dto: CreateDrillHoleDto) { return this.service.create(dto); }
  @Get() findAll(@Query('mineSiteId') mineSiteId?: string) { return this.service.findAll(mineSiteId); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }
}
