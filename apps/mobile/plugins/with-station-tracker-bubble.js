const fs = require('fs');
const path = require('path');
const { withMainApplication, withDangerousMod } = require('@expo/config-plugins');

const BUBBLE_KOTLIN_FILES = [
  'TrackerBubbleManager.kt',
  'TrackerBubbleModule.kt',
  'TrackerBubblePackage.kt',
  'TrackerBubbleLifecycle.kt',
  'StationTrackingWakeLock.kt',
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
      } else {
        console.warn('[with-station-tracker-bubble] Nao foi possivel encontrar getPackages() em MainApplication.kt');
      }
    }

    if (!src.includes('TrackerBubbleLifecycle.register')) {
      const onCreateMarker = 'super.onCreate()';
      if (src.includes(onCreateMarker)) {
        src = src.replace(
          onCreateMarker,
          `${onCreateMarker}\n    ${packageName}.TrackerBubbleLifecycle.register(this)`,
        );
      } else {
        console.warn('[with-station-tracker-bubble] Nao foi possivel registrar TrackerBubbleLifecycle em onCreate');
      }
    }

    modConfig.modResults.contents = src;
    return modConfig;
  });
}

module.exports = function withStationTrackerBubble(config) {
  config = withTrackerBubbleKotlinFiles(config);
  config = withMainApplicationTrackerBubblePackage(config);
  return config;
};
