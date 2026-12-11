from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import Optional
import json
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="Corporate Gifting Recommendation Engine", version="1.0.0")
DATA = Path(__file__).resolve().parents[1] / "backend" / "data" / "products.json"
PRODUCTS = json.loads(DATA.read_text(encoding="utf-8"))

class RecommendRequest(BaseModel):
    budget: float = Field(gt=0)
    occasion: str = "welcome"
    quantity: int = Field(default=1, ge=1)
    eco_preference: bool = True
    keywords: Optional[str] = ""

@app.get("/health")
def health():
    return {"status": "ok", "service": "ml-recommendation-engine"}

@app.post("/recommend")
def recommend(payload: RecommendRequest):
    docs = [f"{p['name']} {p['category']} {p['description']} {' '.join(p['occasion'])}" for p in PRODUCTS]
    vectorizer = TfidfVectorizer(stop_words="english")
    matrix = vectorizer.fit_transform(docs + [f"{payload.occasion} {payload.keywords or ''}"])
    similarities = cosine_similarity(matrix[-1], matrix[:-1]).flatten()
    ranked = []
    for idx, product in enumerate(PRODUCTS):
        if product["price"] > payload.budget:
            continue
        if payload.occasion not in product["occasion"]:
            continue
        eco_bonus = product["ecoScore"] / 100 if payload.eco_preference else 0
        score = float(similarities[idx]) + eco_bonus * 0.35
        ranked.append({**product, "score": round(score, 4), "estimatedBulkCost": product["price"] * payload.quantity})
    ranked.sort(key=lambda x: x["score"], reverse=True)
    return {"recommendations": ranked[:10], "count": len(ranked),
            "message": "Ranked using text similarity, occasion fit, budget filtering and eco-score."}
