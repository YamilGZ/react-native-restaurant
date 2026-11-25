/**
 * Lee el archivo .env en la raíz del proyecto y genera env.js
 * con los valores como un objeto JS exportable. Se ejecuta antes
 * de iniciar Metro para garantizar que las variables de entorno
 * estén disponibles en tiempo de compilación sin depender de
 * plugins de Babel.
 */
const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '..', '.env');
const outputPath = path.resolve(__dirname, '..', 'env.js');

if (!fs.existsSync(envPath)) {
  console.error('No se encontró el archivo .env');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};

envContent.split('\n').forEach((line) => {
  const trimmed = line.trim();

  if (!trimmed || trimmed.startsWith('#')) {
    return;
  }

  const separatorIndex = trimmed.indexOf('=');

  if (separatorIndex === -1) {
    return;
  }

  const key = trimmed.substring(0, separatorIndex).trim();
  let value = trimmed.substring(separatorIndex + 1).trim();

  // Remueve comillas si las tiene
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }

  env[key] = value;
});

const output = `// Este archivo se genera automáticamente a partir de .env\n// No lo edites manualmente. Ejecutá: node scripts/build-env.js\n\nexport default ${JSON.stringify(env, null, 2)};\n`;

fs.writeFileSync(outputPath, output, 'utf-8');
console.log('env.js generado correctamente desde .env');
