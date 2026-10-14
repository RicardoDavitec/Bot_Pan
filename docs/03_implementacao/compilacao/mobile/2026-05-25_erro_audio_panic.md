# Tentativa de disparo de evento de pânico com áudio — 25/05/2026

## Tentativa executada
- Disparo do botão de pânico no app mobile (APK release)
- Gravação de áudio inicia normalmente (contagem 30s)
- Após ~4 segundos, app exibe "Erro interno do servidor"
- Ao pressionar OK, app volta ao funcionamento normal

## Falha/resultado observado
- Backend retorna erro 500 durante upload/processamento do áudio
- Demais funcionalidades do app seguem funcionando normalmente

## Hipóteses iniciais
- Falha ao salvar arquivo de áudio no backend (permissão, espaço, path inexistente)
- Erro de validação ou exceção não tratada no controller/service
- Limite de tamanho ou formato do arquivo

## Próximos passos
1. Verificar existência e permissão da pasta `uploads/panic-audio/` no backend
2. Analisar logs do backend para identificar stacktrace ou erro detalhado
3. Validar espaço em disco e limites de upload
4. Corrigir causa raiz e testar novo disparo

---

_Registro criado automaticamente via skill registrar-tentativa_
