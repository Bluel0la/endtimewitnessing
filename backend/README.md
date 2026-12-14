# GideonWrites API

FastAPI + SQLAlchemy backend for **GideonWrites**.

## Local Development

```bash
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Deploying on Pxxl

- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/health`

### Required Environment Variables

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection URL (can include `[YOUR-PASSWORD]` placeholder if `DATABASE_PASSWORD` is also set) |
| `DATABASE_PASSWORD` | Optional; substituted automatically into `[YOUR-PASSWORD]` in `DATABASE_URL` |
| `DB_SCHEMA` | PostgreSQL schema name (defaults to `gideonwrites` so tables stay isolated on shared databases) |
| `API_KEY` | Strong secret key required to unlock `/admin` |
| `CORS_ORIGINS` | Comma-separated allowed frontend URLs (e.g. `https://gideonwrites.netlify.app,http://localhost:3000`) |
