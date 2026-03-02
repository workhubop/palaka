from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Literal
import json

router = APIRouter()

# --- Schemas ---

class ForwardInput(BaseModel):
    """Forward: predict output from fermentation parameters"""
    mode: Literal["forward"] = "forward"
    temperature_c: float = Field(..., ge=0, le=40, description="Fermentation temperature (°C)")
    koji_ratio: float = Field(..., ge=0.1, le=0.9, description="Koji rice ratio (0.1–0.9)")
    water_ratio: float = Field(..., ge=1.0, le=3.0, description="Water-to-rice ratio")
    fermentation_days: int = Field(..., ge=1, le=90, description="Fermentation duration (days)")
    yeast_strain: str = Field(..., description="Yeast strain identifier")
    initial_brix: float = Field(..., ge=0, le=40, description="Initial Brix sugar content")

class InverseInput(BaseModel):
    """Inverse: predict parameters to achieve target outputs"""
    mode: Literal["inverse"] = "inverse"
    target_alcohol_pct: float = Field(..., ge=0, le=25, description="Target alcohol % ABV")
    target_amino_acids: float = Field(..., ge=0, le=500, description="Target amino acid content (mg/L)")
    target_acidity: float = Field(..., ge=0, le=10, description="Target acidity (g/L)")

class PredictionResponse(BaseModel):
    mode: str
    inputs: dict
    predictions: dict
    confidence: Optional[float] = None
    notes: Optional[str] = None

# --- Stub ML logic (replace with real model calls) ---

def run_forward_model(data: ForwardInput) -> dict:
    """Stub: replace with actual ML model inference"""
    # Simulated outputs based on rough fermentation science
    base_alcohol = (data.initial_brix * 0.55) * (data.fermentation_days / 30) * (1 - abs(data.temperature_c - 15) / 30)
    amino_acids = data.koji_ratio * 300 + data.fermentation_days * 2
    acidity = 2.5 + (data.temperature_c - 10) * 0.05
    return {
        "alcohol_pct": round(min(base_alcohol, 22), 2),
        "amino_acid_content_mg_L": round(min(amino_acids, 500), 1),
        "acidity_g_L": round(acidity, 2),
        "estimated_nihonshu_degree": round((1.443 * (data.initial_brix - 4) - base_alcohol * 1.2), 1),
        "predicted_flavor_profile": "Umami-forward, medium body" if data.koji_ratio > 0.5 else "Light, crisp"
    }

def run_inverse_model(data: InverseInput) -> dict:
    """Stub: replace with actual ML model inference"""
    # Simulated inverse predictions
    recommended_initial_brix = data.target_alcohol_pct / 0.55 * 1.1
    recommended_koji_ratio = min(0.9, data.target_amino_acids / 350)
    recommended_temp = 15 + (data.target_acidity - 2.5) / 0.05
    return {
        "recommended_temperature_c": round(min(max(recommended_temp, 5), 30), 1),
        "recommended_koji_ratio": round(min(max(recommended_koji_ratio, 0.1), 0.9), 2),
        "recommended_initial_brix": round(min(recommended_initial_brix, 38), 1),
        "recommended_fermentation_days": int(min(90, data.target_alcohol_pct / 0.55 * 6)),
        "recommended_water_ratio": round(1.5 + (1 - recommended_koji_ratio) * 0.8, 2)
    }

# --- Endpoints ---

@router.post("/predict/forward", response_model=PredictionResponse)
def predict_forward(data: ForwardInput):
    try:
        result = run_forward_model(data)
        return PredictionResponse(
            mode="forward",
            inputs=data.dict(),
            predictions=result,
            confidence=0.87,
            notes="Predictions are model estimates. Actual results depend on environmental variables."
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict/inverse", response_model=PredictionResponse)
def predict_inverse(data: InverseInput):
    try:
        result = run_inverse_model(data)
        return PredictionResponse(
            mode="inverse",
            inputs=data.dict(),
            predictions=result,
            confidence=0.82,
            notes="Recommended parameters are starting points. Fine-tune based on local conditions."
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
