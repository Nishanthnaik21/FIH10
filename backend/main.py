import os
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="MuleGuard AI Backend", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = None
if SUPABASE_URL and SUPABASE_KEY:
    try:
        from supabase import create_client

        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    except Exception:
        supabase = None


class ScoreRequest(BaseModel):
    account_id: str
    features: Dict[str, Any] = Field(default_factory=dict)
    model_version: Optional[str] = None


class ShapReason(BaseModel):
    feature: str
    value: Any = None
    shap: float
    direction: str


class ScoreResponse(BaseModel):
    account_id: str
    mule_score: int
    risk_level: str
    top_reasons: List[ShapReason]
    model_version: str = "mule-v2.4.1"


class BatchScoreRequest(BaseModel):
    account_ids: List[str]
    model_version: Optional[str] = None


class BatchScoreResponse(BaseModel):
    job_id: str
    status: str
    results: List[ScoreResponse]


class ApkAnalyzeRequest(BaseModel):
    storage_path: str
    sha256: Optional[str] = None
    static: bool = True
    dynamic: bool = False


class ApkAnalyzeResponse(BaseModel):
    job_id: str
    status: str
    sha256: str
    package_name: str
    version: str
    risk_score: int
    risk_level: str
    campaign_fingerprint: str
    iocs: List[Dict[str, str]]
    risk_breakdown: List[Dict[str, Any]]


class LinkageRequest(BaseModel):
    model_version: str = "mule-v2.4.1"
    apk_set: str = "all"
    config_version: str = "linkage-v3"
    seed: int = 42


def risk_level(score: int) -> str:
    if score >= 75:
        return "Critical"
    if score >= 50:
        return "High"
    if score >= 25:
        return "Medium"
    return "Low"


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "muleguard-python",
        "time": now_iso(),
        "supabase_configured": bool(supabase),
    }


@app.get("/metrics")
def metrics():
    return {
        "requests_processed": 0,
        "latency_ms_p50": 0,
        "latency_ms_p95": 0,
        "error_rate": 0.0,
    }


@app.post("/v1/score/account", response_model=ScoreResponse)
def score_account(req: ScoreRequest):
    score = 78
    return ScoreResponse(
        account_id=req.account_id,
        mule_score=score,
        risk_level=risk_level(score),
        model_version=req.model_version or "mule-v2.4.1",
        top_reasons=[
            ShapReason(feature="in_out_ratio_7d", value=0.93, shap=0.21, direction="up"),
            ShapReason(feature="unique_creditors_30d", value=31, shap=0.18, direction="up"),
            ShapReason(feature="night_txn_share_30d", value=0.44, shap=0.12, direction="up"),
            ShapReason(feature="pass_through_score_7d", value=0.81, shap=0.11, direction="up"),
            ShapReason(feature="account_age_days", value=812, shap=-0.05, direction="down"),
        ],
    )


@app.post("/v1/score/batch", response_model=BatchScoreResponse)
def score_batch(req: BatchScoreRequest):
    results = []
    for i, account_id in enumerate(req.account_ids):
        score = max(1, min(99, 35 + (i * 7) % 65))
        results.append(
            ScoreResponse(
                account_id=account_id,
                mule_score=score,
                risk_level=risk_level(score),
                model_version=req.model_version or "mule-v2.4.1",
                top_reasons=[
                    ShapReason(feature="burst_velocity_24h", value=5 + i, shap=0.14, direction="up"),
                    ShapReason(feature="fan_in_30d", value=10 + i, shap=0.10, direction="up"),
                ],
            )
        )
    return BatchScoreResponse(
        job_id="batch-" + datetime.now(timezone.utc).strftime("%H%M%S"),
        status="completed",
        results=results,
    )


@app.post("/v1/analyze/apk", response_model=ApkAnalyzeResponse)
def analyze_apk(req: ApkAnalyzeRequest):
    name = os.path.basename(req.storage_path) or "sample.apk"
    return ApkAnalyzeResponse(
        job_id="apk-" + datetime.now(timezone.utc).strftime("%H%M%S"),
        status="completed",
        sha256=req.sha256 or "demo-sha256-" + name.replace(".", "-"),
        package_name="com.demo.sample",
        version="1.0.0",
        risk_score=72,
        risk_level="High",
        campaign_fingerprint="cfp-demo-01",
        iocs=[
            {"type": "vpa", "value": "demo@upi"},
            {"type": "url", "value": "https://example.test/login"},
        ],
        risk_breakdown=[
            {"rule": "SMS interception", "weight": 15, "evidence": "READ_SMS + RECEIVE_SMS"},
            {"rule": "Phishing URL", "weight": 12, "evidence": "example.test/login"},
        ],
    )


@app.post("/v1/linkage/combined")
def linkage_combined(req: LinkageRequest):
    return {
        "job_id": "lr-" + datetime.now(timezone.utc).strftime("%H%M%S"),
        "status": "completed",
        "model_version": req.model_version,
        "config_version": req.config_version,
        "seed": req.seed,
        "accounts_linked": 0,
        "devices": 0,
        "campaigns": 0,
        "rings": 0,
        "note": "Synthetic linkage output. No real-world attribution.",
    }


@app.post("/v1/jobs/profile-dataset")
def profile_dataset(payload: Dict[str, Any]):
    return {"job_id": "job-profile-001", "status": "queued", "dataset_id": payload.get("dataset_id")}


@app.post("/v1/jobs/run-features")
def run_features(payload: Dict[str, Any]):
    return {"job_id": "job-features-001", "status": "queued", "dataset_id": payload.get("dataset_id")}


@app.post("/v1/jobs/train-model")
def train_model(payload: Dict[str, Any]):
    return {"job_id": "job-train-001", "status": "queued", "model_config_version": payload.get("model_config_version")}


@app.get("/v1/configs/{name}")
def get_config(name: str):
    return {"name": name, "status": "not_configured", "message": "Config is managed in Supabase config_versions."}
