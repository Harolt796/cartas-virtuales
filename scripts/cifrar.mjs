// Cifra el texto y la canción de una historia privada (AES-GCM 256).
// Uso: node scripts/cifrar.mjs <datos.json> <cancion.mp3> <carpeta-salida> <archivo-clave>
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { webcrypto as crypto } from 'crypto';
const [json, mp3, salida, archClave] = process.argv.slice(2);
let raw;
if (existsSync(archClave)) raw = Buffer.from(readFileSync(archClave, 'utf8').trim(), 'base64url');
else { raw = Buffer.from(crypto.getRandomValues(new Uint8Array(32))); writeFileSync(archClave, raw.toString('base64url')); }
const clave = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
async function cifrar(bytes, destino) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, clave, bytes));
  writeFileSync(destino, Buffer.concat([Buffer.from(iv), Buffer.from(c)]));
}
await cifrar(readFileSync(json), `${salida}/d.bin`);
if (mp3) await cifrar(readFileSync(mp3), `${salida}/m.bin`);
console.log('clave:', raw.toString('base64url'));
