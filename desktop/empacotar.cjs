// Monta o programa em <destino>/Terraveu-win32-x64. Quem chama é o release.cjs, que confere o jogo antes e depois. RAIZ é a pasta com o jogo oficial.
const fs = require('node:fs'), path = require('node:path');
const casca = require('./package.json');

module.exports = async function empacotar(destino, jogo, RAIZ, trabalho) {
  const FONTE = path.join(trabalho, 'fonte');
  const { packager } = await import('@electron/packager'), { flipFuses, FuseVersion, FuseV1Options: F } = await import('@electron/fuses');
  fs.mkdirSync(path.join(FONTE, 'jogo', 'musica'), { recursive: true });
  for (const f of ['principal.cjs', 'ponte.cjs', 'mundos.cjs']) fs.copyFileSync(path.join(__dirname, f), path.join(FONTE, f));
  for (const f of ['terraveu.html', 'CHANGELOG.md', 'musica/tema.mp3']) fs.copyFileSync(path.join(RAIZ, f), path.join(FONTE, 'jogo', f));
  fs.writeFileSync(path.join(FONTE, 'package.json'), JSON.stringify({ name: 'terraveu', productName: 'Terraveu', version: `${jogo}+desktop.${casca.version}`, main: 'principal.cjs' }));
  // Um .ico pode carregar um PNG inteiro: basta o cabeçalho.
  const png = fs.readFileSync(path.join(RAIZ, 'img', 'favicon.png')), cab = Buffer.alloc(22), ico = path.join(trabalho, 'terraveu.ico');
  cab.writeUInt16LE(1, 2); cab.writeUInt16LE(1, 4); cab[6] = png.readUInt32BE(16) & 255; cab[7] = png.readUInt32BE(20) & 255; cab.writeUInt16LE(1, 10); cab.writeUInt16LE(32, 12); cab.writeUInt32LE(png.length, 14); cab.writeUInt32LE(22, 18);
  fs.writeFileSync(ico, Buffer.concat([cab, png]));

  const [pasta] = await packager({ dir: FONTE, out: destino, name: 'Terraveu', platform: 'win32', arch: 'x64', electronVersion: casca.devDependencies.electron, asar: true, prune: false, overwrite: false, quiet: true, icon: ico, appVersion: jogo, buildVersion: jogo, win32metadata: { CompanyName: 'Terravéu', FileDescription: 'Terravéu', ProductName: 'Terravéu' } });
  const exe = path.join(pasta, 'Terraveu.exe');
  for (const n of fs.readdirSync(path.join(pasta, 'locales'))) if (!['pt-BR.pak', 'en-US.pak'].includes(n)) fs.rmSync(path.join(pasta, 'locales', n));
  await flipFuses(exe, { version: FuseVersion.V1, [F.RunAsNode]: false, [F.EnableNodeOptionsEnvironmentVariable]: false, [F.EnableNodeCliInspectArguments]: false, [F.OnlyLoadAppFromAsar]: true, [F.EnableEmbeddedAsarIntegrityValidation]: true });
  fs.copyFileSync(path.join(RAIZ, 'vendor', 'LICENSE-three.txt'), path.join(pasta, 'LICENSE-three.txt'));
  return pasta;
};
