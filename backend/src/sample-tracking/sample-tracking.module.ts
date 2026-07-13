import { Module } from '@nestjs/common';
import { SampleTrackingService } from './sample-tracking.service';
import { SampleTrackingController } from './sample-tracking.controller';

@Module({
  providers: [SampleTrackingService],
  controllers: [SampleTrackingController],
})
export class SampleTrackingModule {}
