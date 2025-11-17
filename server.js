const express = require('express');
const path = require('path');
const multer = require('multer');
const db = require('./db');
const papersRouter = require('./routes/papers');
const fs = require('fs');
const cors = require('cors');


const app = express();
app.use(cors());
app.use(express.json());


// ensure uploads dir exists
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);


// multer setup
const storage = multer.diskStorage({
destination: (req, file, cb) => cb(null, UPLOAD_DIR),
filename: (req, file, cb) => {
// unique filename
const uniq = Date.now() + '-' + Math.round(Math.random() * 1e9);
const ext = path.extname(file.originalname);
cb(null, uniq + ext);
}
});
const upload = multer({ storage });


// admin upload endpoint
app.post('/api/papers', upload.single('file'), (req, res) => {
const { title, branch, year } = req.body;
if (!req.file) return res.status(400).json({ error: 'file is required' });
if (!title || !branch) return res.status(400).json({ error: 'title and branch required' });


const stmt = db.prepare('INSERT INTO papers (title, branch, year, filename, originalname, mimetype, size) VALUES (?, ?, ?, ?, ?, ?, ?)');
stmt.run(title, branch, year ? Number(year) : null, req.file.filename, req.file.originalname, req.file.mimetype, req.file.size, function(err) {
if (err) return res.status(500).json({ error: err.message });
res.json({ id: this.lastID });
});
});


// mount routes
app.use('/api/papers', papersRouter);


// static frontend
app.use('/', express.static(path.join(__dirname, 'public')));


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));