# AI Corporate Gifting Platform

A starter MVP for corporate gift discovery, hamper building, quotation generation, and ML-based recommendations.

## Architecture
- `frontend/` — React + Vite UI
- `backend/` — Express REST API, sample product catalogue, quotation calculation
- `ai-engine/` — FastAPI recommendation service using scikit-learn

## Build-first workflow
The source files and dependency manifests are included. No libraries have been installed.
Install dependencies only after reviewing the project:
1. Backend: `cd backend && npm install`
2. Frontend: `cd frontend && npm install`
3. ML service: create a Python 3.12 venv in `ai-engine`, then `pip install -r requirements.txt`

See each folder README for run commands.
