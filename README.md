# MuleGuard AI

MuleGuard AI is a fraud-intelligence console (per `details.txt`) for mule-account detection, APK threat intelligence, synthetic linkage/ring discovery, case management, configs, monitoring, and reporting.

## Structure
- `apps/web` — React + TypeScript + Vite frontend (Tailwind, React Router, Recharts, React Flow)
- `backend` — FastAPI service stub (`/health`, `/metrics`, scoring, APK analysis, linkage, job/config endpoints)
- `details.txt` — product requirements (source of truth)

## Run locally

### Backend
```powershell
cd backend
python -m pip install -r requirements.txt
$env:SUPABASE_URL="https://YOUR_PROJECT.supabase.co"   # optional
$env:SUPABASE_KEY="YOUR_KEY"                            # optional
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend
```powershell
cd apps\web
npm install
npx vite --host 0.0.0.0 --port 5173
```

Open `http://localhost:5173`. Demo login: `admin@muleguard.ai` / any 4+ char password.

## Notes
- Risk levels, colors, actions, and UI options are config-driven (Config Center / app config store).
- Python service URL is configured in Settings; UI shows “Service not connected” until configured/reachable.
- Linkage outputs are synthetic and rule-driven (labeled in UI).
- PII is masked by default; reveal is role-gated and audited.
- For production: wire Supabase Auth/Postgres/Storage/Realtime/Edge Functions and OpenAI GPT-4o via Edge Functions as specified in `details.txt`.
