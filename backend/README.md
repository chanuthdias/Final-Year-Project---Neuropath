# NeuroPath FastAPI Backend

This backend is a FastAPI replacement for the original Express backend.  
It keeps the existing React UI contract intact, so the frontend can continue calling the same endpoints under `/api/...`.

## Folder structure

```text
neuropath_fastapi_backend/
├── app/
│   ├── api/
│   │   └── routes/
│   │       ├── auth.py
│   │       ├── chat.py
│   │       ├── questions.py
│   │       ├── quiz.py
│   │       ├── stats.py
│   │       └── youtube.py
│   ├── core/
│   │   ├── config.py
│   │   ├── rate_limit.py
│   │   └── security.py
│   ├── db/
│   │   └── mongodb.py
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── chat.py
│   │   ├── common.py
│   │   └── quiz.py
│   ├── services/
│   │   ├── crypto_service.py
│   │   ├── gemini_service.py
│   │   ├── user_service.py
│   │   └── youtube_service.py
│   └── main.py
├── scripts/
│   └── seed_questions.py
├── .env.example
├── requirements.txt
└── README.md
```

## What is already implemented

- FastAPI app with the same route groups as the Node backend
- MongoDB connection using `motor`
- Cookie-based JWT auth
- Custom per-IP rate limiting
- Magic link dev flow
- Google auth exchange
- Quiz submission and PathVector generation
- Gemini chat streaming endpoint
- YouTube lesson search endpoint
- Student/teacher stats endpoint
- AES-style encrypted sensitive fields

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 5000
```

## Seed the questions collection

```bash
python scripts/seed_questions.py
```

## Frontend compatibility

Your current frontend expects:

- `GET /api/auth/me`
- `POST /api/auth/google-auth`
- `POST /api/auth/magic-login`
- `POST /api/auth/verify-magic`
- `POST /api/auth/logout`
- `POST /api/chat`
- `GET /api/questions`
- `GET /api/youtube/search?query=...`
- `GET /api/stats`
- `POST /api/quiz/submit`

This backend keeps those endpoints.

## Important notes

- The UI does not need to change if it still points to `/api`.
- For production, set `COOKIE_SECURE=true`.
- The Gemini route uses the Python `google-genai` SDK. The current quickstart documents the `google-genai` package for Python. citeturn666650search3turn666650search0
- The YouTube search route uses the `search.list` endpoint, which is the official YouTube Data API method for search results. Google documents that this method has a quota cost of 100 units per call. citeturn666650search7turn666650search4
- The folder layout follows FastAPI’s documented “bigger applications” pattern for splitting routers and modules across multiple files. citeturn666650search8turn666650search20
