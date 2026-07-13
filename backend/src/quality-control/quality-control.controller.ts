import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { QualityControlService } from './quality-control.service';
import { CreateQcDto } from './dto/create-qc.dto';
import { ReviewQcDto } from './dto/review-qc.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('quality-control')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('quality-control')
export class QualityControlController {
  constructor(private service: QualityControlService) {}

  @Post() create(@Body() dto: CreateQcDto) { return this.service.create(dto); }

  @Get()
  findAll(@Query('status') status?: string) { return this.service.findAll(status); }

  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }

  @Patch(':id/review')
  @Roles(UserRole.ADMIN, UserRole.QUALITY_OFFICER, UserRole.LAB_MANAGER)
  review(@Param('id') id: string, @Body() dto: ReviewQcDto, @CurrentUser() user: any) {
    return this.service.review(id, dto, user.id);
  }
}
