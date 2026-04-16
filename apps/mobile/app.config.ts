import type { ConfigContext, ExpoConfig } from 'expo/config';

type Variant = 'mainline' | 'paralelo';

function resolveVariant(): Variant {
  const v = (process.env.APP_VARIANT ?? 'mainline').toLowerCase();
  return v === 'paralelo' ? 'paralelo' : 'mainline';
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const variant = resolveVariant();
  const androidPackage =
    variant === 'paralelo' ? 'com.vitaguard.mobile.paralelo' : 'com.vitaguard.mobile';
  const iosBundle =
    variant === 'paralelo' ? 'com.vitaguard.mobile.paralelo' : 'com.vitaguard.mobile';

  const apiBaseUrl =
    process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ||
    process.env.EXPO_PUBLIC_API_URL?.trim() ||
    process.env.API_BASE_URL?.trim() ||
    'http://127.0.0.1:3001';

  const appChannel =
    process.env.EXPO_PUBLIC_APP_CHANNEL?.trim() ||
    process.env.APP_CHANNEL?.trim() ||
    variant;

  const disguiseIcon = process.env.EXPO_PUBLIC_DISGUISE_ICON === '1';

  return {
    ...config,
    name: variant === 'paralelo' ? 'Vita Guard (paralelo)' : 'Vita Guard',
    slug: 'vitaguard-mobile',
    version: '1.0.0',
    orientation: 'portrait',
    icon: disguiseIcon ? './assets/icon-disguised.png' : './assets/icon.png',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    scheme: 'vitaguard',
    updates: {
      ...config.updates,
      enabled: false,
    },
    plugins: [
      'expo-router',
      [
        'expo-location',
        {
          locationWhenInUsePermission:
            'O app precisa da sua localizacao para enviar em caso de emergencia.',
        },
      ],
      [
        'expo-av',
        {
          microphonePermission: 'O app grava audio por 30 segundos ao acionar o panico.',
        },
      ],
      ['expo-notifications', { color: '#0B5EA8' }],
    ],
    ios: {
      ...config.ios,
      bundleIdentifier: iosBundle,
      supportsTablet: true,
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          'O app precisa da sua localizacao para enviar em caso de emergencia ao acionar o botao de panico.',
        NSMicrophoneUsageDescription:
          'O app grava audio por 30 segundos ao acionar o panico para enviar como evidencia.',
        UIBackgroundModes: ['audio'],
      },
    },
    android: {
      ...config.android,
      package: androidPackage,
      permissions: ['ACCESS_FINE_LOCATION', 'RECORD_AUDIO', 'POST_NOTIFICATIONS'],
    },
    extra: {
      apiUrl: apiBaseUrl,
      apiBaseUrl,
      appChannel,
      appVariant: variant,
    },
  };
};
