import Constants from 'expo-constants';

export type AppExtra = {
  apiBaseUrl?: string;
  appChannel?: string;
  appVariant?: string;
};

export function getAppExtra(): AppExtra {
  return (Constants.expoConfig?.extra ?? {}) as AppExtra;
}
