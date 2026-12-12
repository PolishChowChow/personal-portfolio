import { Controller, Get, Header } from '@nestjs/common';
import { CicdService } from './cicd.service.js';

@Controller('cicd')
export class CicdController {
  constructor(private readonly cicd: CicdService) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=60')
  get() {
    return this.cicd.get();
  }
}
