const PROD_API_URL = 'https://api-panico.franca.sp.gov.br';
const rawApiUrl = process.env.EXPO_PUBLIC_API_URL || PROD_API_URL;
const apiUrl = /localhost|127\.0\.0\.1/i.test(rawApiUrl) ? PROD_API_URL : rawApiUrl;
const disguiseIcon = process.env.EXPO_PUBLIC_DISGUISE_ICON === '1';
const allowedVariants = ['mainline', 'paralelo', 'vitaguard'];
const envVariant = process.env.APP_VARIANT || 'mainline';
const appVariant = allowedVariants.includes(envVariant) ? envVariant : 'mainline';
const isParallel = appVariant === 'paralelo';
const isVitaGuard = appVariant === 'vitaguard';

const appName = isVitaGuard ? 'VitaGuard' : isParallel ? 'VitaGuard QA' : 'VitaGuard';
const androidPackage = isVitaGuard
  ? 'br.gov.sp.franca.vitaguard'
  : isParallel
    ? 'com.botaodopanico.app.qa'
    : 'com.botaodopanico.app';
const iosBundleId = isVitaGuard
  ? 'br.gov.sp.franca.vitaguard'
  : isParallel
    ? 'br.gov.sp.franca.botaodopanico.qa'
    : 'br.gov.sp.franca.botaodopanico';

const iconPath = './assets/icon-vitaguard.png';
const adaptiveIconPath = './assets/adaptive-icon-vitaguard.png';

module.exports = {
  expo: {
    name: appName,
    slug: 'vitaguard-franca',
    version: '2.33',
    orientation: 'portrait',
    // Troca de ícone só é viável via build (não muda em runtime no Expo Go).
    // Para usar: coloque um arquivo ./assets/icon-disguised.png e rode com EXPO_PUBLIC_DISGUISE_ICON=1
    icon: disguiseIcon ? './assets/icon-disguised.png' : iconPath,
    newArchEnabled: false,
    // Segue a recomendação de estilo automático (claro/escuro conforme o sistema)
    userInterfaceStyle: 'automatic',
    // Mantemos a imagem existente e ajustamos o fundo para branco conforme especificação
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: true,
      // Identificador seguindo o padrão desejado
      bundleIdentifier: iosBundleId,
      // Build number iOS (inteiro; incrementar a cada envio à App Store)
      buildNumber: '9',
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          'O app precisa da sua localizacao para enviar em caso de emergencia ao acionar um alerta.',
        NSLocationAlwaysAndWhenInUseUsageDescription:
          'O rastreador de estacao movel e alertas ativos enviam GPS em segundo plano enquanto o rastreio ou alerta estiver ligado.',
        NSMicrophoneUsageDescription:
          'O app grava audio por 30 segundos ao acionar um alerta para enviar como evidencia.',
        UIBackgroundModes: ['audio', 'remote-notification', 'location'],
        CFBundleURLTypes: [
          {
            CFBundleURLSchemes: [
              isVitaGuard ? 'vitaguard' : 'botaodopanico',
              'vitaguard',
              'botaodopanico',
            ],
          },
        ],
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: adaptiveIconPath,
        backgroundColor: '#ffffff',
      },
      package: androidPackage,
      versionCode: 73,
      softwareKeyboardLayoutMode: 'resize',
      googleServicesFile: './google-services.json',
      permissions: [
        'ACCESS_FINE_LOCATION',
        'ACCESS_COARSE_LOCATION',
        'ACCESS_BACKGROUND_LOCATION',
        'RECORD_AUDIO',
        'POST_NOTIFICATIONS',
        'VIBRATE',
        'WAKE_LOCK',
        'USE_FULL_SCREEN_INTENT',
        'SYSTEM_ALERT_WINDOW',
        'RECEIVE_BOOT_COMPLETED',
        'FOREGROUND_SERVICE',
        'FOREGROUND_SERVICE_LOCATION',
        'FOREGROUND_SERVICE_SPECIAL_USE',
        'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
        'SCHEDULE_EXACT_ALARM',
        'USE_EXACT_ALARM',
      ],
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: true,
          category: ['BROWSABLE', 'DEFAULT'],
          data: [
            {
              scheme: 'https',
              host: 'panico.franca.sp.gov.br',
              pathPrefix: '/alerta/',
            },
          ],
        },
        {
          action: 'VIEW',
          category: ['BROWSABLE', 'DEFAULT'],
          data: [{ scheme: 'vitaguard' }, { scheme: 'botaodopanico' }],
        },
      ],
    },
    plugins: [
      './plugins/with-google-services.js',
      './plugins/with-android-release-signing.js',
      './plugins/with-emergency-notification-channel.js',
      './plugins/with-panic-lockscreen-fsi.js',
      './plugins/with-station-tracker-bubble.js',
      'expo-router',
      [
        'expo-location',
        {
          locationWhenInUsePermission:
            'O app precisa da sua localização para enviar em caso de emergência.',
          locationAlwaysAndWhenInUsePermission:
            'O rastreador de estacao movel e alertas ativos enviam GPS em segundo plano enquanto o rastreio ou alerta estiver ligado.',
          isAndroidBackgroundLocationEnabled: true,
          isAndroidForegroundServiceEnabled: true,
        },
      ],
      [
        'expo-av',
        {
          microphonePermission:
            'O app grava audio por 30 segundos ao acionar um alerta.',
        },
      ],
      [
        'expo-notifications',
        {
          color: '#7c3aed',
          defaultChannel: 'emergency-alerts-v3',
          sounds: ['./assets/emergency_alarm.wav'],
          enableBackgroundRemoteNotifications: true,
        },
      ],
    ],
    // Esquema para deep link conforme especificação
    scheme: isVitaGuard ? 'vitaguard' : 'botaodopanico',
    extra: {
      apiUrl,
      appVariant,
      eas: {
        projectId: '044995e1-3423-4bff-8468-a3df58398dc1',
      },
    },
    owner: 'prefeitura-municipal-de-franca',
  },
};
