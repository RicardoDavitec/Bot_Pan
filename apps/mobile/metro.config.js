const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');
const config = getDefaultConfig(projectRoot);

// In monorepos keep resolution working from both node_modules locations.
config.resolver = config.resolver || {};
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// resolveRequest runs BEFORE nodeModulesPaths walking, making it a true
// override.  Force `react` and `react-dom` to resolve from the app-local
// copy (19.1.0) so they match the renderer bundled in react-native@0.81.5.
// NOTE: extraNodeModules is a *fallback* (not an override) – it only kicks
// in when the normal lookup finds nothing, which never happens for react
// since the workspace root already has a copy.
const localNodeModules = path.resolve(projectRoot, 'node_modules');
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === 'react' ||
    moduleName === 'react-dom' ||
    moduleName.startsWith('react/') ||
    moduleName.startsWith('react-dom/')
  ) {
    try {
      return {
        filePath: require.resolve(moduleName, { paths: [localNodeModules] }),
        type: 'sourceFile',
      };
    } catch (_) {
      // fall through to default resolution
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

// Defere a inicializacao de modulos para quando forem realmente usados,
// reduzindo custo de bootstrap conforme o app cresce.
config.transformer = config.transformer || {};
config.transformer.getTransformOptions = async () => ({
  transform: {
    experimentalImportSupport: false,
    inlineRequires: true,
  },
});

module.exports = config;
