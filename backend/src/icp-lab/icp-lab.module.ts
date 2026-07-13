import { Module } from '@nestjs/common';
import { IcpLabService } from './icp-lab.service';
import { IcpLabController } from './icp-lab.controller';
import { QualityControlModule } from '../quality-control/quality-control.module';

@Module({
  imports: [QualityControlModule],
  providers: [IcpLabService],
  controllers: [IcpLabController],
})
export class IcpLabModule {}
