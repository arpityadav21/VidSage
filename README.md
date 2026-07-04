# VidSage ✦

> Your personal AI study companion that remembers everything you've learned from YouTube — and makes sure you actually retain it.

🔗 **Live Demo:** [vid-sage-beta.vercel.app](https://vid-sage-beta.vercel.app)

---

## What is VidSage?

VidSage turns any YouTube lecture into a full study session. Paste a URL, and within seconds you get an AI-generated summary, structured notes, chapter breakdown, flashcards, and a quiz — all saved to your personal library.

---

## Features

- 📝 **Summarize** — 100-word AI summary of any YouTube lecture
- 📚 **Chapters** — Auto-generated chapter breakdown to navigate content
- 🗒️ **Notes** — Full bullet-point study notes from the video
- 🃏 **Flashcards** — Auto-generated flashcards to reinforce learning
- 🧠 **Quiz** — Test yourself with MCQs based on the video
- 🗂️ **Library** — All studied videos saved and organized in your dashboard

### 🤖 Ask AI — The Real Differentiator

Already watched the video but still confused about a concept? VidSage lets you **chat directly with an AI that has read the entire video for you**. Ask follow-up questions, request simpler explanations, or go deeper on any topic — all without rewatching the video.

> "Explain Von Neumann architecture like I'm 5"
> "What's the difference between ALU and Control Unit?"
> "Give me an example of what was explained in chapter 3"

The AI answers based purely on the video's content — no hallucinations, no generic answers.

---

## Tech Stack

**Frontend**
- React + Vite
- Tailwind CSS
- React Router DOM
- Axios

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Groq API (LLM)
- Supadata API (YouTube Transcript)

**Deployment**
- Frontend → Vercel
- Backend → Render

---

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB URI
- Groq API Key
- Supadata API Key

### Installation

```bash
# Clone the repo
git clone https://github.com/arpityadav21/VidSage.git
cd VidSage
```

**Setup Backend**
```bash
cd server
npm install
```

Create a `.env` file in `/server`:
```env
PORT=8000
MONGODB_URI=your_mongodb_uri
CORS_ORIGIN=http://localhost:5173
ACCESS_TOKEN_SECRET=your_secret
ACCESS_TOKEN_EXPIRY=1d
GROQ_API_KEY=your_groq_key
SUPADATA_API_KEY=your_supadata_key
```

```bash
npm run dev
```

**Setup Frontend**
```bash
cd client
npm install
```

Create a `.env.local` file in `/client`:
```env
VITE_API_URL=http://localhost:8000/api/v1
```

```bash
npm run dev
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/users/register` | Register a new user |
| POST | `/api/v1/users/login` | Login |
| POST | `/api/v1/users/logout` | Logout |
| POST | `/api/v1/videos/process` | Process a YouTube video |
| GET | `/api/v1/videos` | Get all user videos |
| GET | `/api/v1/videos/:videoId` | Get a single video |
| PATCH | `/api/v1/videos/:videoId` | Update video (tags, notes) |
| DELETE | `/api/v1/videos/:videoId` | Delete a video |
| POST | `/api/v1/videos/ask` | Ask AI about a video |

---

## Project Structure

```
VidSage/
├── client/                 # React frontend
│   └── src/
│       ├── api/            # Axios instance
│       ├── components/     # Navbar, ProtectedRoute
│       ├── context/        # Auth context
│       └── pages/          # Home, Login, Register, Dashboard, StudyPage, ProcessVideo
│
└── server/                 # Express backend
    └── src/
        ├── controllers/    # user, video controllers
        ├── middlewares/    # JWT auth middleware
        ├── models/         # User, Video schemas
        ├── routes/         # user, video routes
        └── utils/          # Gemini, transcript, ApiError, ApiResponse
```

---

## Built By

**Arpit Yadav** — [GitHub](https://github.com/arpityadav21)
