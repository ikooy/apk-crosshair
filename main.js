const { app, BrowserWindow, ipcMain } = require("electron");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 400,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile("index.html");
  mainWindow.center();

  // FIX: Biar mouse bisa tembus ke game saat startup
  mainWindow.setIgnoreMouseEvents(true, { forward: true });
}

// FIX: Tambahkan IPC handler untuk click-through
ipcMain.on("set-click-through", (event, enable) => {
  if (mainWindow) {
    mainWindow.setIgnoreMouseEvents(enable, { forward: true });
  }
});

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
