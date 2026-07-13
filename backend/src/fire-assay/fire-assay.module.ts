import { Module } from '@nestjs/common';
import { FireAssayService } from './fire-assay.service';
import { FireAssayController } from './fire-assay.controller';

@Module({
  providers: [FireAssayService],
  controllers: [FireAssayController],
})
export class FireAssayModule {}
