// Programa de computador do "Meus gastos" (Electron): abre o MESMO app da pasta app/ direto do disco,
// sem internet e sem conta. No lugar da ponte do Claude: janela própria, ícone na bandeja,
// atalho global (Ctrl/Cmd+Shift+G) e aviso do sistema. Os dados ficam na pasta do usuário do Electron.
const { app, BrowserWindow, Tray, Menu, globalShortcut, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

const SMOKE = process.argv.includes('--smoke');   // teste: abre, confere a tela e fecha
const APP = path.join(__dirname, '..', 'app', 'index.html');
const ICONE = path.join(__dirname, '..', 'app', 'icones', 'icone-192.png');
let janela, bandeja;

function criar() {
  janela = new BrowserWindow({
    width: 480, height: 760, title: 'Meus gastos', icon: ICONE, backgroundColor: '#0c0c10', show: !SMOKE,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  janela.removeMenu();
  janela.loadFile(APP);
  janela.on('close', e => { if (!app.sair && !SMOKE) { e.preventDefault(); janela.hide(); } }); // fecha = vai para a bandeja

  if (SMOKE) {
    janela.webContents.on('did-finish-load', async () => {
      const ok = await janela.webContents.executeJavaScript('window.__appsFreePronto === true && document.title');
      const saida = process.env.SMOKE_OUT || path.join(app.getPath('temp'), 'apps-free-smoke.txt');
      fs.writeFileSync(saida, ok ? 'ok ' + ok : 'falhou');
      app.sair = true; app.quit();
    });
    return;
  }
  try {
    bandeja = new Tray(nativeImage.createFromPath(ICONE).resize({ width: 18, height: 18 }));
    bandeja.setToolTip('Meus gastos');
    bandeja.setContextMenu(Menu.buildFromTemplate([
      { label: 'Abrir', click: () => janela.show() },
      { label: 'Sair', click: () => { app.sair = true; app.quit(); } },
    ]));
    bandeja.on('click', () => janela.show());
  } catch (e) { /* sem bandeja no sistema: segue só com a janela */ }
  globalShortcut.register('CommandOrControl+Shift+G', () => { janela.isVisible() ? janela.hide() : janela.show(); });
}

if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (janela) janela.show(); });
app.whenReady().then(criar);
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { if (SMOKE || process.platform !== 'darwin') app.quit(); });
