import { Module } from '@nestjs/common';
import { CicdController } from './cicd.controller.js';
import { CicdService } from './cicd.service.js';

/** GET /api/cicd: przebiegi GitHub Actions na main (ostatnie wdrożenie, historia, statystyki). */
@Module({ controllers: [CicdController], providers: [CicdService] })
export class CicdModule {}
