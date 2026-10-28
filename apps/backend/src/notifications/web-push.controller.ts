import { BadRequestException, Body, Controller, Delete, Headers, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SaveWebPushSubscriptionDto } from './dto/save-web-push-subscription.dto';
import { WebPushService } from './web-push.service';

@ApiTags('web-push')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('web-push')
export class WebPushController {
  constructor(private readonly webPush: WebPushService) {}

  @Post('subscriptions')
  @ApiOperation({ summary: 'Grava a inscricao Web Push (VAPID) do usuario autenticado' })
  async save(
    @Request() req: { user: { id: string } },
    @Body() dto: SaveWebPushSubscriptionDto,
    @Headers('user-agent') userAgent?: string,
  ) {
    try {
      return await this.webPush.save(req.user.id, dto, userAgent);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Inscricao invalida';
      throw new BadRequestException(message);
    }
  }

  @Delete('subscriptions')
  @ApiOperation({ summary: 'Remove a inscricao Web Push deste usuario' })
  remove(@Request() req: { user: { id: string } }, @Body() body: { endpoint?: string }) {
    return this.webPush.remove(req.user.id, body.endpoint ?? '');
  }
}
