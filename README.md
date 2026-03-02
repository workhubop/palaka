# Palaka Fermentation — Web Application

AI-driven sake fermentation prediction platform. Bidirectional ML model interface with user auth, data upload, and feedback.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Material UI v5 |
| Backend | FastAPI, SQLAlchemy, SQLite (swap for Postgres in prod) |
| Auth | JWT (python-jose), bcrypt |
| Containerization | Docker + Docker Compose |

---

## Project Structure

```
palaka/
├── backend/
│   ├── main.py               # FastAPI app entry
│   ├── models/
│   │   └── database.py       # SQLAlchemy models + DB setup
│   ├── routers/
│   │   ├── auth.py           # Register, login, /me
│   │   ├── model.py          # Forward + inverse predictions
│   │   ├── upload.py         # File upload portal
│   │   └── feedback.py       # Feedback submission
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/index.js      # Axios API client
│   │   ├── context/AuthContext.js
│   │   ├── components/Navbar.js
│   │   └── pages/
│   │       ├── Home.js
│   │       ├── Login.js
│   │       ├── Register.js
│   │       ├── Model.js      # Bidirectional prediction UI
│   │       ├── Upload.js
│   │       └── Feedback.js
│   └── Dockerfile
└── docker-compose.yml
```

---

## Quick Start

### Option A: Docker Compose (recommended)
```bash
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Option B: Local Dev

**Backend**
```bash
cd backend
pip install -r requirements.txt
python -c "from models.database import init_db; init_db()"
uvicorn main:app --reload --port 8000
```

**Frontend**
```bash
cd frontend
npm install
npm start
```

---

## Integrating Your ML Model

The prediction logic lives in `backend/routers/model.py`. Replace the stub functions:

```python
def run_forward_model(data: ForwardInput) -> dict:
    # TODO: load your model and run inference
    # return dict of predicted outputs

def run_inverse_model(data: InverseInput) -> dict:
    # TODO: load your model and run inference
    # return dict of recommended parameters
```

The input/output schemas (`ForwardInput`, `InverseInput`) are Pydantic models — update field names and types to match your model's interface.

---

## Production Checklist

- [ ] Replace `SECRET_KEY` with a strong random value in env
- [ ] Swap SQLite for PostgreSQL (`DATABASE_URL=postgresql://...`)
- [ ] Add HTTPS / reverse proxy (nginx or Caddy)
- [ ] Set `allow_origins` in CORS to your actual domain
- [ ] Add rate limiting to prediction endpoints
- [ ] Set up file storage (S3 or similar) for uploads at scale

---

## API Reference

Full interactive docs at `http://localhost:8000/docs` (Swagger UI).

Key endpoints:
- `POST /api/auth/register` — create account
- `POST /api/auth/login` — get JWT token
- `POST /api/model/predict/forward` — forward prediction
- `POST /api/model/predict/inverse` — inverse prediction
- `POST /api/upload/` — upload file (auth required)
- `GET /api/upload/my-uploads` — list uploads (auth required)
- `POST /api/feedback/` — submit feedback (open)
