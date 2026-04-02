import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getRoot() {
    return {
      ok: true,
      service: 'bot-pan-backend',
      version: '0.1.0',
    };
  }
}
