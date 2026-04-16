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

  return {
    ...config,
    name: variant === 'paralelo' ? 'Vita Guard (paralelo)' : 'Vita Guard',
    slug: 'vitaguard-mobile',
    // Evita o Expo tentar buscar OTA/EAS Update quando não há projeto configurado na nuvem
    // (reduz erros tipo "fail to download remote update" em rede sem internet).
    updates: {
      ...config.updates,
      enabled: false,
    },
    extra: {
      // Expo carrega `.env` ao avaliar o config: use EXPO_PUBLIC_API_BASE_URL no dia a dia com `expo start`.
      // Prebuild/release: exporte API_BASE_URL (e APP_CHANNEL / APP_VARIANT) antes do comando, como no README.
      apiBaseUrl:
        process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ||
        process.env.API_BASE_URL?.trim() ||
        'http://127.0.0.1:3001',
      appChannel:
        process.env.EXPO_PUBLIC_APP_CHANNEL?.trim() ||
        process.env.APP_CHANNEL?.trim() ||
        variant,
      appVariant: variant,
    },
    android: {
      ...config.android,
      package: androidPackage,
    },
    ios: {
      ...config.ios,
      bundleIdentifier: iosBundle,
    },
  };
};
