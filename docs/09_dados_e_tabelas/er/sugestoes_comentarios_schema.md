---
id: GUI-101
tipo: guia
titulo: "Sugestoes de comentarios /// no schema Prisma"
codigo: F1.S91.P4
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---

# Sugestões de `///` (não aplicadas ao schema nesta entrega)

Prioridade: campos sem descrição que são candidatos a PII/saúde.

```prisma
/// Conta do usuário VitaGuard (titular, contato, cuidador, operador ou master).
model User {
  /// Nome civil ou social exibido no painel e no app
  name String
  /// E-mail de login/contato; único quando presente
  /// @pii: true
  email String?
  /// CPF; obrigatório para TITULAR (CHECK)
  /// @pii: true
  cpf String?
  /// Telefone E.164 ou nacional; único quando presente
  /// @pii: true
  phone String?
  /// Matrícula SIGS importada (não consultar SIGS direto)
  /// @pii: true
  /// @sens: SAUDE
  sigsMatricula String? @map("sigs_matricula")
}

model PanicEvent {
  /// Evento de pânico ou saúde em aberto/fechado
  /// Trail GPS do evento (array de pontos); não expor em log
  /// @pii: true
  locationTrail Json? @map("location_trail")
  /// Tipo de evento: PANIC | HEALTH (hoje String — considerar enum)
  eventType String @default("PANIC") @map("event_type")
}
```
