# MuleGuard AI

MuleGuard AI is a fraud-intelligence console (per `details.txt`) for mule-account detection, APK threat intelligence, synthetic linkage/ring discovery, case management, configs, monitoring, and reporting.

## Structure
- `apps/web` — React + TypeScript + Vite frontend
- `backend` — FastAPI service (scoring, APK analysis, linkage, jobs/config endpoints)
- `models/` — provided model artifacts (e.g. `mule_model/model.pkl`, `schema.json`, `scam_model/blacklists.json`)
- `supabase/` — SQL schema and edge-function stubs
- `details.txt` — product requirements (source of truth)

## Setup (safe for public repo)

1. Create local env files (never commit them):
   ```powershell
   Copy-Item backend/.env.example backend/.env
   Copy-Item apps/web/.env.example apps/web/.env
   ```
2. Fill values in `backend/.env` and `apps/web/.env` locally:
   - `SUPABASE_URL` / `SUPABASE_KEY` (service role, backend only)
   - `OPENAI_API_KEY` (backend/server only)
   - `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (frontend publishable values)
   - `VITE_PYTHON_SERVICE_URL` (e.g. `http://127.0.0.1:8000`)

> Never put service-role or OpenAI keys in frontend code, committed files, or GitHub. If a key was ever committed/shared, rotate it.

## Run locally

### Backend
```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### Frontend
```powershell
cd apps\web
npm install
npm run dev
```

Open `http://localhost:5173`. In Settings, set Python Service URL to your backend URL and click Test connection.

## Notes
- `.env` files are gitignored; only `.env.example` files are committed.
- Risk levels/actions are config-driven.
- Linkage outputs are synthetic/rule-driven and labeled in UI.
