import { Injectable } from '@nestjs/common';
import { UserMessageService } from './user-message.service';

@Injectable()
export class AccountApprovalNoticeService {
  constructor(private readonly messages: UserMessageService) {}

  async notify(user: { id: string; email: string | null; phone: string | null }): Promise<string> {
    const origin = this.messages.publicOrigin();
    const text =
      `Seu cadastro no Botão do Pânico foi aprovado. Entre em ${origin}/login e baixe o aplicativo em ${origin}/portal/app. Os manuais estão em ${origin}/ajuda.`;

    const sms = await this.messages.sendSms(user.phone, text, { refId: user.id, eventType: 'ACCOUNT_APPROVED' });
    const email = await this.messages.sendEmail(user.email, 'Cadastro aprovado — Botão do Pânico', text);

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
}
