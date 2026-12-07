// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Plantilla de Expo solo para web (no se usa en iOS/Android)
    ignores: ['dist/*', 'src/hooks/use-color-scheme.web.ts'],
  },
  {
    // TODO: migrar la carga de datos de estos hooks a TanStack Query y quitar esta excepción.
    // El patrón "cargar datos al montar" es correcto en tiempo de ejecución; la regla
    // de React Compiler lo marca porque prefiere una librería de datos.
    files: ['src/hooks/**/*.ts'],
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
]);
