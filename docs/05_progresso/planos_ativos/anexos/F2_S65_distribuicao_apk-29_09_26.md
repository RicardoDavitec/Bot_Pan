# Anexo F2.S65 — Distribuição controlada do APK

> Fase **F2.S65** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md) · Módulo: [`../../../02-arquitetura/backend/MODULO_APP_RELEASES.md`](../../../02-arquitetura/backend/MODULO_APP_RELEASES.md)
> Revisão 30/09/2026: login para download fica — não por segurança do binário, mas para **registrar** quem baixou qual app e quando, e para **controlar** volume e justificativa da distribuição.

## Princípios

1. Só baixa quem tem conta `ATIVO` (cadastro aprovado).
2. A aprovação é a porta da distribuição: o cadastro traz justificativa, e agentes de saúde ou de segurança (operadores do ramo) decidem.
3. Cada release tem público definido por perfil (e por `contact`) e por app/variante; preparado para mais de um app.
4. Todo download gera log.
5. Página pública de download e Play Store aberta **não** entram: contrariam o controle. Play Store só se for trilha fechada (decisão futura).

## Fluxo de quem ainda não tem o app

```mermaid
sequenceDiagram
  participant P as Pessoa
  participant W as Web (login / Solicitar cadastro)
  participant O as Operador do ramo
  participant API as Backend
  P->>W: Solicitar cadastro (perfil + justificativa) ou link do convite
  W->>API: POST /auth/register → PENDENTE
  alt aprovação automática configurada (ex.: Contato com convite válido)
    API->>API: ATIVO
  else manual
    O->>API: aprova ou rejeita (pode trocar o perfil)
  end
  API-->>P: SMS/e-mail de aprovação com link do portal (PEND-20260925-009)
  P->>W: login → Portal → Download
  W->>API: GET /app-releases/:id/download
  API->>API: grava AppReleaseDownload
  API-->>P: APK
```

## Schema

```prisma
model AppRelease {
  // campos atuais…
  audienceRoles    UserRole[] @map("audience_roles")    // vazio = todos os perfis
  audienceContacts Boolean    @default(false) @map("audience_contacts") // libera também para contact = true
  // targetAudience removido
}

model AppReleaseDownload {
  id         String   @id @default(uuid())
  releaseId  String   @map("release_id")
  userId     String   @map("user_id")
  variant    String
  version    String
  buildNumber Int     @map("build_number")
  channel    String   // PORTAL | ADMIN | APP_UPDATE
  ip         String?
  userAgent  String?  @map("user_agent")
  createdAt  DateTime @default(now()) @map("created_at")

  release AppRelease @relation(fields: [releaseId], references: [id], onDelete: Cascade)
  user    User       @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([releaseId, createdAt])
  @@index([userId, createdAt])
}
```

## Regras de acesso (F2.S65.P2)

- Pode baixar se: `accountStatus = ATIVO` **e** (`audienceRoles` vazio **ou** contém `role`) **ou** (`audienceContacts` e `contact = true`).
- `APP_DOWNLOAD_DAILY_LIMIT` por usuário (padrão 5); acima disso 429 e registro em `AuditLog`.
- Grava `AppReleaseDownload` **antes** de iniciar o stream; se a gravação falhar, não entrega o arquivo.
- Atualização dentro do APK: `GET /app-releases/latest` (metadados, público) informa `minSupportedBuild`; o download da nova versão usa o token do app e registra canal `APP_UPDATE`.

## Aprovação com justificativa (F2.S65.P3)

| Perfil pedido | Justificativa | Quem aprova | Automático possível |
|---------------|---------------|-------------|---------------------|
| Usuário pânico | obrigatória | operador pânico / ambos | sim (config atual `autoApprovePanicSignup`) |
| Usuário saúde / ambos | obrigatória + SIGS | operador saúde / ambos | não |
| Contato | preenchida pelo convite, ou texto livre | operador do ramo do titular que convidou; sem convite, operador pânico | sim, se houver convite válido de titular `ATIVO` |
| Cuidador | obrigatória | operador saúde / ambos | não |

Configuração: `Opções de Cadastro` passa de um booleano para uma lista por perfil (`autoApprove: { TITULAR_PANIC: true, CONTATO_COM_CONVITE: true, … }`).

## Relatório (F2.S65.P4)

Painel, Centro de Distribuição: aba «Downloads» com filtros (app/variante, versão, perfil, período, usuário), totais por dia e exportação CSV. Acesso: operador (dados do próprio ramo) e master (tudo).
