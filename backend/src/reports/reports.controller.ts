import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.LAB_MANAGER, UserRole.CHEMIST)
  create(@Body() dto: CreateReportDto, @CurrentUser() user: any) {
    return this.service.create(dto, user.id);
  }

  @Get()
  findAll(@Query('projectId') projectId?: string, @Query('status') status?: string) {
    return this.service.findAll(projectId, status);
  }

  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }

  @Patch(':id/submit')
  submit(@Param('id') id: string) { return this.service.submitForApproval(id); }

  @Patch(':id/approve')
  @Roles(UserRole.ADMIN, UserRole.LAB_MANAGER)
  approve(@Param('id') id: string, @CurrentUser() user: any) { return this.service.approve(id, user.id); }

  @Patch(':id/send')
  send(@Param('id') id: string) { return this.service.send(id); }
}
