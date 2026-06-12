import { Module } from '@nestjs/common';
import { SupportsController } from './supports.controller';
import { SupportsService } from './supports.service';

@Module({
  controllers: [SupportsController],
  providers: [SupportsService],
})
export class SupportsModule {}
