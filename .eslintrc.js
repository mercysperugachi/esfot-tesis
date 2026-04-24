// .eslintrc.js
module.exports = {
  extends: [
    'expo', // Mantiene la configuración base que recomienda Expo
    'plugin:@conarti/feature-sliced/recommended' // Aplica las reglas estrictas de la arquitectura FSD
  ],
  plugins: ['@conarti/feature-sliced'],
  rules: {
    // 1. Bloquea importaciones de capas superiores o del mismo nivel 
    '@conarti/feature-sliced/layers-slices': ['error', {
      allowTypeImports: true // (Opcional) Permite importar solo interfaces/tipos si es estrictamente necesario
    }],
    
    // 2. Obliga a usar alias absolutos (ej: @entities/...) para importar de otros slices, 
    // y rutas relativas (ej: ../ui/...) dentro del mismo slice.
    '@conarti/feature-sliced/absolute-relative': 'error',
    
    // 3. Encapsulamiento: Obliga a importar solo desde el index.ts (Public API) de cada módulo
    '@conarti/feature-sliced/public-api': 'error',
  }
};