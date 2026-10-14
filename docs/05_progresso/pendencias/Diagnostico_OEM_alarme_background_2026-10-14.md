Diagnóstico aprofundado inconsistência de suporte multiplataforma de dispositivos móveis:
e checklist em camadas: VitaGuard (Bot_Pan)

🔴 1.1 Bug no pedido de microfone (permissions.ts)
A linha é:

verificar:
'''
const status = result.status ?? (result as {granted?: boolean}).granted ? 'granted' : 'denied';
Em JavaScript, o ?? (nullish coalescing, "se for nulo, use este valor") é avaliado antes do ? :. A linha vira (result.status ?? granted) ? 'granted' : 'denied'. Como result.status é um texto ('denied', por exemplo) e todo texto não vazio vale "verdadeiro", o resultado é sempre 'granted'.
'''

Efeito: o app acredita que tem microfone mesmo quando o usuário negou. A gravação de 30 s falha em silêncio e o aviso "Permissão negada" nunca aparece. Isso é grave para a evidência de áudio.

Correção sugerida:
'''
const result = await Audio.requestPermissionsAsync();
if (result.granted || result.status === 'granted') return true;
const canAskAgain = result.canAskAgain !== false;
// ...segue o Alert como já está
'''
🟠 1.2 permissions.ts cobre pouco
Ele trata só sobreposição (Overlay), localização em primeiro plano e microfone. Neste arquivo não há:

localização em segundo plano (requestBackgroundPermissionsAsync);
notificações (Android 13 ou superior);
isenção de bateria;
qualquer lógica por fabricante.
Parte disso pode estar em emergency-permissions.ts e full-screen-intent-permission.ts (verificar). Mesmo assim, são três fluxos separados, sem uma visão única de "o aparelho está protegido?".

🟠 1.3 register-panic-background.ts
✅ Correto: importar as tasks no topo para funcionarem com o app "morto" (modo headless, sem tela) é o padrão certo do expo-task-manager.
⚠️ void bootstrapEmergencyNotifications() e void registerBackgroundNotificationTask() não têm .catch. Se falharem, o erro some, ou vira unhandled rejection sem registro.
⚠️ promptEmergencyAndroidPermissionsIfNeeded() roda no momento do carregamento do módulo. Nesse instante a Activity (a tela do Android) pode ainda não estar pronta. Em alguns aparelhos o diálogo de permissão não aparece ou aparece fora de hora (verificar).
⚠️ Não há passo de fabricante. Em aparelhos agressivos, o app registra a tarefa e o sistema a derruba sem que ninguém saiba.

🟠 1.4 Plugin with-panic-lockscreen-fsi.js
✅ Bom: setShowWhenLocked(true) e setTurnScreenOn(true) (API 27 ou superior) são o jeito moderno de abrir sobre a tela de bloqueio. Também há tratamento em onNewIntent.
⚠️ Frágil: o plugin altera a MainActivity por troca de texto (src.replace(' setTheme(R.style.AppTheme);', …)). Se uma versão do Expo mudar essa linha, a troca não acontece e nada avisa. O build passa e a tela de bloqueio deixa de funcionar.
⚠️ Risco de manutenção: as constantes EXPO_BUILDER_REL e EXPO_FCM_DELEGATE_REL mostram que o plugin localiza e modifica arquivos dentro de node_modules/expo-notifications. Qualquer atualização dessa biblioteca pode quebrar o patch (verificar o que ele faz).
⚠️ FLAG_KEEP_SCREEN_ON na MainActivity mantém a tela sempre acesa enquanto o app estiver visível. Isso é aceitável durante um alerta, mas gasta bateria no uso normal.
⚠️ Variantes: o plugin copia PanicFullScreenIntent.kt e outros arquivos usando o package da variante. Se esses .kt tiverem package br.gov.sp.franca.vitaguard escrito fixo, as variantes mainline e paralelo não compilam, ou ficam inconsistentes (verificar).

🟢 1.5 Pontos fortes
Já existe o padrão de módulo nativo Kotlin (OverlayPermissionModule e OverlayPermissionPackage, copiados por plugin). Posso reaproveitar esse mesmo padrão para a camada de fabricantes.
A verificação de sobreposição já tem try/catch e plano alternativo (Linking.openSettings()).
As três variantes (mainline, paralelo, vitaguard) já estão separadas com identificadores próprios.
2. Regras do Android 14 a 16 que pesam em um botão do pânico (verificar cada uma)
Regra	Impacto no VitaGuard
Tela cheia (FSI) no Android 14 ou superior: apps que não são de chamada ou alarme podem ter USE_FULL_SCREEN_INTENT negada por padrão em instalações pela Play. O usuário concede em Configurações.	Sem isso o alerta vira só notificação. Já existe full-screen-intent-permission.ts, mas é preciso verificar se ele checa canUseFullScreenIntent() e leva o usuário à tela certa.
Início de serviço em primeiro plano em segundo plano: serviços de localização e microfone têm restrição ("só quando em uso").	Para um push iniciar o GPS com o app fechado, normalmente é necessária a localização "o tempo todo" (ACCESS_BACKGROUND_LOCATION). Hoje permissions.ts só pede a de primeiro plano.
Android 14 ou superior: o tipo do serviço (location, microphone) precisa ser declarado no manifesto, com a permissão correspondente.	Conferir FOREGROUND_SERVICE_LOCATION e FOREGROUND_SERVICE_MICROPHONE.
Android 15: serviços de certos tipos (inclusive microphone) não podem ser iniciados a partir de BOOT_COMPLETED.	Religar o GPS após reiniciar o celular é permitido para location. O microfone não.
Android 16 e Expo SDK 54: edge-to-edge (tela inteira, sob as barras do sistema) obrigatório.	As telas novas do guia precisam respeitar as áreas seguras (react-native-safe-area-context, que o projeto já usa).
"Forçar parada" pelo usuário	Nenhum push nem alarme acorda o app. Só o heartbeat do servidor detecta isso.
3. Mapa de fabricantes problemáticos
A classificação é de risco para apps de segundo plano. A ordem geral segue o ranking do dontkillmyapp.com (Huawei, Xiaomi, OnePlus, Samsung, Meizu, Asus, Oppo, Vivo, realme, Motorola, Tecno etc.). Os nomes de menus variam por versão (verificar).

Risco	Marca / linha (sistema)	Pontos críticos para o botão do pânico	O que o app deve guiar
🔴 Muito alto	Xiaomi, Redmi, Poco (HyperOS / MIUI)	Autostart; economia de bateria; pop-up em segundo plano; exibir na tela de bloqueio; limpeza dos recentes	Autostart, bateria "Sem restrições", as duas permissões extras, cadeado nos recentes
🔴 Muito alto	Huawei, Honor (EMUI / HarmonyOS / MagicOS)	"Iniciar apps" (gerenciar manualmente); aparelhos recentes não têm Google Play Services, então não há FCM	Gerenciar manualmente: Autoiniciar, Iniciar secundário, Executar em segundo plano; canal de alerta alternativo
🔴 Muito alto	Oppo, realme, OnePlus (ColorOS / realme UI / OxygenOS)	Início automático; "Permitir atividade em segundo plano"; otimização profunda; congelamento de apps	Início automático, bateria sem restrição, bloquear nos recentes
🔴 Muito alto	Vivo, iQOO (Funtouch / OriginOS)	"Gerenciamento de início em segundo plano"; alto consumo em segundo plano	Permitir início em segundo plano e consumo alto
🔴 Alto	Tecno, Infinix, itel (HiOS / XOS, grupo Transsion), comuns em aparelhos de entrada	Gerenciador próprio de memória e autostart	Autostart e lista de exceção do gerenciador
🟠 Médio	Samsung (One UI)	"Apps em suspensão", "suspensão profunda", otimização automática. Funciona no seu aparelho, mas muda por modelo e versão (linha A de entrada se comporta diferente da S)	Retirar das listas de suspensão; bateria "Sem restrições"
🟠 Médio	Asus (ZenUI), Lenovo, Meizu	Autostart e gerenciador móvel	Autostart e bateria
🟡 Baixo a médio	Motorola (quase stock)	Bateria adaptável e gerenciamento de bateria do app. Em geral é mais tolerante, mas a tela cheia (FSI) e o Não Perturbe precisam de conferência	Bateria "Sem restrições", FSI, DND
🟢 Baixo	Google Pixel, Nokia/HMD, Sony (Android próximo do padrão)	Só as regras padrão do Android (seção 2) e os App Standby Buckets (faixa "Restrito")	Isenção de bateria e FSI
Observação sobre Huawei e Honor sem Google: nesses aparelhos o FCM não existe. Para um botão do pânico, a recomendação é um canal alternativo (consulta periódica ao servidor, polling, com serviço em primeiro plano ativo, ou HMS Push) e um aviso claro ao usuário de que a proteção é reduzida. Priorize pelos dados reais: depois da Fase 1, os modelos mais frequentes na sua base de usuários definem quais perfis valem o esforço primeiro.

4. Arquitetura proposta: 6 camadas testáveis
Copiar
 L1 Detecção        → fabricante, marca, modelo, versão Android, GMS sim/não
        ▼
 L2 Perfis OEM      → "receita" por fabricante (JSON remoto, atualizável sem publicar app)
        ▼
 L3 Estado          → máquina de estados: cada proteção = OK / FALTA / NÃO VERIFICÁVEL
        ▼
 L4 Ações nativas   → módulo Kotlin: abre telas de bateria/autostart com plano alternativo
        ▼
 L5 Interface       → guia passo a passo + banner permanente + tela de diagnóstico
        ▼
 L6 Observabilidade → log de eventos, motivo de encerramento, heartbeat no servidor
Cada camada tem teste próprio. Se uma falhar, as de baixo continuam funcionando.

Exemplo de perfil (L2):

Copiar
{
  "id": "xiaomi",
  "match": { "manufacturer": ["xiaomi"], "brand": ["xiaomi", "redmi", "poco"] },
  "steps": [
    { "id": "battery",  "kind": "BATTERY_EXEMPT", "verifiable": true },
    { "id": "autostart", "kind": "AUTOSTART",     "verifiable": false },
    { "id": "popup",    "kind": "BG_POPUP",       "verifiable": "best-effort" },
    { "id": "lockscreen","kind": "LOCKSCREEN",    "verifiable": "best-effort" },
    { "id": "pin",      "kind": "PIN_RECENTS",    "verifiable": false }
  ]
}
Onde:

match: critérios para escolher o perfil, comparando Build.MANUFACTURER e Build.BRAND. A Redmi e a Poco costumam informar fabricante "Xiaomi".
verifiable: se o app consegue ler o estado. false significa que só dá para orientar e pedir confirmação do usuário.
best-effort: tentativa não oficial, que pode falhar. Nesse caso o app cai para a confirmação manual.
5. Checklist sequencial (fase → portão de teste 🧪)
🔹 Fase 0: Correções rápidas e linha de base (≈ 1 dia)
 Corrigir o bug do microfone (seção 1.1).
 Criar teste unitário: com status: 'denied', a função deve retornar false.
 Adicionar .catch com registro em bootstrapEmergencyNotifications() e registerBackgroundNotificationTask().
 Obter o trecho android completo do app.config.js e o AndroidManifest.xml gerado, e comparar.
 Decidir a política da pasta android/: gerada (ignorada no Git) ou versionada.
 Verificar o package declarado dentro dos .kt copiados e compilar as 3 variantes (mainline, paralelo, vitaguard).
 Registrar por escrito o comportamento atual na Poco (o que falha e quando).
 🧪 Portão 0: teste do microfone passa e as 3 variantes compilam.
🔹 Fase 1: Observabilidade (≈ 2 dias)
 Adicionar expo-device e expo-battery (modo de economia de energia).
 Criar lib/device-info.ts (fabricante, marca, modelo, Android, API, variante, versão do app).
 Criar lib/event-log.ts (registro local limitado em AsyncStorage): app aberto, task registrada, GPS iniciado ou parado, push recebido, alerta disparado, permissão negada.
 Módulo Kotlin ExitInfo que lê ApplicationExitInfo (Android 11 ou superior), para saber por que o sistema encerrou o app.
 Tela oculta "Diagnóstico" com ✅ ou ❌ por item e botão "Exportar log".
 Enviar modelo e fabricante ao backend junto do registro do token push (alimenta a priorização de perfis).
 🧪 Portão 1: na Poco, 8 h em segundo plano com tela bloqueada, e o log aponta o motivo da queda.
🔹 Fase 2: Detecção e perfis (≈ 2 dias)
 Criar lib/oem-profiles.ts com os perfis da seção 3 (Xiaomi, Huawei/Honor, Oppo/realme/OnePlus, Vivo, Transsion, Samsung, Asus/Lenovo, Motorola, genérico).
 Perfil genérico obrigatório: todo fabricante desconhecido recebe bateria, notificações e FSI.
 Carregar o JSON de perfis do backend ou de feature-flags.ts, com cópia embutida como reserva (funciona sem internet).
 Detectar GMS (Google Play Services) sim ou não, para escolher o canal de alerta.
 🧪 Portão 2: teste unitário com 15 combinações simuladas de fabricante/marca, e cada uma escolhe o perfil certo, inclusive o genérico.
🔹 Fase 3: Módulo nativo OemSettings em Kotlin (≈ 3 dias)
Siga o mesmo padrão do OverlayPermissionModule (copiado por plugin), para manter a consistência.

 isIgnoringBatteryOptimizations() e requestIgnoreBatteryOptimizations().
 openAutostart(), openBackgroundLaunch() e openAppDetails(), com lista de candidatos por fabricante e plano alternativo.
 Usar try/catch em volta do startActivity, e não resolveActivity(). No Android 11 ou superior a visibilidade de pacotes faz o resolveActivity devolver "nada" mesmo quando a tela existe.
 Declarar no manifesto REQUEST_IGNORE_BATTERY_OPTIMIZATIONS e <queries>, se necessário.
 Xiaomi: tentativa de leitura dos estados de pop-up e tela de bloqueio (não oficial, ver seção 6).
 🧪 Portão 3: em cada aparelho do laboratório, cada botão abre uma tela (a correta ou a de detalhes do app) e nenhum causa falha do app.
🔹 Fase 4: Máquina de estados das permissões (≈ 3 dias)
 Criar lib/protection-state.ts, que unifica permissions.ts, emergency-permissions.ts, full-screen-intent-permission.ts e o Overlay.
 Ordem fixa e uma por vez: notificações → localização em uso → localização o tempo todo → microfone → FSI → sobreposição (só se a bolha for usada) → bateria → passos do fabricante.
 Cada item devolve OK, FALTA ou NAO_VERIFICAVEL.
 Pedir permissões a partir de uma tela, e não no carregamento do módulo (corrige o achado 1.3).
 Definir o comportamento reduzido de cada negação (sem GPS, o alerta sai sem posição; sem áudio, sai sem evidência; nunca bloquear o disparo).
 Reavaliar tudo quando o app volta ao primeiro plano (AppState), pois o usuário acabou de mexer nas Configurações.
 🧪 Portão 4: negar cada permissão, uma por vez, e o alerta ainda dispara nos 2 aparelhos principais.
🔹 Fase 5: Interface guiada (≈ 3 dias)
 Tela "Proteção do aparelho": passos numerados, botão "Abrir configuração" e indicador de estado.
 Texto simples ("O seu celular pode fechar o botão do pânico para economizar bateria. Vamos evitar isso.") e figuras por fabricante.
 Banner fixo na tela principal enquanto houver item FALTA.
 Para itens NAO_VERIFICAVEL: botão "Já fiz" e um aviso lembrando de testar.
 Botão "Testar proteção": dispara um alerta de teste e confirma que ele chegou.
 Respeitar o modo camuflado (camouflage-copy.ts): nenhum texto pode revelar a função de pânico quando o modo estiver ativo.
 🧪 Portão 5: uma pessoa leiga conclui o guia sozinha na Poco e em um segundo fabricante, em menos de 5 minutos.
🔹 Fase 6: Regras de segundo plano do Android 14 a 16 (≈ 3 dias)
 Confirmar foregroundServiceType e as permissões FOREGROUND_SERVICE_LOCATION e FOREGROUND_SERVICE_MICROPHONE.
 Confirmar a localização o tempo todo (ACCESS_BACKGROUND_LOCATION) para iniciar o GPS a partir de um push com o app fechado.
 Gravação de áudio: iniciar só com o app visível ou com a bolha na tela. Se não puder, enviar o alerta sem áudio e registrar.
 Reinício do celular (BOOT_COMPLETED): religar somente o GPS, e nunca o microfone (regra do Android 15).
 Revisar o UIBackgroundModes: audio do iOS e removê-lo se não houver uso contínuo real, para evitar rejeição na App Store.
 🧪 Portão 6: com a tela bloqueada por 2 h, o servidor recebe posições sem lacunas em todos os aparelhos do laboratório.
🔹 Fase 7: Blindagem do plugin de tela de bloqueio (≈ 2 dias)
 Fazer o plugin falhar o build (com mensagem clara) quando um replace não encontrar o trecho esperado, em vez de ignorar.
 Criar uma verificação automática (CI) que lê o manifesto e a MainActivity gerados e confirma showWhenLocked, turnScreenOn, o canal de emergência e o FSI.
 Substituir as alterações em node_modules/expo-notifications por patch-package versionado, ou por um módulo próprio, e fixar a versão da biblioteca.
 Garantir que os .kt não tenham package fixo (usar um marcador substituído no plugin).
 Limitar o FLAG_KEEP_SCREEN_ON ao tempo em que um alerta estiver ativo.
 Se a importância do canal de emergência mudar, criar um novo ID de canal, pois o Android não deixa alterá-la depois de criado.
 🧪 Portão 7: com o app fechado e a tela bloqueada, um alerta enviado pelo painel web acende a tela e abre o alerta em Samsung, Poco e mais um fabricante. Um prebuild limpo reproduz o mesmo resultado.
🔹 Fase 8: Heartbeat e alerta de inatividade (≈ 3 dias)
 Endpoint no backend: o app envia a cada N minutos o estado da proteção (L3), bateria, último GPS e versão.
 Regra no servidor: sem sinal por mais de X minutos → "sem cobertura" no painel web do operador e do responsável.
 Push ao usuário: "Seu botão do pânico pode estar inativo. Toque para corrigir."
 Documentar que, após "Forçar parada", só o servidor percebe.
 🧪 Portão 8: "Forçar parada" na Poco gera o aviso de inatividade no painel dentro do prazo definido.
🔹 Fase 9: Casos especiais (≈ 2 dias)
 Huawei e Honor sem GMS: canal alternativo (consulta periódica com serviço em primeiro plano ativo) e aviso de proteção reduzida.
 Modo de economia de energia ativo (expo-battery): aviso imediato.
 Android 16: validar o guia com edge-to-edge.
 Documentar os aparelhos não recomendados quando o teste mostrar que a proteção é inviável.
 🧪 Portão 9: cada caso especial tem comportamento definido e documentado.
🔹 Fase 10: Laboratório, conformidade e liberação (contínua)
 Laboratório mínimo de 6 a 8 aparelhos reais: Samsung linha A, Samsung linha S, Motorola Moto G, Xiaomi/Redmi/Poco, realme ou Oppo, Infinix ou Tecno, Vivo, Pixel (referência) e, se possível, um Honor ou Huawei. Serviços de nuvem de aparelhos não reproduzem bem o encerramento por fabricante.
 Roteiro fixo: tela bloqueada por 8 h, reinício, deslizar o app, economia de bateria, Doze (adb shell dumpsys deviceidle force-idle), rede caindo.
 Declarações na Play Console: serviços em primeiro plano, localização em segundo plano, tela cheia e isenção de bateria, com vídeo demonstrativo.
 Revisar a política de privacidade na LGPD (Lei Geral de Proteção de Dados): localização, áudio e saúde são dados sensíveis.
 Liberação gradual (interno → piloto → geral), acompanhando a taxa de "proteção completa" por fabricante.
 🧪 Portão 10: ≥ 95 % dos aparelhos do piloto reportando "proteção completa" por 7 dias.
6. Trechos de apoio (Kotlin)
6.1 Abertura de telas de fabricante com plano alternativo
Copiar
object OemIntents {
  // Candidatos da comunidade (verificar em cada versão do sistema)
  private val autostart = mapOf(
    "xiaomi" to listOf(ComponentName("com.miui.securitycenter",
        "com.miui.permcenter.autostart.AutoStartManagementActivity")),
    "huawei" to listOf(ComponentName("com.huawei.systemmanager",
        "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity")),
    "oppo"   to listOf(ComponentName("com.coloros.safecenter",
        "com.coloros.safecenter.permission.startup.StartupAppListActivity")),
    "vivo"   to listOf(ComponentName("com.vivo.permissionmanager",
        "com.vivo.permissionmanager.activity.BgStartUpManagerActivity")),
    "asus"   to listOf(ComponentName("com.asus.mobilemanager",
        "com.asus.mobilemanager.autostart.AutoStartActivity")),
    "transsion" to listOf(ComponentName("com.transsion.phonemaster",
        "com.cyin.himgr.autostart.AutoStartActivity"))
  )

  fun openAutostart(ctx: Context, key: String): Boolean {
    for (c in autostart[key].orEmpty()) {
      try {
        ctx.startActivity(Intent().setComponent(c).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        return true
      } catch (_: Exception) { /* tenta o próximo */ }
    }
    return openAppDetails(ctx) // plano alternativo
  }

  fun openAppDetails(ctx: Context): Boolean = try {
    ctx.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
      .setData(Uri.parse("package:${ctx.packageName}"))
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true
  } catch (_: Exception) { false }
}
Onde:

ComponentName(pacote, classe): endereço exato de uma tela dentro do app de segurança do fabricante.
Intent: pedido ao Android para abrir essa tela.
FLAG_ACTIVITY_NEW_TASK: abre a tela fora do contexto de uma Activity.
Os endereços não são API oficial. Podem mudar a cada versão, por isso há várias tentativas e o plano alternativo.
6.2 Leitura não oficial dos estados da Xiaomi (melhor esforço)
Copiar
fun miuiOp(ctx: Context, op: Int): Int? = try {
  val ops = ctx.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
  val m = AppOpsManager::class.java.getMethod("checkOpNoThrow",
      Int::class.java, Int::class.java, String::class.java)
  m.invoke(ops, op, Process.myUid(), ctx.packageName) as Int   // 0 = permitido
} catch (_: Exception) { null }                                // null = não verificável
// op 10021 = pop-up em segundo plano ; op 10020 = exibir na tela de bloqueio
Onde:

AppOpsManager: serviço do Android que guarda o estado de permissões especiais.
op 10020/10021: códigos usados pela Xiaomi, conhecidos pela comunidade e sem garantia.
Retorno null: o app não consegue verificar e deve pedir a confirmação do usuário e fazer o teste real de alerta.
⚠️ Isso corrige o que escrevi antes (que não havia como consultar): não há API pública, mas existe essa técnica não oficial. Como usa reflexão, pode ser bloqueada em versões novas do Android (verificar).

7. Resumo de prioridades
Ordem	Fase	Motivo
1ª	0 (bug do microfone e linha de base)	Falha real já confirmada, correção barata
2ª	1 (observabilidade)	Prova a causa da queda e orienta a priorização por modelo
3ª	2 a 5 (perfis, módulo nativo, estados, guia)	Resolvem Poco e fabricantes semelhantes
4ª	7 (blindagem do plugin)	Evita perder a tela de bloqueio numa atualização do Expo
5ª	6 e 8 (Android 14 a 16 e heartbeat)	Robustez e rede de segurança
6ª	9 e 10	Casos especiais, conformidade e liberação
8. Para fechar as lacunas (verificar)
Professor Ricardo, com estes arquivos eu transformo os itens (verificar) em conclusões firmes:

O trecho do app.config.js a partir de googleServicesFile, ou seja, o bloco android completo, com permissions e plugins.
O restante de with-panic-lockscreen-fsi.js (a partir de withMainActivityManifestFlags).
PanicFullScreenIntent.kt e PanicNotificationPresenter.kt (da pasta plugins/android).
emergency-permissions.ts, full-screen-intent-permission.ts e panic-tracking/task.ts.
Se preferir, posso começar pelo código pronto da Fase 0 (correção do microfone com teste) e pelo módulo OemSettings completo, no padrão do OverlayPermission. Por qual o senhor quer começar?