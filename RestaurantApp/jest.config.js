module.exports = {
  preset: '@react-native/jest-preset',
  // React Navigation, Paper y las librerías nativas se publican como ESM
  // (o con imports ESM internos), así que Jest debe transformarlas.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-paper|react-native-safe-area-context|react-native-screens|firebase|@firebase)/)',
  ],
  // Firebase incluye algunos archivos .mjs que babel-jest no transforma
  // por defecto; se agrega la extensión sin perder el transform del preset.
  transform: {
    '^.+\\.mjs$': 'babel-jest',
  },
  // Firestore abre conexiones de red que no existen en el entorno de Jest.
  // El mock devuelve colecciones vacías y evita el crash de XMLHttpRequest.
  moduleNameMapper: {
    '^firebase/firestore$': '<rootDir>/__mocks__/firebaseFirestoreMock.js',
  },
};
