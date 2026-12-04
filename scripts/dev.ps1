# MuleGuard AI - run locally
# Backend
Start-Process powershell -ArgumentList "-NoExit","-Command","cd '$PSScriptRoot\..\backend'; python -m uvicorn main:app --host 0.0.0.0 --port 8000"
# Frontend
Start-Process powershell -ArgumentList "-NoExit","-Command","cd '$PSScriptRoot\..\apps\web'; npx vite --host 0.0.0.0 --port 5173"
Write-Host "Backend: http://localhost:8000  Frontend: http://localhost:5173"
