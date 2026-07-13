import { Module } from '@nestjs/common';
import { QualityControlService } from './quality-control.service';
import { QualityControlController } from './quality-control.controller';

@Module({
  providers: [QualityControlService],
  controllers: [QualityControlController],
  exports: [QualityControlService],
})
export class QualityControlModule {}
