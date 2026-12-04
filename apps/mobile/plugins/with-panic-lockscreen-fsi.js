const fs = require('fs');
const path = require('path');
const {
  withMainActivity,
  withMainApplication,
  withAndroidManifest,
  withAppBuildGradle,
  withDangerousMod,
} = require('@expo/config-plugins');

const PANIC_KOTLIN_FILES = [
  'PanicFullScreenIntent.kt',
  'PanicNotificationPresenter.kt',
  'OverlayPermissionModule.kt',
  'OverlayPermissionPackage.kt',
];
const EXPO_BUILDER_REL =
  'node_modules/expo-notifications/android/src/main/java/expo/modules/notifications/notifications/presentation/builders/ExpoNotificationBuilder.kt';
const EXPO_FCM_DELEGATE_REL =
  'node_modules/expo-notifications/android/src/main/java/expo/modules/notifications/service/delegates/FirebaseMessagingDelegate.kt';

function findExpoFilePath(projectRoot, relativePath) {
  let dir = projectRoot;
  for (let depth = 0; depth < 6; depth += 1) {
    const candidate = path.join(dir, relativePath);
    if (fs.existsSync(candidate)) return candidate;
    dir = path.dirname(dir);
  }
  return null;
}

function findExpoNotificationBuilderPath(projectRoot) {
  return findExpoFilePath(projectRoot, EXPO_BUILDER_REL);
}

function findExpoFirebaseMessagingDelegatePath(projectRoot) {
  return findExpoFilePath(projectRoot, EXPO_FCM_DELEGATE_REL);
}

const MAIN_ACTIVITY_WAKE = `
    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(true)
      setTurnScreenOn(true)
    }
    window.addFlags(
      android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
      android.view.WindowManager.LayoutParams.FLAG_ALLOW_LOCK_WHILE_SCREEN_ON
    )`;

function withPanicKotlinFile(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const platformRoot = modConfig.modRequest.platformProjectRoot;
      const packageName = modConfig.android?.package ?? 'br.gov.sp.franca.vitaguard';
      const packagePath = packageName.replace(/\./g, '/');
      const destDir = path.join(platformRoot, 'app/src/main/java', packagePath);

      fs.mkdirSync(destDir, { recursive: true });
      for (const fileName of PANIC_KOTLIN_FILES) {
        const srcFile = path.join(projectRoot, 'plugins/android', fileName);
        const destFile = path.join(destDir, fileName);
        fs.copyFileSync(srcFile, destFile);
      }
      return modConfig;
    },
  ]);
}

function withMainActivityLockScreen(config) {
  return withMainActivity(config, (modConfig) => {
    let src = modConfig.modResults.contents;
    if (
      src.includes('override fun onNewIntent') &&
      !src.includes('setIntent(intent)')
    ) {
      src = src.replace(
        'override fun onNewIntent(intent: android.content.Intent?) {\n    super.onNewIntent(intent)',
        'override fun onNewIntent(intent: android.content.Intent?) {\n    if (intent != null) {\n      setIntent(intent)\n    }\n    super.onNewIntent(intent)',
      );
    }

    if (src.includes('setShowWhenLocked(true)')) {
      modConfig.modResults.contents = src;
      return modConfig;
    }

    src = src.replace(
      '    setTheme(R.style.AppTheme);',
      `    setTheme(R.style.AppTheme);${MAIN_ACTIVITY_WAKE}`,
    );

    if (!src.includes('override fun onNewIntent')) {
      src = src.replace(
        '  override fun invokeDefaultOnBackPressed() {',
        `  override fun onNewIntent(intent: android.content.Intent?) {
    if (intent != null) {
      setIntent(intent)
    }
    super.onNewIntent(intent)
    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(true)
      setTurnScreenOn(true)
    }
  }

  override fun invokeDefaultOnBackPressed() {`,
      );
    }

    modConfig.modResults.contents = src;
    return modConfig;
  });
}

function withMainActivityManifestFlags(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults;
    const app = manifest.manifest.application?.[0];
    if (!app?.activity) return modConfig;

    for (const activity of app.activity) {
      if (activity.$?.['android:name'] !== '.MainActivity') continue;
      activity.$['android:showWhenLocked'] = 'true';
      activity.$['android:turnScreenOn'] = 'true';
    }
    return modConfig;
  });
}

function patchExpoNotificationBuilder(projectRoot, packageName) {
  const builderPath = findExpoNotificationBuilderPath(projectRoot);
  if (!builderPath) {
    console.warn(
      '[with-panic-lockscreen-fsi] ExpoNotificationBuilder nao encontrado a partir de',
      projectRoot,
    );
    return;
  }

  let contents = fs.readFileSync(builderPath, 'utf8');
  if (contents.includes('PanicFullScreenIntent.applyIfNeeded')) {
    return;
  }

  const marker = `    val defaultAction =
      NotificationAction(NotificationResponse.DEFAULT_ACTION_IDENTIFIER, null, true)
    builder.setContentIntent(
      createNotificationResponseIntent(
        context,
        notification,
        defaultAction
      )
    )`;

  const replacement = `    val defaultAction =
      NotificationAction(NotificationResponse.DEFAULT_ACTION_IDENTIFIER, null, true)
    val contentPendingIntent = createNotificationResponseIntent(
      context,
      notification,
      defaultAction,
    )
    builder.setContentIntent(contentPendingIntent)
    ${packageName}.PanicFullScreenIntent.applyIfNeeded(
      context,
      builder,
      notification,
      contentPendingIntent,
    )`;

  if (!contents.includes(marker)) {
    throw new Error(
      '[with-panic-lockscreen-fsi] Nao foi possivel patchar ExpoNotificationBuilder (marker ausente).',
    );
  }

  contents = contents.replace(marker, replacement);
  fs.writeFileSync(builderPath, contents);
}

function patchFirebaseMessagingDelegate(projectRoot, packageName) {
  const delegatePath = findExpoFirebaseMessagingDelegatePath(projectRoot);
  if (!delegatePath) {
    console.warn(
      '[with-panic-lockscreen-fsi] FirebaseMessagingDelegate nao encontrado a partir de',
      projectRoot,
    );
    return;
  }

  let contents = fs.readFileSync(delegatePath, 'utf8');
  if (contents.includes('PanicNotificationPresenter.tryPresentSynchronously')) {
    return;
  }

  if (!contents.includes('import androidx.lifecycle.Lifecycle')) {
    contents = contents.replace(
      'import android.os.Bundle',
      `import android.os.Bundle
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.ProcessLifecycleOwner`,
    );
  }

  const marker = `  override fun onMessageReceived(remoteMessage: RemoteMessage) {
    // the entry point for notifications. For its behavior, see table at https://firebase.google.com/docs/cloud-messaging/android/receive
    DebugLogging.logRemoteMessage("FirebaseMessagingDelegate.onMessageReceived: message", remoteMessage)
    val notification = createNotification(remoteMessage)
    DebugLogging.logNotification("FirebaseMessagingDelegate.onMessageReceived: notification", notification)
    NotificationsService.receive(context, notification)
    runTaskManagerTasks(context.applicationContext, RemoteMessageSerializer.toBundle(remoteMessage))
  }`;

  const replacement = `  override fun onMessageReceived(remoteMessage: RemoteMessage) {
    // the entry point for notifications. For its behavior, see table at https://firebase.google.com/docs/cloud-messaging/android/receive
    DebugLogging.logRemoteMessage("FirebaseMessagingDelegate.onMessageReceived: message", remoteMessage)
    val taskBundle = RemoteMessageSerializer.toBundle(remoteMessage)
    val isForeground =
      ProcessLifecycleOwner.get().lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)
    if (
      !isForeground &&
      ${packageName}.PanicNotificationPresenter.tryPresentSynchronously(context, remoteMessage)
    ) {
      runTaskManagerTasks(context.applicationContext, taskBundle)
      return
    }
    val notification = createNotification(remoteMessage)
    DebugLogging.logNotification("FirebaseMessagingDelegate.onMessageReceived: notification", notification)
    NotificationsService.receive(context, notification)
    runTaskManagerTasks(context.applicationContext, taskBundle)
  }`;

  if (!contents.includes(marker)) {
    throw new Error(
      '[with-panic-lockscreen-fsi] Nao foi possivel patchar FirebaseMessagingDelegate (marker ausente).',
    );
  }

  contents = contents.replace(marker, replacement);
  fs.writeFileSync(delegatePath, contents);
}

function withExpoNotificationBuilderPatch(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const packageName = modConfig.android?.package ?? 'br.gov.sp.franca.vitaguard';
      patchExpoNotificationBuilder(modConfig.modRequest.projectRoot, packageName);
      patchFirebaseMessagingDelegate(modConfig.modRequest.projectRoot, packageName);
      return modConfig;
    },
  ]);
}

function withMainApplicationOverlayPackage(config) {
  return withMainApplication(config, (modConfig) => {
    let src = modConfig.modResults.contents;
    if (src.includes('OverlayPermissionPackage')) {
      return modConfig;
    }

    const packageName = modConfig.android?.package ?? 'br.gov.sp.franca.vitaguard';
    const target = 'PackageList(this).packages.apply {';
    if (src.includes(target)) {
      src = src.replace(
        target,
        `${target}\n              add(${packageName}.OverlayPermissionPackage())`
      );
    } else {
      console.warn('[with-panic-lockscreen-fsi] Nao foi possivel encontrar getPackages() em MainApplication.kt');
    }

    modConfig.modResults.contents = src;
    return modConfig;
  });
}

module.exports = function withPanicLockscreenFsi(config) {
  config = withPanicKotlinFile(config);
  config = withMainActivityLockScreen(config);
  config = withMainApplicationOverlayPackage(config);
  config = withMainActivityManifestFlags(config);
  config = withPanicGradleDeps(config);
  config = withExpoNotificationBuilderPatch(config);
  return config;
};

function withPanicGradleDeps(config) {
  return withAppBuildGradle(config, (modConfig) => {
    let contents = modConfig.modResults.contents;
    if (contents.includes('firebase-messaging')) {
      return modConfig;
    }
    contents = contents.replace(
      /dependencies\s*\{/,
      `dependencies {
    implementation("com.google.firebase:firebase-messaging:24.1.0")`,
    );
    modConfig.modResults.contents = contents;
    return modConfig;
  });
}
