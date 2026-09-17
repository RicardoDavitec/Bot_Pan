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
            // Recarrega props dentro do bloco: AGP Decorated nao herda vars do script.
            def uploadPropsFile = rootProject.file('keystore.properties')
            if (uploadPropsFile.exists()) {
                def uploadProps = new Properties()
                uploadProps.load(new FileInputStream(uploadPropsFile))
                storeFile rootProject.file(uploadProps['storeFile'])
                storePassword uploadProps['storePassword']
                keyAlias uploadProps['keyAlias']
                keyPassword uploadProps['keyPassword']
            }
        }`;

function ensureKeystoreHelper(contents) {
  if (contents.includes('def releaseKeystorePropsFile')) {
    return contents;
  }
  const lineAnchor = /^def jscFlavor =/m;
  if (lineAnchor.test(contents)) {
    return contents.replace(lineAnchor, `${KEYSTORE_HELPER}\ndef jscFlavor =`);
  }
  if (contents.includes('android {')) {
    return contents.replace('android {', `${KEYSTORE_HELPER}\nandroid {`);
  }
  throw new Error('with-android-release-signing: ancora Gradle nao encontrada em app/build.gradle');
}

function ensureReleaseSigningConfig(contents) {
  if (contents.includes('def uploadPropsFile = rootProject.file')) return contents;
  let next = contents.replace(
    /\n\s*upload\s*\{\s*if\s*\(releaseKeystorePropsFile\.exists\(\)\)\s*\{[\s\S]*?\}\s*\}/,
    '\n',
  );
  if (!next.includes('def uploadPropsFile = rootProject.file')) {
    next = next.replace(
      /(signingConfigs\s*\{\s*debug\s*\{[\s\S]*?\}\s*)/,
      `$1${RELEASE_SIGNING_BLOCK}\n`,
    );
  }
  return next;
}

function hasUploadKeystore(projectRoot) {
  return fs.existsSync(path.join(projectRoot, SIGNING_DIR, 'keystore.properties'));
}

function ensureReleaseBuildType(contents, useUpload) {
  if (!useUpload) return contents;
  if (contents.includes('signingConfigs.upload') || contents.includes('def uploadPropsFile')) {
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
    contents = ensureReleaseBuildType(
      contents,
      hasUploadKeystore(modConfig.modRequest.projectRoot),
    );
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
