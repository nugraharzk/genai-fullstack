# 🤖 Gemini Chatbot - Full Stack Application

A production-ready chatbot built with **Express.js** + **React** + **Google Gemini AI**. Supports text chat, image analysis, documents, and audio transcription. Runs locally or in Docker.

## ✨ Features

✅ **Text Chat** - Real-time conversation with Gemini AI  
✅ **Image Analysis** - Analyze images (JPG, PNG, GIF, WebP)  
✅ **Document Processing** - Process PDFs, DOCX, TXT files  
✅ **Audio Transcription** - Transcribe MP3, WAV, OGG, FLAC  
✅ **Rich Markdown** - Formatted responses with bold, code blocks, tables, lists  
✅ **Model Selection** - Switch between free Gemini models  
✅ **Docker Ready** - One-command deployment  

---

## 🚀 Quick Start (Choose One)

### Option 1: Local Development (Recommended)

#### Prerequisites
- **Node.js 18+**
- **Google Gemini API Key** — Get it free: https://aistudio.google.com/app/apikey

#### Setup

```bash
# 1. Navigate to project
cd genai-fullstack

# 2. Create .env file
echo GEMINI_API_KEY=your_key_here > .env
echo PORT=3002 >> .env

# 3. Install & run
npm install
npm run dev
```

**Open:** http://localhost:5173

---

### Option 2: Docker Compose (One Command)

#### Prerequisites
- **Docker + Docker Compose**
- **Google Gemini API Key**

#### Setup

```bash
# 1. Create .env file
echo GEMINI_API_KEY=your_key_here > .env

# 2. Start container
docker-compose up --build

# 3. Open browser
# http://localhost:3002
```

**Stop:** `docker-compose down`

---

### Option 3: Docker CLI

```bash
# Build image
docker build -t gemini-chatbot .

# Run container
docker run -d \
  -p 3002:3002 \
  -e GEMINI_API_KEY=your_key_here \
  -e NODE_ENV=production \
  -v $(pwd)/uploads:/app/uploads \
  --name gemini-chatbot \
  gemini-chatbot

# View logs
docker logs -f gemini-chatbot

# Stop
docker stop gemini-chatbot
```

---

## 📋 Environment Variables

Create `.env` file in root folder:

```env
# REQUIRED - Get from https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_actual_api_key_here

# OPTIONAL
PORT=3002                    # Backend port (default: 3001)
NODE_ENV=production          # Set automatically in Docker
```

---

## 📡 API Reference

### Single Unified Endpoint

**POST** `/api/chat`
- **Form Data:**
  - `message` (string) — Your message or prompt
  - `file` (file, optional) — Image, document, or audio file
  - `model` (string, optional) — Model name (auto-detected from server)
- **Response:** `{ "response": "..." }`

**GET** `/api/models`
- List available models on this server
- **Response:** `{ "models": ["gemini-2.0-flash", ...] }`

**GET** `/api/health`
- Server health check
- **Response:** `{ "status": "ok", "models": [...], "hasKey": true }`

### Example Requests

**Text-only chat:**
```bash
curl -X POST http://localhost:3002/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello Gemini!"}'
```

**With file upload:**
```bash
curl -X POST http://localhost:3002/api/chat \
  -F "message=Describe this image" \
  -F "file=@image.jpg"
```

---

## 🎨 Supported File Types

| Type | Extensions | Max Size |
|------|-----------|----------|
| Images | `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp` | 20 MB |
| Documents | `.pdf`, `.txt`, `.doc`, `.docx` | 20 MB |
| Audio | `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a` | 20 MB |

---

## 📦 Project Structure

```
genai-fullstack/
├── server/
│   └── index.js              # Express backend + Gemini API
├── src/
│   ├── main.jsx             # React entry point
│   ├── App.jsx              # Chat UI + model selector
│   └── index.css            # Dark theme styling (Markdown support)
├── dist/                     # Built frontend (production)
├── uploads/                  # Temp file storage
├── Dockerfile               # Docker image definition
├── docker-compose.yml       # Docker Compose config
├── vite.config.js          # Vite development config
├── package.json            # Dependencies
├── .env.example            # Environment template
├── .dockerignore            # Docker ignore rules
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

---

## 🛠 NPM Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start frontend (5173) + backend (3002) in development |
| `npm run server` | Start backend only |
| `npm run client` | Start frontend only (Vite dev server) |
| `npm run build` | Build frontend for production |
| `npm start` | Start backend (serves built frontend in production) |

---

## 🔍 Troubleshooting

### Backend not found (404)
```
❌ Frontend can't reach backend
✅ Verify backend is running: http://localhost:3002/api/health
✅ Check vite.config.js has correct target: localhost:3002
✅ Check .env PORT matches vite.config.js target
```

### "GEMINI_API_KEY not set"
```
❌ Missing API key
✅ Create .env file with your API key from https://aistudio.google.com/app/apikey
✅ Ensure no extra spaces in .env
✅ Restart backend after editing .env
```

### "Model not found" error
```
❌ API key doesn't have access to that model
✅ Server auto-detects available models on startup
✅ Check server logs for available models: "✅ Available models: ..."
✅ Your API key may have limited access, verify at aistudio.google.com
```

### File upload fails
```
❌ File too large (>20MB) or unsupported format
✅ Check supported formats above
✅ Reduce file size
✅ Check browser console and server logs for details
```

### Docker port already in use
```
❌ Port 3002 is in use
✅ Use different port: docker run -p 3003:3002 ...
✅ Or stop other container: docker stop <container_name>
```

### Docker volume not persisting uploads
```
❌ Files deleted when container stops
✅ Use docker-compose (handles volumes automatically)
✅ Or mount volume explicitly: -v ./uploads:/app/uploads
```

---

## 🔐 Security Notes

1. **API Key Management**
   - Never commit `.env` to git (already in `.gitignore`)
   - Keep your API key private
   - Rotate keys if exposed
   - Use environment variables in production

2. **File Uploads**
   - Files are deleted after processing
   - No persistent storage of user data
   - 20 MB upload limit per file
   - Temporary files in `/uploads` directory

3. **Rate Limiting**
   - Google Gemini API has free tier quotas
   - Monitor usage at https://aistudio.google.com
   - Check API console for rate limit errors

---

## 💻 Tech Stack

| Layer | Technology |
|-------|-----------|
| **AI** | Google Generative AI (Gemini) |
| **Backend** | Node.js + Express.js |
| **Frontend** | React 19 + Vite |
| **Markdown** | react-markdown + remark-gfm |
| **File Upload** | Multer |
| **Styling** | CSS (Dark mode) |
| **API Proxy** | Vite dev proxy |
| **Containerization** | Docker + Docker Compose |

---

## 🐳 Docker Details

### Dockerfile Explanation
- **Base Image:** `node:20-alpine` (minimal, ~170MB)
- **Build Stage:** Installs deps, builds React frontend
- **Runtime:** Serves frontend + backend from same container
- **Exposed Port:** 3002

### docker-compose.yml Explanation
- **Service:** `gemini-chatbot`
- **Build:** From Dockerfile in root
- **Port Mapping:** `3002:3002`
- **Environment:** Reads from `.env` file
- **Volumes:** Mounts `./uploads` for file persistence
- **Restart Policy:** Auto-restart on failure

### Build Docker Image Manually
```bash
docker build -t gemini-chatbot:latest .
docker tag gemini-chatbot:latest gemini-chatbot:1.0.0
```

### Push to Docker Hub
```bash
docker tag gemini-chatbot:latest your-registry/gemini-chatbot:latest
docker push your-registry/gemini-chatbot:latest
```

---

## 🚀 Production Deployment

### Using Docker Compose (Recommended)
```bash
# Create .env with API key
echo GEMINI_API_KEY=$YOUR_KEY > .env

# Start service
docker-compose up -d

# View logs
docker-compose logs -f

# Restart
docker-compose restart

# Stop
docker-compose down
```

### Using Docker Directly
```bash
docker run -d \
  --name gemini-chatbot \
  -p 3002:3002 \
  -e GEMINI_API_KEY=$YOUR_KEY \
  -e NODE_ENV=production \
  -v ./uploads:/app/uploads \
  --restart unless-stopped \
  gemini-chatbot:latest
```

### Using Kubernetes
```bash
# Build and push image
docker build -t your-registry/gemini-chatbot:latest .
docker push your-registry/gemini-chatbot:latest

# Apply deployment
kubectl apply -f - <<EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: gemini-chatbot
spec:
  replicas: 1
  selector:
    matchLabels:
      app: gemini-chatbot
  template:
    metadata:
      labels:
        app: gemini-chatbot
    spec:
      containers:
      - name: gemini-chatbot
        image: your-registry/gemini-chatbot:latest
        ports:
        - containerPort: 3002
        env:
        - name: GEMINI_API_KEY
          valueFrom:
            secretKeyRef:
              name: gemini-secrets
              key: api-key
        - name: NODE_ENV
          value: "production"
        resources:
          limits:
            memory: "512Mi"
            cpu: "500m"
EOF
```

---

## 📊 Performance Tips

1. **Use gemini-2.0-flash** for fastest responses
2. **Compress images** before uploading
3. **Keep chat history minimal** (reload page to clear)
4. **Close unused browser tabs** to save memory
5. **Monitor server logs** for slow requests

---

## 🤝 Contributing

Feel free to fork, modify, and share improvements!

---

## 📝 License

MIT

---

## 🔗 Links

- **Gemini API Docs:** https://ai.google.dev
- **Get Free API Key:** https://aistudio.google.com/app/apikey
- **React Docs:** https://react.dev
- **Express Docs:** https://expressjs.com
- **Vite Docs:** https://vitejs.dev
- **Docker Docs:** https://docs.docker.com

---

## ❓ FAQ

**Q: Can I use this with GPT?**
A: No, this app uses Gemini API. Modify `server/index.js` to use OpenAI instead.

**Q: Is this free?**
A: Google Gemini API has a free tier. Check https://aistudio.google.com/app/apikey for limits.

**Q: Can I deploy this to production?**
A: Yes! Use Docker Compose or Docker directly. See deployment section above.

**Q: How do I backup uploaded files?**
A: Files are temporary and deleted after processing. Implement database storage if needed.

**Q: Can I run multiple instances?**
A: Yes, use Docker Swarm or Kubernetes for orchestration.

**Q: Does this work offline?**
A: No, requires internet connection to Gemini API.

---

**Last Updated:** 2024  
**Status:** ✅ Production Ready  
**Docker Support:** ✅ Yes  
**Markdown Support:** ✅ Yes  
**Auto Model Detection:** ✅ Yes
