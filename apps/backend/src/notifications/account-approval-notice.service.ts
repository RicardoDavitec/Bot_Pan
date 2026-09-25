import { Injectable, Logger } from '@nestjs/common';
import { Socket, connect as netConnect } from 'node:net';
import { connect as tlsConnect } from 'node:tls';
import { isValidBrazilPhone } from '../common/phone.util';
import { SmsNotificationService } from './sms-notification.service';

type ChannelResult = { ok: boolean; skipped?: boolean; error?: string };

@Injectable()
export class AccountApprovalNoticeService {
  private readonly logger = new Logger(AccountApprovalNoticeService.name);

  constructor(private readonly sms: SmsNotificationService) {}

  async notify(user: { id: string; email: string; phone: string | null }): Promise<string> {
    const origin = (process.env.PUBLIC_WEB_ORIGIN ?? 'https://panico.franca.sp.gov.br').replace(/\/$/, '');
    const text =
      `Seu cadastro no Botão do Pânico foi aprovado. Entre em ${origin}/login e baixe o aplicativo em ${origin}/portal/app.`;

    const sms = await this.sendSms(user, text);
    const email = await this.sendEmail(user.email, 'Cadastro aprovado — Botão do Pânico', text);

    if (!sms.ok && !email.ok) {
      return 'Usuário aprovado. Não foi possível avisar por SMS nem por e-mail.';
    }
    if (!sms.ok && sms.skipped) {
      return 'Usuário aprovado. Aviso enviado por e-mail. Sem telefone válido para SMS.';
    }
    if (!email.ok) {
      return 'Usuário aprovado. O SMS foi enviado. O e-mail não saiu.';
    }
    if (!sms.ok) {
      return 'Usuário aprovado. O e-mail foi enviado. O SMS não saiu.';
    }
    return 'Usuário aprovado. Aviso enviado por SMS e por e-mail.';
  }

  private async sendSms(
    user: { id: string; phone: string | null },
    text: string,
  ): Promise<ChannelResult> {
    if (!user.phone || !isValidBrazilPhone(user.phone)) {
      this.logger.warn(`SMS de aprovação ignorado para ${user.id}: telefone ausente ou inválido`);
      return { ok: false, skipped: true, error: 'sms_skipped' };
    }
    const result = await this.sms.sendSms({
      to: user.phone,
      message: text,
      panicEventId: user.id,
      eventType: 'ACCOUNT_APPROVED',
    });
    if (!result.ok) {
      this.logger.warn(`SMS de aprovação falhou para ${user.id}: ${result.error ?? 'erro'}`);
    }
    return { ok: result.ok, error: result.error ?? undefined };
  }

  private async sendEmail(to: string, subject: string, text: string): Promise<ChannelResult> {
    if (!to?.includes('@')) return { ok: false, skipped: true, error: 'email_skipped' };
    const host = process.env.SMTP_HOST?.trim();
    if (!host) {
      this.logger.warn(`E-mail de aprovação não enviado para ${to}: SMTP_HOST ausente`);
      return { ok: false, error: 'smtp_not_configured' };
    }
    try {
      await smtpSend({
        host,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === 'true',
        user: process.env.SMTP_USER?.trim(),
        pass: process.env.SMTP_PASS,
        from: process.env.SMTP_FROM?.trim() || 'noreply@franca.sp.gov.br',
        to,
        subject,
        text,
      });
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`E-mail de aprovação falhou para ${to}: ${message}`);
      return { ok: false, error: message };
    }
  }
}

function readReply(socket: Socket): Promise<string> {
  return new Promise((resolve, reject) => {
    let buffer = '';
    const onData = (chunk: Buffer) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split(/\r?\n/).filter((line) => line.length > 0);
      const last = lines[lines.length - 1] ?? '';
      if (/^\d{3} /.test(last)) {
        socket.off('data', onData);
        resolve(last);
      }
    };
    socket.on('data', onData);
    socket.once('error', reject);
  });
}

function expect(reply: string, codes: number[]) {
  const code = Number(reply.slice(0, 3));
  if (!codes.includes(code)) throw new Error(reply);
}

async function command(socket: Socket, line: string, codes: number[]) {
  socket.write(`${line}\r\n`);
  const reply = await readReply(socket);
  expect(reply, codes);
  return reply;
}

function smtpSend(input: {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  from: string;
  to: string;
  subject: string;
  text: string;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    const opened = input.secure || input.port === 465
      ? tlsConnect({ host: input.host, port: input.port, servername: input.host })
      : netConnect({ host: input.host, port: input.port });
    const timer = setTimeout(() => {
      opened.destroy();
      reject(new Error('smtp_timeout'));
    }, 15000);
    opened.once('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    opened.once('connect', () => {
      void (async () => {
        try {
          expect(await readReply(opened), [220]);
          await command(opened, 'EHLO botao-panico', [250]);
          let socket: Socket = opened;
          if (!input.secure && input.port !== 465) {
            await command(opened, 'STARTTLS', [220]);
            socket = tlsConnect({ socket: opened, servername: input.host });
            await new Promise<void>((ok, fail) => {
              socket.once('secureConnect', () => ok());
              socket.once('error', fail);
            });
            await command(socket, 'EHLO botao-panico', [250]);
          }
          if (input.user && input.pass) {
            await command(socket, 'AUTH LOGIN', [334]);
            await command(socket, Buffer.from(input.user).toString('base64'), [334]);
            await command(socket, Buffer.from(input.pass).toString('base64'), [235]);
          }
          await command(socket, `MAIL FROM:<${input.from}>`, [250]);
          await command(socket, `RCPT TO:<${input.to}>`, [250, 251]);
          await command(socket, 'DATA', [354]);
          const payload = [
            `From: ${input.from}`,
            `To: ${input.to}`,
            `Subject: ${input.subject}`,
            'Content-Type: text/plain; charset=UTF-8',
            '',
            input.text.replace(/^\./gm, '..'),
            '.',
          ].join('\r\n');
          socket.write(`${payload}\r\n`);
          expect(await readReply(socket), [250]);
          socket.write('QUIT\r\n');
          clearTimeout(timer);
          socket.end();
          resolve();
        } catch (error) {
          clearTimeout(timer);
          opened.destroy();
          reject(error);
        }
      })();
    });
  });
}
