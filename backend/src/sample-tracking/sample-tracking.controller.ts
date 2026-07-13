import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SampleTrackingService } from './sample-tracking.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('sample-tracking')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sample-tracking')
export class SampleTrackingController {
  constructor(private service: SampleTrackingService) {}

  @Get()
  findForSample(@Query('sampleId') sampleId: string) {
    return this.service.findForSample(sampleId);
  }
}
