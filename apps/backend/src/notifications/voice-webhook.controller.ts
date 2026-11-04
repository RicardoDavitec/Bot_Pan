import { Controller, Post, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';

@ApiTags('notifications')
@Controller('notifications/voice')
export class VoiceWebhookController {
  @Post('twiml')
  @ApiOperation({ summary: 'Webhook TwiML Twilio Voice (PT-BR)' })
  twiml(
    @Query('eventType') eventType?: string,
    @Query('ownerName') ownerName?: string,
    @Query('triggerMode') triggerMode?: string,
    @Res() res?: Response,
  ) {
    const kind = eventType === 'HEALTH' ? 'saude' : 'panico';
    const subject = ownerName?.trim() || 'um titular';
    const camo =
      triggerMode === 'CAMOUFLAGE'
        ? ' O titular esta em modo camuflado.'
        : '';
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say language="pt-BR">Alerta Vita Guard. ${subject} acionou um evento de ${kind}.${camo} Abra o aplicativo para reconhecer o alerta.</Say>
  <Pause length="1"/>
  <Say language="pt-BR">Repito. Alerta de ${kind}.${camo} Verifique o aplicativo Vita Guard imediatamente.</Say>
</Response>`;

    res?.type('text/xml').send(xml);
  }
}
