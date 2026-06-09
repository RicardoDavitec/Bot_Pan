module.exports = {
  expo: {
    name: 'Alarme Teste',
    slug: 'alarm-test',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      backgroundColor: '#FF3B30',
    },
    android: {
      package: 'br.gov.sp.franca.alarmtest',
      versionCode: 1,
      permissions: ['VIBRATE', 'WAKE_LOCK', 'POST_NOTIFICATIONS'],
    },
    plugins: [
      [
        'expo-av',
        {
          microphonePermission: false,
        },
      ],
      [
        'expo-notifications',
        {
          color: '#FF3B30',
          sounds: ['./assets/emergency_alarm.wav'],
        },
      ],
    ],
  },
};
