# StudyBridge

Offline-first study packs for students with unreliable internet access.

Paste a topic or a textbook excerpt, pick a language and grade level, and StudyBridge
generates a simplified study pack — key concepts, a plain-language explanation, and
five self-check questions. Print it (or save as PDF) and study without needing a
connection again.

Built for [ImpactForge](https://impactforge.devpost.com/) — a hackathon for projects
that address real-world problems.

## Why

Not every student has always-on internet. StudyBridge turns a single AI call into a
durable, printable artifact — something you generate once and keep, instead of a tool
you need a connection to use every time.

## Features

- Free-text topic or pasted excerpt as input
- Any language, typed freely (with quick suggestions for common ones)
- Adjustable grade level (Elementary through College)
- Plain-language explanation, key concepts, and 5 self-check questions
- One-click print / save-as-PDF, styled for offline reading

## Tech stack

- React + Vite (frontend)
- Node.js + Express (backend proxy for the Anthropic API)
- Claude API (Claude Sonnet) for content generation
- Tailwind CSS for styling

## Running locally

You'll need an [Anthropic API key](https://console.anthropic.com/).

```bash
# 1. Install frontend dependencies
npm install

# 2. Install backend dependencies
cd server
npm install
cp .env.example .env
# edit .env and add your ANTHROPIC_API_KEY
cd ..

# 3. Run the backend (in one terminal)
cd server
npm start

# 4. Run the frontend (in another terminal)
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Project structure

```
studybridge/
├── src/
│   ├── App.jsx        # main app
│   └── main.jsx        # React entry point
├── server/
│   ├── index.js        # Express proxy to the Anthropic API
│   └── .env.example
├── index.html
├── vite.config.js
└── package.json
```

## Who this helps

Students in low-connectivity areas, students studying on shared or limited data
plans, and anyone who wants a simplified, self-contained study guide they can
print and carry — no app, no login, no ongoing connection required.
