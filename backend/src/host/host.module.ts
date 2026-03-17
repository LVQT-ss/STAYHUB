import { Module } from '@nestjs/common';
import { HostService } from './host.service.js';
import { HostController } from './host.controller.js';

@Module({
  controllers: [HostController],
  providers: [HostService],
  exports: [HostService],
})
export class HostModule {}
