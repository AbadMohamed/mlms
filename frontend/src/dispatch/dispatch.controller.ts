import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { DispatchService } from './dispatch.service';
import { CreateDispatchDto } from './dto/create-dispatch.dto';
import { VerifyDispatchDto } from './dto/verify-dispatch.dto';
import { ReleaseDispatchDto } from './dto/release-dispatch.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('dispatch')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dispatches')
export class DispatchController {
  constructor(private service: DispatchService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.GEOLOGIST, UserRole.LAB_MANAGER)
  create(@Body() dto: CreateDispatchDto, @CurrentUser() user: any) {
    return this.service.create(dto, user.id);
  }

  @Get()
  findAll(@Query('status') status?: string) {
    return this.service.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/approve')
  @Roles(UserRole.ADMIN, UserRole.LAB_MANAGER)
  approve(@Param('id') id: string, @CurrentUser() user: any) {
    return this.service.approve(id, user.id);
  }

  @Patch(':id/release')
  @Roles(UserRole.ADMIN, UserRole.LAB_MANAGER, UserRole.GEOLOGIST)
  release(@Param('id') id: string, @Body() dto: ReleaseDispatchDto) {
    return this.service.release(id, dto);
  }

  @Patch(':id/deliver')
  @Roles(UserRole.ADMIN, UserRole.LAB_MANAGER, UserRole.LAB_TECHNICIAN)
  deliver(@Param('id') id: string, @Body() dto: VerifyDispatchDto) {
    return this.service.markDelivered(id, dto);
  }

  @Patch(':id/cancel')
  @Roles(UserRole.ADMIN, UserRole.LAB_MANAGER)
  cancel(@Param('id') id: string) {
    return this.service.cancel(id);
  }
}
