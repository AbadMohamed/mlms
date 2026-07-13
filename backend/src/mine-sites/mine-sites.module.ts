import { Module } from '@nestjs/common';
import { MineSitesService } from './mine-sites.service';
import { MineSitesController } from './mine-sites.controller';

@Module({
  providers: [MineSitesService],
  controllers: [MineSitesController],
  exports: [MineSitesService],
})
export class MineSitesModule {}
