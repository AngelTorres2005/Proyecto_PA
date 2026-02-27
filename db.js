const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { app } = require('electron');


const isPackaged = app ? app.isPackaged : false;

const dbPath = isPackaged
    ? path.join(process.resourcesPath, 'papeleria.db') 
    : path.join(__dirname, 'papeleria.db');           

console.log("Conectando base de datos en:", dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error("Error al abrir la DB:", err.message);
    else console.log("Base de datos lista.");
});

const ejecutarConsulta = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        const method = sql.trim().toUpperCase().startsWith('SELECT') ? 'all' : 'run';
        db[method](sql, params, function(err, rows) {
            if (err) reject(err);
            else resolve(method === 'all' ? rows : this);
        });
    });
};

module.exports = { ejecutarConsulta };