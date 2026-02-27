const { app, BrowserWindow } = require('electron');
const path = require('path');
// Importamos tu servidor (ajusta el nombre si no es app.js)
const server = require('./server.js');

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            zoomFactor: 1.0, // Zoom inicial al 100%
            enableRemoteModule: false,
            webSecurity: false
        }
    });

    win.webContents.on('did-finish-load', () => {
        win.webContents.setVisualZoomLevelLimits(1, 3); 
    });
    win.loadURL('http://localhost:3000');
}
app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

