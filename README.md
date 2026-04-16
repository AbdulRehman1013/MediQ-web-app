# MediQ Web

MediQ Web is an AI-assisted doctor booking app with a polished single-page UI and a lightweight Node.js backend. It includes doctor discovery, appointment booking flows, and AI-powered health helpers.

## Features

- Browse featured doctors and specialties
- View doctor profiles, slots, and availability
- Book appointments through the API
- Chat with AI health helpers
- Fallback logic when `OPENAI_API_KEY` is not configured

## Requirements

- Node.js 18 or newer
- An `OPENAI_API_KEY` if you want the AI routes to call OpenAI

## Setup

1. Copy `.env.example` to `.env`
2. Add your environment values
3. Start the server

```bash
npm start
```

## Environment Variables

- `PORT` - server port, default `3000`
- `OPENAI_API_KEY` - enables OpenAI-backed AI routes
- `OPENAI_MODEL` - model name used by the backend, default `gpt-4o-mini`

## Local URL

When the server is running, open:

`http://localhost:3000`

## API Routes

- `GET /api/doctors`
- `GET /api/doctors/:id`
- `GET /api/doctors/:id/slots`
- `POST /api/appointments`
- `POST /api/ai/chat`
- `POST /api/ai/symptom-check`
- `POST /api/ai/rx-explain`
- `POST /api/ai/recommend`

## Project Structure

- `index.html` - front-end app shell and UI
- `server.js` - custom HTTP server and API routes
- `README.md` - project overview and setup guide
- `.env.example` - sample environment configuration

## Notes

- The app uses OpenAI for AI routes only when `OPENAI_API_KEY` is present.
- If the key is missing, the backend falls back to built-in logic so the app still works locally.
