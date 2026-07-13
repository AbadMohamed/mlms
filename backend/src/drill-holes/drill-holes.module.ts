import { Module } from '@nestjs/common';
import { DrillHolesService } from './drill-holes.service';
import { DrillHolesController } from './drill-holes.controller';

@Module({
  providers: [DrillHolesService],
  controllers: [DrillHolesController],
  exports: [DrillHolesService],
})
export class DrillHolesModule {}
