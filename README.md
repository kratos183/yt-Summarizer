# 🎬 AI YouTube Video Summarizer

A full-stack AI-powered YouTube video summarizer built with **MERN + Next.js** and **Google Gemini 1.5 Flash** (100% Free).

## 🚀 Features
- Paste any YouTube URL → get a structured AI summary instantly
- Key points, full summary, and key takeaway
- Results cached in MongoDB (no redundant API calls)
- History page to view all past summaries
- 100% free — Gemini 1.5 Flash + MongoDB Atlas free tier

---

## 📁 Project Structure
```
Ai youtube video summarizer/
├── server/          → Express + Node.js backend
└── client/          → Next.js 14 frontend
```

---

## ⚙️ Setup Instructions

### Step 1: Get Free API Keys

1. **Gemini API Key** (FREE):
   - Go to: https://aistudio.google.com
   - Click "Get API Key" → Create API key
   - Copy the key

2. **MongoDB Atlas** (FREE):
   - Go to: https://www.mongodb.com/atlas
   - Create a free cluster
   - Get your connection string

---

### Step 2: Setup Backend

```bash
cd server
npm install

# Create .env file
copy .env.example .env
# Open .env and fill in your keys:
# MONGODB_URI=your_mongodb_connection_string
# GEMINI_API_KEY=your_gemini_api_key

# Run backend
npm run dev
```

Backend runs on: http://localhost:5000

---

### Step 3: Setup Frontend

```bash
cd client
npm install

# Run frontend
npm run dev
```

Frontend runs on: http://localhost:3000

---

## 🌐 Free Deployment

| Service | What | Link |
|---------|------|------|
| Vercel | Next.js Frontend | vercel.com |
| Render | Express Backend | render.com |
| MongoDB Atlas | Database | mongodb.com/atlas |

All have generous free tiers — deploy at zero cost!

---

## 🤖 About the AI

This app uses **Google Gemini 1.5 Flash** via the official `@google/generative-ai` npm package.
- No model training needed
- No GPU needed
- Free: 15 requests/minute, 1 million tokens/day
- Context window: 1 million tokens (perfect for long video transcripts)

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| AI | Google Gemini 1.5 Flash |
| YouTube | youtube-transcript npm package |
