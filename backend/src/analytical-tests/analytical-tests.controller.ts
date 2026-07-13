import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AnalyticalTestsService } from './analytical-tests.service';
import { CreateAnalyticalTestDto } from './dto/create-test.dto';
import { AddResultDto } from './dto/add-result.dto';
import { ImportResultsDto } from './dto/import-results.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('analytical-tests')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytical-tests')
export class AnalyticalTestsController {
  constructor(private service: AnalyticalTestsService) {}

  @Post() create(@Body() dto: CreateAnalyticalTestDto) { return this.service.create(dto); }

  @Get()
  findAll(@Query('sampleId') sampleId?: string, @Query('status') status?: string) {
    return this.service.findAll(sampleId, status);
  }

  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }

  @Post(':id/results')
  addResult(@Param('id') id: string, @Body() dto: AddResultDto, @CurrentUser() user: any) {
    return this.service.addResult(id, dto, user.id);
  }

  @Post(':id/results/import')
  importResults(@Param('id') id: string, @Body() dto: ImportResultsDto, @CurrentUser() user: any) {
    return this.service.importResults(id, dto, user.id);
  }

  @Patch(':id/complete')
  complete(@Param('id') id: string) { return this.service.complete(id); }
}
