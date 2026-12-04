import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from supabase import create_client, supabase_client
from typing import List, Optional

app = FastAPI(title="MuleGuard AI Backend")

# Load environment variables
supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_KEY")

if not supabase_url or not supabase_key:
    raise ValueError("SUPABASE_URL and SUPABASE_KEY must be set in environment")

# Initialize Supabase client
supabase = create_client(supabase_url, supabase_key)

# Mock models
class ScoreRequest(BaseModel):
    account_id: str
    features: dict

class ScoreResponse(BaseModel):
    mule_score: int
    risk_level: str
    shap_reasons: List[str]

class APKRequest(BaseModel):
    file_path: str  # placeholder for uploaded file reference

class APKResponse(BaseModel):
    sha256: str
    package_name: str
    version: str
    risk_score: int
    risk_level: str
    ioc_list: List[str]
    rule_breakdown: List[str]

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/v1/score/account", response_model=ScoreResponse)
def score_account(req: ScoreRequest):
    # Placeholder logic: return dummy data
    return ScoreResponse(
        mule_score=75,
        risk_level="High",
        shap_reasons=["high volume", "unusual transaction pattern"]
    )

@app.post("/v1/score/batch", response_model=List[ScoreResponse]):
def score_batch(req: List[ScoreRequest]):
    # Placeholder: return dummy scores for each request
    return [
        ScoreResponse(
            mule_score=70 + i,
            risk_level="Medium" if i % 2 == 0 else "High",
            shap_reasons=["moderate activity", "normal behavior"]
        ) for i in range(len(req))
    ]

@app.post("/v1/analyze/apk", response_model=APKResponse):
    # Placeholder: return dummy APK data
    return APKResponse(
        sha256="dummy_sha256",
        package_name="com.example.app",
        version="1.0.0",
        risk_score=60,
        risk_level="Medium",
        ioc_list=["UPI VPA", "Phishing URL"],
        rule_breakdown=["Permission: SMS (weight 10)", "IOC: Phishing URL (weight 20)"]
    )

@app.get("/metrics")
def metrics():
    return {"requests_processed": 0, "latency_ms": 0}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000)