import { app, BrowserWindow, dialog, Menu } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import { createDummyIfNotExist } from './db/dummy';
import { runMigrations } from './db';
import { registerAllIpc } from './ipc';
import { registerLocalProtocol, registerLocalScheme } from './protocol';

// Привилегированную схему нужно объявить до app.whenReady().
registerLocalScheme();

if (started) {
  app.quit();
}

/** Создаёт главное окно и загружает dev-сервер или собранный index.html. */
const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 640,
    minHeight: 400,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    // В разработке открываем Vite dev-сервер и отдельное окно DevTools.
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    // В упакованном приложении renderer лежит рядом с main в asar.
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
};

app
  .whenReady()
  .then(() => {
    // Порядок важен: сначала протокол и база, затем IPC и окно.
    registerLocalProtocol();
    runMigrations();
    createDummyIfNotExist();
    registerAllIpc();
    createWindow();
    Menu.setApplicationMenu(null);

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  })
  .catch((error) => {
    console.error('Не удалось запустить приложение:', error);
    dialog.showErrorBox('Не удалось запустить приложение', String(error));
    app.quit();
  });

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
