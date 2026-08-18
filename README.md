# 🧅 OnionGuard-X
### Autonomous Post-Harvest Decision Intelligence Platform

> **"Don't just store. Understand the future. Optimize the decision."**

[![Phase](https://img.shields.io/badge/Phase-1%20Foundation-orange)]()
[![Stack](https://img.shields.io/badge/Stack-FastAPI%20%7C%20React%20%7C%20PostgreSQL-blue)]()
[![License](https://img.shields.io/badge/License-MIT-green)]()

---

## Problem

India loses **25–30% of onion production** post-harvest — not from bad farming,
but from poor storage decisions. Farmers and traders lack real-time insight into:

- What is happening inside the storage facility?
- Which batch is deteriorating and why?
- Should this batch be sold now or held for better prices?
- Will prices rise or fall in the next 7–14 days?
- Is it worth intervening? What will the intervention cost vs. gain?

## Solution

OnionGuard-X is a **closed-loop decision intelligence system** that jointly reasons about:

| Dimension | What it tracks |
|-----------|---------------|
| Storage | Temperature, humidity, airflow, moisture, CO₂ |
| Biology | Onion health index, deterioration rate, shelf-life |
| Prediction | Spoilage risk (XGBoost), future state forecast |
| Market | Price history, supply levels, weather impact, forecast |
| Economics | Expected sell value vs hold value vs intervention value |
| Decision | Sell / Hold / Partial Sell / Intervene at batch level |
| Verification | Predicted vs actual — closed feedback loop |

---

## Architecture (Phase 1)

```
React Frontend (port 3000)
       ↕ HTTP + WebSocket
FastAPI Backend (port 8000)
       ↕ SQLAlchemy async
PostgreSQL (port 5432)
```

Full architecture across 57 phases:
[docs/architecture.md](docs/architecture.md)

---

## Quick Start

### Prerequisites
- Docker Desktop (running)
- Git

### 1. Clone

```bash
git clone https://github.com/yourusername/onionguard-x.git
cd onionguard-x
```

### 2. Start everything

```bash
docker compose up --build
```

### 3. Access

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| Health | http://localhost:8000/api/v1/health |

---

## Tech Stack

**Frontend:** React 18 · TypeScript · Tailwind CSS · Recharts · Vite

**Backend:** FastAPI · Pydantic v2 · SQLAlchemy 2.0 (async) · Alembic

**Database:** PostgreSQL 16

**ML:** XGBoost · scikit-learn · pandas · numpy

**Infrastructure:** Docker · Docker Compose

---

## Development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
# Set DATABASE_URL in .env
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Testing

```bash
# Backend
cd onionguard-x
pip install -r backend/requirements.txt pytest-anyio
pytest tests/ -v

# Frontend
cd frontend
npm test
```

---

## Build Phases

| Phase | Module | Status |
|-------|--------|--------|
| 1 | Foundation (this) | ✅ Complete |
| 2 | Database Schema | 🔜 Next |
| 3 | Sensor Simulator | ⏳ Pending |
| 4 | Hardware Abstraction | ⏳ Pending |
| 5 | Physical Digital Twin | ⏳ Pending |
| 6 | Batch Digital Twin | ⏳ Pending |
| 7-8 | Data Validation + Sensor Reliability | ⏳ Pending |
| 9-10 | Health Engine + ML Risk Model | ⏳ Pending |
| 11-14 | XAI + Anomaly + Forecast + Vision | ⏳ Pending |
| 15-19 | Market Engine + Fusion | ⏳ Pending |
| 20-26 | Simulation + Economics + Decision | ⏳ Pending |
| 27-35 | Actuators + Closed Loop + API + WS | ⏳ Pending |
| 36-44 | Full Frontend Dashboard | ⏳ Pending |
| 45-57 | Testing + Docs + Docker + Demo | ⏳ Pending |

---

## Transparency — Data Sources

| Component | Type |
|-----------|------|
| Sensors | **SIMULATED** |
| Actuators | **SIMULATED** |
| Market data | **SIMULATED** |
| Weather | **SIMULATED** |
| ML models | **SYNTHETIC PROTOTYPE** |
| Economic calculations | **Real math on supplied inputs** |
| Decision engine | **Real deterministic logic** |
| Verification | **Real closed-loop on simulated env** |

---

## License

MIT

---

*Built for Smart India Hackathon · College Portfolio · Technical Demonstration*
