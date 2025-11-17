const express = require('express');
const router = express.Router();
const db = require('../db');
const path = require('path');
const fs = require('fs');
const mime = require('mime-types');


// list branches
router.get('/branches', (req, res) => {
db.all('SELECT DISTINCT branch FROM papers ORDER BY branch', [], (err, rows) => {
if (err) return res.status(500).json({ error: err.message });
res.json(rows.map(r => r.branch));
});
});


// list papers with filters
router.get('/', (req, res) => {
const { branch, year, q, limit } = req.query;
let params = [];
let where = [];
if (branch) { where.push('branch = ?'); params.push(branch); }
if (year) { where.push('year = ?'); params.push(year); }
if (q) { where.push('(title LIKE ? OR originalname LIKE ?)'); params.push(`%${q}%`); params.push(`%${q}%`); }
let sql = 'SELECT id, title, branch, year, originalname, created_at FROM papers';
if (where.length) sql += ' WHERE ' + where.join(' AND ');
sql += ' ORDER BY year DESC, created_at DESC';
if (limit) sql += ' LIMIT ' + Number(limit);


db.all(sql, params, (err, rows) => {
if (err) return res.status(500).json({ error: err.message });
res.json(rows);
});
});


// get single
router.get('/:id', (req, res) => {
db.get('SELECT * FROM papers WHERE id = ?', [req.params.id], (err, row) => {
if (err) return res.status(500).json({ error: err.message });
if (!row) return res.status(404).json({ error: 'Not found' });
res.json(row);
});
});


// download
router.get('/:id/download', (req, res) => {
db.get('SELECT filename, originalname, mimetype FROM papers WHERE id = ?', [req.params.id], (err, row) => {
if (err) return res.status(500).json({ error: err.message });
if (!row) return res.status(404).json({ error: 'File not found' });
const filePath = path.join(__dirname, '..', 'uploads', row.filename);
if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing on server' });
res.setHeader('Content-Type', row.mimetype || mime.lookup(row.originalname) || 'application/octet-stream');
res.setHeader('Content-Disposition', `attachment; filename="${row.originalname.replace(/\"/g, '')}"`);
res.sendFile(filePath);
});
});


module.exports = router;