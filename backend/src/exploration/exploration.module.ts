import { Module } from '@nestjs/common';
import { ExplorationService } from './exploration.service';
import { ExplorationController } from './exploration.controller';

@Module({
  providers: [ExplorationService],
  controllers: [ExplorationController],
})
export class ExplorationModule {}
