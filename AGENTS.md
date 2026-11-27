# AGENTS.md — Project rules for AI coding agents

## Project overview
A learning project (LangChain course). The user types a person's name and gets
an AI-generated summary + two interesting facts, in the chosen language.

- **Backend**: Python + FastAPI + LangChain, in `src/langchain_course_new/`
  - `api.py` — the HTTP API used by the frontend
  - `__init__.py` — the original command-line version (owner's own code)
- **Frontend**: lives in `frontend/` (React + Vite). Create it there if missing.
- **Python tooling**: `uv` (not pip). **Node tooling**: `npm`, inside `frontend/` only.

## How to run
- Backend (project root): `uv run uvicorn langchain_course_new.api:app --reload` → http://localhost:8000 (docs at /docs)
- Frontend (`frontend/`): `npm install` then `npm run dev` → http://localhost:5173

## API contract (do not change it)
- `GET  /api/health` → `{ "status": "ok" }`
- `POST /api/summary` body `{ "person": string, "language": string }` → `{ "content": string }`
  - `content` is Markdown. Responses can take 5–20 seconds.
  - Missing `person` → HTTP 422.
- CORS allows only `http://localhost:5173` and `http://localhost:3000`.

## Frontend guidelines
- One clean page: name input, language select (Arabic / English), submit button.
- Always show loading and error states. Render the answer as Markdown.
- Arabic must display right-to-left (`dir="rtl"`) when the language is Arabic.
- Read the backend URL from `import.meta.env.VITE_API_URL`, default `http://localhost:8000`.
- Keep dependencies minimal. Make sure `frontend/.gitignore` ignores `node_modules` and `dist`.

## Hard rules
- **Never** open, read, print, copy or modify `.env`. It contains secret API keys.
- **Never** put API keys or secrets in frontend code. The frontend talks only to the backend.
- **Do not modify** anything in `src/`, `pyproject.toml` or `uv.lock` unless the user explicitly asks.
- Before running any terminal command, say in one line what it does.
- Do not run `git commit`, `git push` or delete files without asking the user.
- The user is learning: after finishing, briefly explain which files you created and how
  the frontend calls the backend (show the `fetch` call).
