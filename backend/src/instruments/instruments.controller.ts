import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InstrumentsService } from './instruments.service';
import { CreateInstrumentDto } from './dto/create-instrument.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('instruments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('instruments')
export class InstrumentsController {
  constructor(private service: InstrumentsService) {}

  @Post() create(@Body() dto: CreateInstrumentDto) { return this.service.create(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(id); }
}
