# NeuroPath — Adaptive Learning Platform for Neurodivergent Students

NeuroPath is a web-based learning platform that adapts to different cognitive profiles (ADHD, ASD, Dyslexia, Dyspraxia, Dyscalculia). It uses an initial screening quiz to build a personalised learning path, then delivers curated YouTube lessons with AI tutoring support, focus timers, progress tracking, and accessibility tools — all tuned to each learner's neurotype.

---

## Tech Stack

- **Frontend:** React 18 + TypeScript, Vite, Tailwind CSS, Zustand (state management)
- **Backend:** Python 3.10+, FastAPI, Motor (async MongoDB driver), PyJWT
- **Database:** MongoDB Atlas (cloud-hosted)
- **AI:** Google Gemini API (chat + learning path generation)
- **Auth:** Magic link email login + Google OAuth

---

## Prerequisites

Make sure you have these installed before starting:

| Tool       | Version  | Download                                       |
|------------|----------|------------------------------------------------|
| Node.js    | v18+     | https://nodejs.org/                            |
| Python     | 3.10+    | https://www.python.org/downloads/              |
| Git        | any      | https://git-scm.com/ (optional, for cloning)   |

You do **not** need to install MongoDB — the app connects to a cloud-hosted MongoDB Atlas instance.

---

## Project Structure

```
neuropath/
├── frontend/          # React + Vite frontend
│   ├── components/    # Reusable UI components
│   ├── pages/         # Screen-level components
│   ├── utils/         # API client, helpers
│   ├── store.ts       # Zustand global state
│   ├── index.html     # Entry HTML
│   └── vite.config.ts # Vite config (dev server, proxy)
│
├── backend/           # FastAPI backend
│   ├── app/
│   │   ├── api/routes/ # REST endpoints (auth, chat, stats, etc.)
│   │   ├── core/       # Config, security, rate limiting
│   │   ├── db/         # MongoDB connection
│   │   ├── schemas/    # Pydantic request/response models
│   │   ├── services/   # Business logic (AI, YouTube, crypto, etc.)
│   │   └── main.py     # FastAPI app entry point
│   ├── .env            # Environment variables (API keys, DB URI)
│   └── requirements.txt
│
└── README.md           # This file
```

---

## Setup & Running

### 1. Backend (FastAPI)

Open a terminal and navigate to the backend folder:

```bash
cd backend
```

Create a Python virtual environment and activate it:

```bash
# Windows (PowerShell)
python -m venv .venv
.venv\Scripts\Activate.ps1

# macOS / Linux
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend server:

```bash
uvicorn app.main:app --reload --port 5000
```

You should see:

```
INFO:     Uvicorn running on http://127.0.0.1:5000
INFO:     Application startup complete.
```

Leave this terminal running.

---

### 2. Frontend (React + Vite)

Open a **second terminal** and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

You should see:

```
VITE v6.x.x  ready in ~400ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.x.x:3000/
```

Open **http://localhost:3000** in your browser.

---

## How to Use

1. **Sign Up / Login** — Use the magic link flow (enter your email, a token will appear in the terminal for dev mode) or sign in with Google.

2. **Take the Screening Quiz** — The app will ask ~30 questions to assess your cognitive profile across 5 neurotype dimensions.

3. **View Results** — See your neurotype breakdown. The app auto-applies a colour theme and accessibility settings matched to your profile.

4. **Generate a Learning Path** — Pick topics you want to learn (e.g. Music, Mathematics, Physics). The AI generates a personalised path with curated YouTube lessons.

5. **Watch Lessons** — Each lesson has a video player, AI tutor chat, transcript viewer, notes panel, and progress tracking.

6. **Track Progress** — Dashboard shows streaks, focus time, completed lessons, achievements, and a weekly activity chart.

7. **Export Reports** — The Reports section generates a printable PDF progress report for parents or teachers.

8. **AI Chat (Insights)** — Full conversation history saved to MongoDB, with session management similar to ChatGPT/Claude.

---

## Environment Variables

The `.env` files are already included with working credentials for development. If you need to change anything:

**backend/.env**
```
MONGO_URI=mongodb+srv://...        # MongoDB Atlas connection string
JWT_SECRET=replace-this-...        # JWT signing secret
GEMINI_API_KEY=...                 # Google Gemini API key (for AI features)
```

**frontend/.env**
```
VITE_GOOGLE_CLIENT_ID=...          # Google OAuth client ID
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `npm run dev` fails | Run `npm install` first. Make sure Node.js v18+ is installed. |
| Backend won't start | Make sure the virtual environment is activated and `pip install -r requirements.txt` ran successfully. |
| "Connection refused" errors in the Vite terminal | The backend isn't running. Start it with `uvicorn app.main:app --reload --port 5000` in a separate terminal. |
| Google login doesn't work | Google OAuth only works on `localhost:3000`. It won't work from a different IP or port. |
| MongoDB connection fails | Check your internet connection. The app uses MongoDB Atlas (cloud), so it needs internet access. |

---

## Testing on Mobile

To test on a real phone (must be on the same Wi-Fi as your computer):

1. Start the backend: `uvicorn app.main:app --reload --port 5000 --host 0.0.0.0`
2. Start the frontend: `npm run dev` (already configured with `host: 0.0.0.0` in vite.config.ts)
3. Find your computer's IP: run `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
4. On your phone's browser, go to `http://<your-ip>:3000`

Note: Google OAuth won't work from mobile since it's restricted to localhost. Use magic link login instead.

---

## Key Features

- Neurotype-aware UI theming (colours, fonts, animations adapt per profile)
- Real-time AI tutoring with Gemini, Groq, and HuggingFace providers
- Adaptive quiz engine with ML-based question selection
- YouTube video player with AI-powered summarisation and Q&A
- Focus timer with micro-break suggestions
- Fairness auditing widget (bias transparency in content recommendations)
- Voice control and text-to-speech support
- Offline-capable (PWA with service worker)
- Peer community chat spaces
- Parent/teacher portal with sharable progress reports
- Full accessibility toolkit (content scaling, high contrast, reading guides, etc.)

---

*Built by Chanuth Dias — CO3008 Honours Degree Project, 2025/2026*