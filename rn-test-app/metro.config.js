const {
  getDefaultConfig,
  mergeConfig,
} = require("@react-native/metro-config");
const path = require("path");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "..");

// Configuração padrão de monorepo para Metro (RN CLI bare):
// - watchFolders: Metro também observa o código-fonte da lib fora do app;
// - nodeModulesPaths: resolve nos node_modules da raiz do monorepo.
const config = getDefaultConfig(projectRoot);

module.exports = mergeConfig(config, {
  watchFolders: [monorepoRoot],
  resolver: {
    nodeModulesPaths: [
      path.resolve(monorepoRoot, "node_modules"),
      path.resolve(projectRoot, "node_modules"),
    ],
  },
});