const fs = require('fs');
const path = require('path');
const {
  withProjectBuildGradle,
  withAppBuildGradle,
  withDangerousMod,
} = require('@expo/config-plugins');

const GOOGLE_SERVICES_CLASSPATH =
  "classpath('com.google.gms:google-services:4.4.2')";
const GOOGLE_SERVICES_PLUGIN = "apply plugin: 'com.google.gms.google-services'";

function resolveGoogleServicesPath(projectRoot, configuredPath) {
  if (!configuredPath) return null;
  return path.resolve(projectRoot, configuredPath);
}

function withGoogleServicesFile(config) {
  const configuredPath =
    config.android?.googleServicesFile ?? './google-services.json';

  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const platformRoot = modConfig.modRequest.platformProjectRoot;
      const sourcePath = resolveGoogleServicesPath(projectRoot, configuredPath);
      const destPath = path.join(platformRoot, 'app/google-services.json');

      if (!sourcePath || !fs.existsSync(sourcePath)) {
        throw new Error(
          [
            'H1 FCM: google-services.json ausente.',
            `Esperado em: ${sourcePath}`,
            'Siga docs/03-compilacao/mobile/FCM_FIREBASE_H1_SETUP.md',
          ].join(' '),
        );
      }

      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(sourcePath, destPath);
      return modConfig;
    },
  ]);
}

function withGoogleServicesGradle(config) {
  config = withProjectBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;
    if (!contents.includes('com.google.gms:google-services')) {
      contents = contents.replace(
        "classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')",
        `classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')\n    ${GOOGLE_SERVICES_CLASSPATH}`,
      );
    }
    modConfig.modResults.contents = contents;
    return modConfig;
  });

  config = withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;
    if (!contents.includes('com.google.gms.google-services')) {
      contents = `${contents.trim()}\n\n${GOOGLE_SERVICES_PLUGIN}\n`;
    }
    modConfig.modResults.contents = contents;
    return modConfig;
  });

  return config;
}

module.exports = function withGoogleServices(config) {
  config = withGoogleServicesFile(config);
  config = withGoogleServicesGradle(config);
  return config;
};
