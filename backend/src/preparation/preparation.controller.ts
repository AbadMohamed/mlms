import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PreparationService } from './preparation.service';
import { CreateBatchDto } from './dto/create-batch.dto';
import { AddStepDto } from './dto/add-step.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('preparation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('preparation/batches')
export class PreparationController {
  constructor(private service: PreparationService) {}

  @Post()
  createBatch(@Body() dto: CreateBatchDto, @CurrentUser() user: any) {
    return this.service.createBatch(dto, user.id);
  }

  @Get()
  findAll() { return this.service.findAllBatches(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.service.findBatch(id); }

  @Patch(':id/complete')
  complete(@Param('id') id: string) { return this.service.completeBatch(id); }

  @Post(':id/steps')
  addStep(@Param('id') id: string, @Body() dto: AddStepDto) {
    return this.service.addStep(id, dto);
  }
}
