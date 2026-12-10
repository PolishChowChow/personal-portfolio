import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';

@SkipThrottle()
@Controller()
export class HealthController {
  constructor(private readonly health: HealthCheckService) {}

  /** Liveness: proces działa. Bez zależności. */
  @Get('health')
  live() {
    return { status: 'ok' };
  }

  /** Readiness: na razie brak twardych zależności (Prometheus jest opcjonalny). */
  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([]);
  }
}
