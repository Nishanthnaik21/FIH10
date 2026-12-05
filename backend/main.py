import os
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import numpy as np
import json
import pandas as pd

load_dotenv()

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

MODEL_PATH = os.getenv("MULE_MODEL_PATH", "")
MODEL_BUNDLE = None
MODEL_FEATURES: List[str] = []
MODEL_CATEGORICAL: List[str] = []
MODEL_NUMERIC: List[str] = []
MODEL_VERSION = "unloaded"
MODEL_METRICS: Dict[str, Any] = {}
SCAM_BLACKLISTS: Dict[str, List[str]] = {}

def _safe_float(v: Any, default: float = 0.0) -> float:
    try:
        if v is None or v == "":
            return default
        return float(v)
    except Exception:
        return default

def _find_model_path() -> str:
    candidates = [
        MODEL_PATH,
        os.path.join(os.path.dirname(__file__), "..", "models", "mule_model", "model.pkl"),  # user-provided customized model
        os.path.join(os.getcwd(), "models", "mule_model", "model.pkl"),
        os.path.join(os.path.dirname(__file__), "models", "mule_model", "model.pkl"),
        os.path.join(os.path.dirname(__file__), "models", "mule_model.joblib"),
    ]
    for p in candidates:
        if p and os.path.exists(p):
            return os.path.abspath(p)
    return ""

def _load_schema_for_model(model_path: str) -> Dict[str, Any]:
    schema_path = os.path.join(os.path.dirname(model_path), "schema.json")
    if os.path.exists(schema_path):
        try:
            with open(schema_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

def load_scam_blacklists() -> None:
    global SCAM_BLACKLISTS
    candidates = [
        os.path.join(os.path.dirname(__file__), "..", "models", "scam_model", "blacklists.json"),
        os.path.join(os.getcwd(), "models", "scam_model", "blacklists.json"),
        os.path.join(os.path.dirname(__file__), "models", "scam_model", "blacklists.json"),
    ]
    for p in candidates:
        if os.path.exists(p):
            try:
                with open(p, "r", encoding="utf-8") as f:
                    data = json.load(f)
                if isinstance(data, dict):
                    SCAM_BLACKLISTS = {k: [str(x) for x in v] for k, v in data.items() if isinstance(v, list)}
                    return
            except Exception:
                pass
    SCAM_BLACKLISTS = {}

def load_model() -> None:
    global MODEL_BUNDLE, MODEL_FEATURES, MODEL_CATEGORICAL, MODEL_NUMERIC, MODEL_VERSION, MODEL_METRICS
    path = _find_model_path()
    if not path:
        MODEL_BUNDLE = None
        MODEL_FEATURES = []
        MODEL_CATEGORICAL = []
        MODEL_NUMERIC = []
        MODEL_VERSION = "missing"
        MODEL_METRICS = {"error": "Model file not found. Place model.pkl under models/mule_model/."}
        return
    try:
        bundle = joblib.load(path)
    except Exception as e:
        MODEL_BUNDLE = None
        MODEL_VERSION = "load_error"
        MODEL_METRICS = {"error": str(e), "path": path}
        MODEL_FEATURES = []
        MODEL_CATEGORICAL = []
        MODEL_NUMERIC = []
        return

    schema = _load_schema_for_model(path)
    # support either raw estimator or dict bundle
    if isinstance(bundle, dict) and "model" in bundle:
        MODEL_BUNDLE = bundle["model"]
        MODEL_FEATURES = list(bundle.get("features") or schema.get("features") or getattr(MODEL_BUNDLE, "feature_name_", []) or [])
        MODEL_METRICS = dict(bundle.get("metrics") or {})
        MODEL_VERSION = str(bundle.get("version") or "mule-v1.0.0")
    else:
        MODEL_BUNDLE = bundle
        MODEL_FEATURES = list(schema.get("features") or getattr(bundle, "feature_name_", []) or [])
        MODEL_VERSION = "mule-d1-lgbm"
        MODEL_METRICS = {"model_type": type(bundle).__name__, "path": path}

    MODEL_CATEGORICAL = list(schema.get("categorical_features") or [])
    MODEL_NUMERIC = list(schema.get("numerical_features") or [f for f in MODEL_FEATURES if f not in MODEL_CATEGORICAL])
    MODEL_METRICS.update({
        "features": len(MODEL_FEATURES),
        "categorical_features": len(MODEL_CATEGORICAL),
        "numerical_features": len(MODEL_NUMERIC),
    })

load_model()
load_scam_blacklists()

FEATURE_DEFAULTS = {f: 0.0 for f in MODEL_FEATURES}
# sensible demo defaults for the provided D1 schema
FEATURE_DEFAULTS.update({
    "bank_id": "BNK_0D317PCJEW", "branch_id": "BR_00224", "product_family": "SB", "product_code": "SB_STD",
    "scheme_type": "STANDARD", "open_channel": "BRANCH", "sourced_by": "STAFF", "status": "ACTIVE", "status_code_raw": "A",
    "mode_of_operation": "SINGLE", "has_nomination": "Y", "state": "MH", "district": "PUNE", "rural_urban": "URBAN",
    "preferred_language": "EN", "occupation": "SALARIED", "gender": "M", "age_band": "25-34",
    "minor_flag": 0, "debit_card_flag": 1, "cheque_book_flag": 1, "upi_flag": 1, "mobile_banking_flag": 1,
    "internet_banking_flag": 1, "sms_alert_flag": 1, "od_limit": 0.0, "lien_amount": 0.0, "txn_count": 12,
    "total_txn_val": 45000.0, "avg_txn_val": 3750.0, "max_txn_val": 12000.0, "reported_scams_count": 0, "total_reported_scam_amt": 0.0,
})

def _feature_frame(features: Dict[str, Any]):
    import pandas as pd
    src = features or {}
    row: Dict[str, Any] = {}
    for k in MODEL_FEATURES:
        v = src.get(k, FEATURE_DEFAULTS.get(k, 0.0))
        if k in MODEL_CATEGORICAL:
            row[k] = str(v) if v is not None and v != "" else str(FEATURE_DEFAULTS.get(k, "UNKNOWN"))
        else:
            row[k] = _safe_float(v, _safe_float(FEATURE_DEFAULTS.get(k, 0.0), 0.0))
    X = pd.DataFrame([row], columns=MODEL_FEATURES)
    for c in MODEL_CATEGORICAL:
        if c in X.columns:
            X[c] = X[c].astype("category")
    # coerce numerics
    for c in MODEL_NUMERIC:
        if c in X.columns:
            X[c] = pd.to_numeric(X[c], errors="coerce").fillna(_safe_float(FEATURE_DEFAULTS.get(c, 0.0), 0.0))
    return X, row

def _json_safe(v: Any) -> Any:
    if isinstance(v, (np.integer,)):
        return int(v)
    if isinstance(v, (np.floating,)):
        return float(v)
    if isinstance(v, (np.bool_,)):
        return bool(v)
    if hasattr(v, "item"):
        try:
            return v.item()
        except Exception:
            pass
    return v

def _contributions_from_booster(model: Any, X) -> List[Dict[str, Any]]:
    # LightGBM sklearn wrapper exposes booster_.predict(..., pred_contrib=True)
    try:
        booster = getattr(model, "booster_", None) or model
        contrib = booster.predict(X, pred_contrib=True)
        # contrib shape: (1, n_features + 1) last is bias
        vals = contrib[0]
        pairs = []
        for i, name in enumerate(MODEL_FEATURES):
            pairs.append((name, float(vals[i])))
        pairs.sort(key=lambda t: abs(t[1]), reverse=True)
        out = []
        for name, sv in pairs[:6]:
            val = _json_safe(X.iloc[0][name])
            if isinstance(val, float):
                val = round(val, 4)
            out.append({"feature": name, "value": val, "shap": round(sv, 6), "direction": "up" if sv >= 0 else "down"})
        return out
    except Exception:
        return []

def score_with_model(features: Dict[str, Any]) -> Dict[str, Any]:
    X, row = _feature_frame(features)
    if MODEL_BUNDLE is None:
        prob = 0.15
        reasons = [{"feature": "model", "value": "missing", "shap": 0.0, "direction": "up"}]
    else:
        prob = float(MODEL_BUNDLE.predict_proba(X)[0][1])
        reasons = _contributions_from_booster(MODEL_BUNDLE, X)
        if not reasons:
            # fallback generic
            reasons = [{"feature": k, "value": row[k], "shap": 0.0, "direction": "up"} for k in ["txn_count","total_txn_val","reported_scams_count"] if k in row][:5]
    score = int(round(max(0.0, min(1.0, prob)) * 100))
    safe_row = {k: _json_safe(v) for k, v in row.items()}
    return {"score": score, "risk_level": risk_level(score), "reasons": reasons, "version": MODEL_VERSION, "features_used": safe_row}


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


@app.get("/")
def root():
    return {"service": "muleguard-python", "status": "ok", "health": "/health", "docs": "/docs"}

@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "muleguard-python",
        "time": now_iso(),
        "supabase_configured": bool(supabase),
        "model_loaded": MODEL_BUNDLE is not None,
        "model_version": MODEL_VERSION,
        "model_metrics": MODEL_METRICS,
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
    result = score_with_model(req.features)
    return ScoreResponse(
        account_id=req.account_id,
        mule_score=result["score"],
        risk_level=result["risk_level"],
        model_version=req.model_version or result["version"],
        top_reasons=[ShapReason(**r) for r in result["reasons"]],
    )

@app.get("/v1/model/info")
def model_info():
    return {
        "version": MODEL_VERSION,
        "loaded": MODEL_BUNDLE is not None,
        "features": MODEL_FEATURES,
        "categorical_features": MODEL_CATEGORICAL,
        "numerical_features": MODEL_NUMERIC,
        "metrics": MODEL_METRICS,
        "scam_blacklists": {k: len(v) for k, v in SCAM_BLACKLISTS.items()},
    }


@app.post("/v1/score/batch", response_model=BatchScoreResponse)
def score_batch(req: BatchScoreRequest):
    results = []
    for account_id in req.account_ids:
        # deterministic demo features derived from account id when no feature row is provided
        seed = abs(hash(account_id)) % 1000
        demo = {
            "txn_count": 5 + (seed % 300),
            "total_txn_val": 1000 + (seed % 900) * 1000,
            "avg_txn_val": 500 + (seed % 400) * 50,
            "max_txn_val": 2000 + (seed % 800) * 500,
            "reported_scams_count": 1 if seed % 17 == 0 else 0,
            "total_reported_scam_amt": (25000 + seed * 100) if seed % 17 == 0 else 0,
            "upi_flag": 1 if seed % 3 else 0,
            "mobile_banking_flag": 1 if seed % 2 == 0 else 0,
            "internet_banking_flag": 1 if seed % 4 == 0 else 0,
            "sms_alert_flag": 1 if seed % 5 else 0,
            "od_limit": 50000 if seed % 9 == 0 else 0,
            "lien_amount": 10000 if seed % 13 == 0 else 0,
            "age_band": ["18-24","25-34","35-44","45-54","55+"][seed % 5],
            "occupation": ["SALARIED","SELF_EMPLOYED","STUDENT","RETIRED","OTHER"][seed % 5],
            "rural_urban": "URBAN" if seed % 2 == 0 else "RURAL",
        }
        r = score_with_model(demo)
        results.append(
            ScoreResponse(
                account_id=account_id,
                mule_score=r["score"],
                risk_level=r["risk_level"],
                model_version=req.model_version or r["version"],
                top_reasons=[ShapReason(**x) for x in r["reasons"][:3]],
            )
        )
    return BatchScoreResponse(
        job_id="batch-" + datetime.now(timezone.utc).strftime("%H%M%S"),
        status="completed",
        results=results,
    )


def _analyze_apk_bytes(name: str, content: bytes) -> ApkAnalyzeResponse:
    import hashlib, re, zipfile, io
    sha = hashlib.sha256(content).hexdigest()
    pkg = "unknown.package"
    version = "unknown"
    permissions = []
    urls, vpas, phones = [], [], []
    strings = []
    try:
        with zipfile.ZipFile(io.BytesIO(content)) as z:
            names = z.namelist()
            for n in names:
                if n.lower().endswith((".xml", ".txt", ".json", ".smali", ".properties", "manifest.mf", ".html", ".js")):
                    try:
                        data = z.read(n)[:300000]
                        text = data.decode("utf-8", errors="ignore")
                        urls += re.findall(r"https?://[a-zA-Z0-9._\-/?=&%#]+", text)
                        urls += re.findall(r"\b[a-zA-Z0-9.-]+\.(?:invalid|xyz|top|click|loan|apk|support|help)\b", text)
                        vpas += re.findall(r"[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}", text)
                        phones += re.findall(r"(?:\+91[\s-]?)?[6-9]\d{9}", text)
                        permissions += re.findall(r"android.permission.[A-Z_]+", text)
                        strings += re.findall(r"(?:UPI|OTP|PIN|bank|wallet|refund|KYC|collect request|screen share|accessibility)[^\n\r]{0,50}", text, re.I)
                    except Exception:
                        pass
            m = re.search(r"([a-zA-Z_]+(?:\.[a-zA-Z0-9_]+){2,})", " ".join(names[:80]))
            if m: pkg = m.group(1)
    except Exception:
        strings.append("Not a valid APK/ZIP container")
    def uniq(seq, limit=30):
        seen=set(); out=[]
        for x in seq:
            x = str(x).strip()
            if not x or x in seen: continue
            seen.add(x); out.append(x)
            if len(out) >= limit: break
        return out
    permissions = uniq(permissions); urls = uniq(urls); vpas = uniq(vpas); phones = uniq(phones); strings = uniq(strings)
    bl_vpa = set(SCAM_BLACKLISTS.get("suspect_vpas", []))
    bl_phone = set(SCAM_BLACKLISTS.get("suspect_phones", []))
    bl_url = set(SCAM_BLACKLISTS.get("suspect_urls", []))
    risk = 15
    breakdown = []
    def add(rule, weight, evidence):
        nonlocal risk
        risk += weight
        breakdown.append({"rule": rule, "weight": weight, "evidence": evidence})
    if any("RECEIVE_SMS" in p or "READ_SMS" in p for p in permissions): add("SMS interception permission", 15, "READ/RECEIVE_SMS present")
    if any("BIND_ACCESSIBILITY_SERVICE" in p for p in permissions): add("Accessibility abuse surface", 20, "BIND_ACCESSIBILITY_SERVICE present")
    if any("SYSTEM_ALERT_WINDOW" in p for p in permissions): add("Overlay permission", 10, "SYSTEM_ALERT_WINDOW present")
    if any("REQUEST_INSTALL_PACKAGES" in p for p in permissions): add("Sideload/install abuse", 8, "REQUEST_INSTALL_PACKAGES present")
    matched_vpas = [v for v in vpas if v in bl_vpa]
    matched_urls = [u for u in urls if u in bl_url]
    matched_phones = [p for p in phones if p in bl_phone]
    if urls: add("Embedded URLs/domains", min(12, 4 + len(urls)), f"{len(urls)} URL(s) found")
    if vpas: add("UPI VPA indicators", min(10, 4 + len(vpas)), f"{len(vpas)} VPA-like string(s)")
    if phones: add("Phone indicators", min(6, 2 + len(phones)), f"{len(phones)} phone-like string(s)")
    if matched_vpas: add("Known scam VPA match", 20, f"{len(matched_vpas)} matched blacklist VPA(s)")
    if matched_urls: add("Known scam URL/domain match", 20, f"{len(matched_urls)} matched blacklist URL(s)")
    if matched_phones: add("Known scam phone match", 15, f"{len(matched_phones)} matched blacklist phone(s)")
    if strings: add("Suspicious keywords", min(10, len(strings)), f"{len(strings)} keyword hit(s)")
    risk = max(0, min(100, risk))
    iocs = ([{"type":"url","value":u,"source":"apk"} for u in urls[:10]] +
            [{"type":"vpa","value":v,"source":"apk"} for v in vpas[:10]] +
            [{"type":"phone","value":p,"source":"apk"} for p in phones[:10]])
    for v in matched_vpas[:10]: iocs.append({"type":"vpa","value":v,"source":"blacklist_match"})
    for u in matched_urls[:10]: iocs.append({"type":"url","value":u,"source":"blacklist_match"})
    for p in matched_phones[:10]: iocs.append({"type":"phone","value":p,"source":"blacklist_match"})
    # dedupe iocs
    seen=set(); di=[]
    for i in iocs:
        k=(i["type"],i["value"],i.get("source",""))
        if k in seen: continue
        seen.add(k); di.append(i)
    return ApkAnalyzeResponse(
        job_id="apk-" + datetime.now(timezone.utc).strftime("%H%M%S"),
        status="completed",
        sha256=sha,
        package_name=pkg,
        version=version,
        risk_score=risk,
        risk_level=risk_level(risk),
        campaign_fingerprint="cfp-" + sha[:8],
        iocs=di[:30],
        risk_breakdown=breakdown or [{"rule":"Baseline static scan","weight":15,"evidence":"No high-risk indicators extracted"}],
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
        iocs=[{"type":"vpa","value":"demo@upi"},{"type":"url","value":"https://example.test/login"}],
        risk_breakdown=[{"rule":"SMS interception","weight":15,"evidence":"READ_SMS + RECEIVE_SMS"},{"rule":"Phishing URL","weight":12,"evidence":"example.test/login"}],
    )


@app.post("/v1/analyze/apk/upload")
async def analyze_apk_upload(files: List[UploadFile] = File(...)):
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded")
    results = []
    for f in files:
        name = f.filename or "upload.apk"
        if not name.lower().endswith('.apk'):
            raise HTTPException(status_code=400, detail=f"Only .apk files allowed: {name}")
        content = await f.read()
        if len(content) > 100 * 1024 * 1024:
            raise HTTPException(status_code=400, detail=f"File too large: {name}")
        results.append(_analyze_apk_bytes(name, content).model_dump())
    return {"status":"completed","count":len(results),"results":results}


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
