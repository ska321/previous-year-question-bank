const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'papers.db');


const db = new sqlite3.Database(dbPath);


// initialize
const initSql = `
CREATE TABLE IF NOT EXISTS papers (
id INTEGER PRIMARY KEY AUTOINCREMENT,
title TEXT NOT NULL,
branch TEXT NOT NULL,
year INTEGER,
filename TEXT NOT NULL,
originalname TEXT NOT NULL,
mimetype TEXT,
size INTEGER,
created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;


db.serialize(() => {
db.run(initSql);
});


module.exports = db;