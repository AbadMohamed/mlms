import {
  Body, Controller, Delete, Get, Param, Patch, Post, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { ExplorationService } from './exploration.service';
import { GenerateGridDto } from './dto/generate-grid.dto';
import { UpdateGridDto } from './dto/update-grid.dto';
import { CreateStudyDto } from './dto/create-study.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('exploration')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class ExplorationController {
  constructor(private service: ExplorationService) {}

  @Post('projects/:projectId/grids/generate')
  @Roles(UserRole.ADMIN, UserRole.GEOLOGIST, UserRole.GIS_SPECIALIST, UserRole.LAB_MANAGER)
  generateGrid(@Param('projectId') projectId: string, @Body() dto: GenerateGridDto) {
    return this.service.generateGrid(projectId, dto);
  }

  @Get('projects/:projectId/grids')
  findAllGrids(@Param('projectId') projectId: string) {
    return this.service.findAllGrids(projectId);
  }

  @Patch('grids/:id')
  @Roles(UserRole.ADMIN, UserRole.GEOLOGIST, UserRole.GIS_SPECIALIST, UserRole.LAB_MANAGER, UserRole.SURVEYOR)
  updateGrid(@Param('id') id: string, @Body() dto: UpdateGridDto) {
    return this.service.updateGrid(id, dto);
  }

  @Post('studies')
  @Roles(UserRole.ADMIN, UserRole.GEOLOGIST, UserRole.GIS_SPECIALIST, UserRole.SURVEYOR, UserRole.LAB_MANAGER)
  createStudy(@Body() dto: CreateStudyDto, @CurrentUser() user: any) {
    return this.service.createStudy(dto, user.id);
  }

  @Get('projects/:projectId/studies')
  findAllStudies(@Param('projectId') projectId: string) {
    return this.service.findAllStudies(projectId);
  }

  @Delete('studies/:id')
  @Roles(UserRole.ADMIN, UserRole.GEOLOGIST, UserRole.GIS_SPECIALIST)
  removeStudy(@Param('id') id: string) {
    return this.service.removeStudy(id);
  }
}
