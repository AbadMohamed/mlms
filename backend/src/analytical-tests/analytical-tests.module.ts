import { Module } from '@nestjs/common';
import { AnalyticalTestsService } from './analytical-tests.service';
import { AnalyticalTestsController } from './analytical-tests.controller';

@Module({
  providers: [AnalyticalTestsService],
  controllers: [AnalyticalTestsController],
})
export class AnalyticalTestsModule {}
