/* גרסת המחשב: חלון במסך מלא שמריץ את אותם קבצים של גרסת הדפדפן, בלי אינטרנט */
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
const { update } = require('./update.js');
const SHELL = 1; // מעלים כשגרסה חדשה של המשחק צריכה גם קובץ הרצה חדש
const BUILT = path.join(__dirname, '..'), url = dir => pathToFileURL(dir + path.sep).href;
let win, home = url(BUILT);
/* שם קבוע לתיקיית השמירות. לא לשנות, אחרת השמירות יאבדו */
app.setPath('userData', path.join(app.getPath('appData'), 'raanana-math-rpg'));
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

async function open() {
  win = new BrowserWindow({ width: 1280, height: 800, minWidth: 360, minHeight: 480, fullscreen: !process.argv.includes('--window'), backgroundColor: '#141d30', autoHideMenuBar: true, icon: path.join(__dirname, '../icons/robot-512.png'), webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false } });
  const web = win.webContents;
  // רק קבצים של המשחק נפתחים בחלון. קישורים אחרים נפתחים בדפדפן
  const outside = url => { if (/^https:/.test(url)) shell.openExternal(url); };
  web.setWindowOpenHandler(({ url }) => { outside(url); return { action: 'deny' }; });
  web.on('will-navigate', (e, url) => { if (!url.startsWith(home)) { e.preventDefault(); outside(url); } });
  web.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  const say = js => web.executeJavaScript(js).catch(() => {});
  await win.loadFile(path.join(__dirname, 'loading.html'));
  const show = (k, v) => say(`t.textContent=${JSON.stringify(`מורידים את גרסה ${v}`)};b.hidden=false;p.style.width='${Math.round(k * 100)}%'`);
  const { dir, tooOld } = await update(BUILT, path.join(app.getPath('userData'), 'versions'), SHELL, show);
  if (win.isDestroyed()) return;
  if (tooOld) { await say(`t.textContent='יש גרסה חדשה. כדי לקבל אותה צריך להוריד את המשחק מחדש.'`); await new Promise(r => setTimeout(r, 3500)); if (win.isDestroyed()) return; }
  home = url(dir); win.loadFile(path.join(dir, 'index.html'));
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  Menu.setApplicationMenu(null);
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(open);
}
