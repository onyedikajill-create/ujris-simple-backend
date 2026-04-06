const express = require('express');
const multer = require('multer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : '*'
}));
app.use(express.json());

// Configure multer for file uploads
const MAX_SIZE_MB = parseInt(process.env.MAX_FILE_SIZE_MB) || 100;
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024 }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: 'simple', timestamp: new Date().toISOString() });
});

// Upload endpoint
app.post('/api/upload', upload.array('files', 20), (req, res) => {
  const files = req.files;
  const caseId = req.body.caseId || Date.now().toString();

  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  const uploadedFiles = files.map(f => ({
    name: f.originalname,
    size: f.size,
    type: f.mimetype
  }));

  console.log(`[UPLOAD] Case ${caseId}: ${uploadedFiles.length} files, total size: ${uploadedFiles.reduce((s, f) => s + f.size, 0)} bytes`);

  res.json({
    success: true,
    caseId,
    files: uploadedFiles,
    count: uploadedFiles.length,
    message: 'Upload successful. Please complete payment at https://tally.so/r/eq2Pqe'
  });
});

// Root
app.get('/', (req, res) => {
  res.json({ message: 'UJRIS Simple Backend is running', endpoints: ['/health', '/api/upload'] });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`UJRIS Simple Backend running on port ${PORT}`);
  console.log(`Max file size: ${MAX_SIZE_MB}MB`);
});
