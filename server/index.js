import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error('❌ GEMINI_API_KEY not set in .env');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
}

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  dest: uploadsDir,
  limits: { fileSize: 20 * 1024 * 1024 },
});

const MIME_MAP = {
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
  '.m4a': 'audio/mp4',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

let availableModels = [];

// Initialize available models
async function initModels() {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(API_KEY)}`
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || `HTTP ${response.status}`);

    availableModels = (data.models || [])
      .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
      .map((m) => m.name.replace(/^models\//, ''))
      .filter((name) => name.startsWith('gemini-'))
      .sort();

    if (availableModels.length === 0) throw new Error('No Gemini models support generateContent');
    console.log(`✅ Available models: ${availableModels.join(', ')}`);
  } catch (error) {
    console.error('⚠️ Could not fetch available models:', error.message);
    availableModels = ['gemini-2.0-flash'];
  }
}

initModels();

app.post('/api/chat', upload.single('file'), async (req, res) => {
  let filePath = null;
  try {
    const message = req.body.message?.trim();
    let modelName = req.body.model || availableModels[0];

    // Validate model exists
    if (!availableModels.includes(modelName)) {
      modelName = availableModels[0];
      console.log(`⚠️ Model ${req.body.model} not available, using ${modelName}`);
    }

    if (!message && !req.file) {
      return res.status(400).json({ error: 'Message or file required' });
    }

    const model = genAI.getGenerativeModel({ model: modelName });

    let result;
    if (req.file) {
      filePath = req.file.path;
      const ext = path.extname(req.file.originalname).toLowerCase();
      const mimeType = MIME_MAP[ext] || 'application/octet-stream';
      const base64 = fs.readFileSync(filePath).toString('base64');

      result = await model.generateContent([
        { text: message || 'Analyze this.' },
        { inlineData: { mimeType, data: base64 } },
      ]);
    } else {
      result = await model.generateContent(message);
    }

    const text = result.response.text();
    if (!text) throw new Error('Empty response from Gemini');

    res.json({ response: text });
  } catch (error) {
    console.error('❌ API error:', error.message);
    const status = error.message?.includes('API_KEY') ? 401
      : error.message?.includes('not found') || error.message?.includes('not supported') ? 400
      : error.status || 500;
    res.status(status).json({ error: error.message || 'Internal error' });
  } finally {
    if (filePath) fs.unlink(filePath, () => {});
  }
});

app.get('/api/models', (req, res) => {
  res.json({ models: availableModels });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    hasKey: !!API_KEY, 
    models: availableModels,
    timestamp: Date.now() 
  });
});

if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api/chat`);
  console.log(`🏥 Health: http://localhost:${PORT}/api/health\n`);
});
