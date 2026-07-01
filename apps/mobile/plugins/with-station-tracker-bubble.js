const fs = require('fs');
const path = require('path');
const { withMainApplication, withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');

const BUBBLE_KOTLIN_FILES = [
  'TrackerBubbleManager.kt',
  'TrackerBubbleModule.kt',
  'TrackerBubblePackage.kt',
  'TrackerBubbleLifecycle.kt',
  'StationTrackingWakeLock.kt',
  'FloatingBubbleForegroundService.kt',
];

function withTrackerBubbleKotlinFiles(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const platformRoot = modConfig.modRequest.platformProjectRoot;
      const packageName = modConfig.android?.package ?? 'br.gov.sp.franca.vitaguard';
      const packagePath = packageName.replace(/\./g, '/');
      const destDir = path.join(platformRoot, 'app/src/main/java', packagePath);

      fs.mkdirSync(destDir, { recursive: true });
      for (const fileName of BUBBLE_KOTLIN_FILES) {
        const srcFile = path.join(projectRoot, 'plugins/android', fileName);
        const destFile = path.join(destDir, fileName);
        fs.copyFileSync(srcFile, destFile);
      }
      return modConfig;
    },
  ]);
}

function withFloatingBubbleServiceManifest(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults;
    const app = manifest.manifest.application?.[0];
    if (!app) return modConfig;

    const packageName = modConfig.android?.package ?? 'br.gov.sp.franca.vitaguard';
    const serviceName = '.FloatingBubbleForegroundService';

    app.service = app.service ?? [];
    const exists = app.service.some((entry) => entry.$?.['android:name'] === serviceName);
    if (!exists) {
      app.service.push({
        $: {
          'android:name': serviceName,
          'android:exported': 'false',
          'android:foregroundServiceType': 'specialUse',
        },
        property: [
          {
            $: {
              'android:name': 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE',
              'android:value': 'Atalho flutuante VitaGuard com tela bloqueada',
            },
          },
        ],
      });
    }

    const usesPermission = manifest.manifest['uses-permission'] ?? [];
    const specialUsePerm = 'android.permission.FOREGROUND_SERVICE_SPECIAL_USE';
    if (!usesPermission.some((p) => p.$?.['android:name'] === specialUsePerm)) {
      usesPermission.push({ $: { 'android:name': specialUsePerm } });
      manifest.manifest['uses-permission'] = usesPermission;
    }

    modConfig.modResults = manifest;
    return modConfig;
  });
}

function withMainApplicationTrackerBubblePackage(config) {
  return withMainApplication(config, (modConfig) => {
    let src = modConfig.modResults.contents;
    const packageName = modConfig.android?.package ?? 'br.gov.sp.franca.vitaguard';

    if (!src.includes('TrackerBubblePackage')) {
      const target = 'PackageList(this).packages.apply {';
      if (src.includes(target)) {
        src = src.replace(
          target,
          `${target}\n              add(${packageName}.TrackerBubblePackage())`,
        );
      }
    }

    if (!src.includes('TrackerBubbleLifecycle.register')) {
      const onCreateMarker = 'super.onCreate()';
      if (src.includes(onCreateMarker)) {
        src = src.replace(
          onCreateMarker,
          `${onCreateMarker}\n    ${packageName}.TrackerBubbleLifecycle.register(this)`,
        );
      }
    }

    modConfig.modResults.contents = src;
    return modConfig;
  });
}

module.exports = function withStationTrackerBubble(config) {
  config = withTrackerBubbleKotlinFiles(config);
  config = withFloatingBubbleServiceManifest(config);
  config = withMainApplicationTrackerBubblePackage(config);
  return config;
};
