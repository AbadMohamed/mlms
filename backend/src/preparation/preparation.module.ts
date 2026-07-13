import { Module } from '@nestjs/common';
import { PreparationService } from './preparation.service';
import { PreparationController } from './preparation.controller';

@Module({
  providers: [PreparationService],
  controllers: [PreparationController],
})
export class PreparationModule {}
