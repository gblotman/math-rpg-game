/* גרסת המחשב: חלון במסך מלא שמריץ את אותם קבצים של גרסת הדפדפן, בלי אינטרנט */
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
const HOME = pathToFileURL(path.join(__dirname, '..') + path.sep).href;
let win;
/* שם קבוע לתיקיית השמירות. לא לשנות, אחרת השמירות יאבדו */
app.setPath('userData', path.join(app.getPath('appData'), 'raanana-math-rpg'));
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function open() {
  win = new BrowserWindow({ width: 1280, height: 800, minWidth: 360, minHeight: 480, fullscreen: !process.argv.includes('--window'), backgroundColor: '#141d30', autoHideMenuBar: true, icon: path.join(__dirname, '../icons/robot-512.png'), webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false } });
  const web = win.webContents;
  // רק קבצים של המשחק נפתחים בחלון. קישורים אחרים נפתחים בדפדפן
  const outside = url => { if (/^https:/.test(url)) shell.openExternal(url); };
  web.setWindowOpenHandler(({ url }) => { outside(url); return { action: 'deny' }; });
  web.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) { e.preventDefault(); outside(url); } });
  web.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadFile(path.join(__dirname, '../index.html'));
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  Menu.setApplicationMenu(null);
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(open);
}
