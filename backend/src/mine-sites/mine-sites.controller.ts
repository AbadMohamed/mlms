import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { MineSitesService } from './mine-sites.service';
import { CreateMineSiteDto } from './dto/create-mine-site.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('mine-sites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('mine-sites')
export class MineSitesController {
  constructor(private service: MineSitesService) {}

  @Post() create(@Body() dto: CreateMineSiteDto) { return this.service.create(dto); }
  @Get() findAll(@Query('projectId') projectId?: string) { return this.service.findAll(projectId); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Delete(':id') remove(@Param('id') id: string) { return this.service.remove(id); }
}
