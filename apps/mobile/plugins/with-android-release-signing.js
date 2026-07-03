const fs = require('fs');
const path = require('path');
const { withAppBuildGradle } = require('@expo/config-plugins');

const KEYSTORE_FILENAME = 'Chave_Vitaguard.keystore';
const SIGNING_DIR = 'signing';

const KEYSTORE_HELPER = `
def releaseKeystorePropsFile = rootProject.file('keystore.properties')
def releaseKeystoreProps = new Properties()
if (releaseKeystorePropsFile.exists()) {
    releaseKeystoreProps.load(new FileInputStream(releaseKeystorePropsFile))
}
`;

const RELEASE_SIGNING_BLOCK = `
        upload {
            if (releaseKeystorePropsFile.exists()) {
                storeFile rootProject.file(releaseKeystoreProps['storeFile'])
                storePassword releaseKeystoreProps['storePassword']
                keyAlias releaseKeystoreProps['keyAlias']
                keyPassword releaseKeystoreProps['keyPassword']
            }
        }`;

function ensureKeystoreHelper(contents) {
  if (contents.includes('releaseKeystorePropsFile')) {
    return contents;
  }
  const anchor = 'def jscFlavor =';
  if (!contents.includes(anchor)) {
    throw new Error('with-android-release-signing: anchor jscFlavor nao encontrado em app/build.gradle');
  }
  return contents.replace(anchor, `${KEYSTORE_HELPER}\n${anchor}`);
}

function ensureReleaseSigningConfig(contents) {
  if (contents.includes('signingConfigs.upload')) {
    return contents;
  }

  return contents.replace(
    /(signingConfigs\s*\{\s*debug\s*\{[\s\S]*?\}\s*)/,
    `$1${RELEASE_SIGNING_BLOCK}\n`,
  );
}

function ensureReleaseBuildType(contents) {
  if (contents.includes('signingConfigs.upload')) {
    return contents.replace(
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.(debug|release)/,
      '$1signingConfig signingConfigs.upload',
    );
  }
  return contents;
}

function withReleaseSigningGradle(config) {
  return withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;
    contents = ensureKeystoreHelper(contents);
    contents = ensureReleaseSigningConfig(contents);
    contents = ensureReleaseBuildType(contents);
    modConfig.modResults.contents = contents;
    return modConfig;
  });
}

function copyKeystoreIfPresent(projectRoot, platformRoot) {
  const signingDir = path.join(projectRoot, SIGNING_DIR);
  const dest = path.join(platformRoot, KEYSTORE_FILENAME);
  const propsDest = path.join(platformRoot, 'keystore.properties');
  const propsSource = path.join(signingDir, 'keystore.properties');

  const candidates = [
    path.join(signingDir, KEYSTORE_FILENAME),
    path.join(platformRoot, KEYSTORE_FILENAME),
    path.join(projectRoot, 'android', KEYSTORE_FILENAME),
    path.join(projectRoot, KEYSTORE_FILENAME),
    path.join(projectRoot, 'Chave_vitaguard.keystore'),
  ];

  if (!fs.existsSync(dest)) {
    for (const source of candidates) {
      if (source !== dest && fs.existsSync(source)) {
        fs.copyFileSync(source, dest);
        break;
      }
    }
  }

  if (!fs.existsSync(propsDest) && fs.existsSync(propsSource)) {
    fs.copyFileSync(propsSource, propsDest);
  }
}

module.exports = function withAndroidReleaseSigning(config) {
  config = withReleaseSigningGradle(config);

  const { withDangerousMod } = require('@expo/config-plugins');
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const platformRoot = modConfig.modRequest.platformProjectRoot;
      copyKeystoreIfPresent(projectRoot, platformRoot);

      return modConfig;
    },
  ]);
};
