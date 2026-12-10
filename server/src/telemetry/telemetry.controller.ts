import { Controller, Get, Header } from '@nestjs/common';
import { TelemetryService } from './telemetry.service.js';

@Controller('telemetry')
export class TelemetryController {
  constructor(private readonly telemetry: TelemetryService) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=60')
  get() {
    return this.telemetry.get();
  }
}
