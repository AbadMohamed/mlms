import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TestMethodsService } from './test-methods.service';
import { CreateTestMethodDto } from './dto/create-test-method.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('test-methods')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('test-methods')
export class TestMethodsController {
  constructor(private service: TestMethodsService) {}

  @Post() create(@Body() dto: CreateTestMethodDto) { return this.service.create(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }
}
