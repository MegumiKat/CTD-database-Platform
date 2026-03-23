# CTD Pro — CTD Database Platform

**Languages:** [中文版](README.zh-CN.md)

A full-stack web platform for the **CTD (Customer Technology Department)** team: aging test data lifecycle management, report files, dashboards, administration, and optional **AI-assisted** analytics over structured datasets.

This repository is a **monorepo** with two deployable applications:

| Part | Path | Role |
|------|------|------|
| **Frontend** | [`ui/`](ui/) | React SPA (Vite): login, aging DB, upload, dashboard, reports, admin, AI chat |
| **Backend** | [`server/`](server/) | FastAPI REST API, PostgreSQL, file parsing/storage, JWT auth, PandasAI / LLM integration |

Component-level docs also live in [`ui/README.md`](ui/README.md) and [`server/README.md`](server/README.md).

---

## Features

- **Authentication & authorization** — JWT-based login; protected routes on the frontend; user profiles and groups on the backend.
- **Aging data** — Create and manage aging requests; store and query aging test records (mechanical properties, temperatures, suppliers, lots, etc.).
- **Uploads & parsing** — Ingest test data from **PDF** and **Excel** via backend parsers (`file_parser_service`).
- **Reports** — Upload, browse, download, and organize report files under a configurable reports directory.
- **Dashboard** — Charts and filtered views (e.g. temperature / aging time) using **Recharts**.
- **Sample metadata** — Dynamic **categories** and **options** for sample-related fields.
- **AI assistant** — Natural-language Q&A over registered datasets using **PandasAI**, **LiteLLM**, and a local **Ollama** model (default in code: `qwen3:8b`; endpoint is configurable in `llm_service.py`).
- **Docker** — Production-oriented images for UI (multi-stage Node → Nginx) and API (Python 3.9 + Uvicorn).

---

## High-level architecture

```mermaid
flowchart LR
  subgraph Client
    B[Browser]
  end
  subgraph ui["ui — React + Vite"]
    R[React Router]
    C[Auth / Aging contexts]
    A[Axios API client]
  end
  subgraph server["server — FastAPI"]
    API[REST routers]
    SVC[Services: auth, files, LLM, parsers]
    DB[(PostgreSQL)]
    FS[Reports / exports filesystem]
    DS[datasets YAML — PandasAI]
  end
  subgraph Optional
    OLL[Ollama LLM]
  end
  B --> ui
  R --> A
  A -->|HTTP JSON| API
  API --> SVC
  SVC --> DB
  SVC --> FS
  SVC --> DS
  SVC -->|LiteLLM| OLL
```

**Request flow (typical):** the SPA calls the FastAPI base URL (`/user`, `/aging`, `/report`, `/sample`, `/llm`, etc.). The API validates input with **Pydantic**, runs **SQLAlchemy** CRUD against PostgreSQL, and serves or stores files on disk. LLM routes load dataset definitions from `server/datasets/` and delegate to PandasAI.

---

## Repository layout

```
CTD_pro/
├── README.md                 # This file (English)
├── README.zh-CN.md           # Chinese README
├── ui/                       # Frontend (Vite + React)
│   ├── src/
│   │   ├── pages/            # Login, App shell, Dashboard, Upload, Reports, Admin, AIChatbot, Database/Aging
│   │   ├── components/       # e.g. ProtectedRoute
│   │   ├── context/          # AuthContext, AgingDataContext, useAuth
│   │   ├── router/           # createBrowserRouter config
│   │   ├── service/          # request.js — Axios instance & interceptors
│   │   ├── config/           # BASE_URL, options
│   │   └── styles/           # SCSS + Tailwind entry (index.css)
│   ├── Dockerfile
│   ├── vite.config.js        # dev server port 3001, @ alias → src
│   └── package.json
└── server/                   # Backend (FastAPI)
    ├── main.py               # App factory, CORS, /health, uvicorn entry
    ├── requirements.txt
    ├── Dockerfile
    ├── entrypoint.sh
    ├── datasets/ctd/         # PandasAI dataset schemas (YAML)
    ├── app/
    │   ├── core/             # Settings, security (JWT, passwords)
    │   ├── database/         # db session + crud (aging, sample, user)
    │   ├── models/           # SQLAlchemy models
    │   ├── router/           # aging, user, report, llm, sample
    │   ├── schemas/          # Pydantic: aging, user, report, chat, sample, token
    │   └── services/         # auth, directory, file storage, parsers, llm
    └── panda_ai_setup.py     # PandasAI-related setup helpers
```

---

## Technology stack

### Frontend (`ui/`)

| Area | Technology |
|------|------------|
| Runtime | React 18, Vite 5 |
| UI | Ant Design 5, **@ant-design/x** |
| Styling | Sass (page/component SCSS), **Tailwind CSS 4** (`@import 'tailwindcss'` in `src/index.css`) |
| Routing | React Router 6 |
| HTTP | Axios, `jwt-decode` |
| Charts | Recharts |
| Search | Fuse.js |
| Tooling | ESLint, PostCSS |

### Backend (`server/`)

| Area | Technology |
|------|------------|
| Framework | FastAPI, Uvicorn, Starlette |
| Data | SQLAlchemy 2, PostgreSQL (`psycopg2`), Pydantic v2 / pydantic-settings |
| Auth | JWT (PyJWT), passlib / bcrypt |
| Files | PyMuPDF, openpyxl, python-multipart |
| Analytics / AI | pandas, PandasAI, **pandasai-litellm**, LiteLLM, optional OpenAI-compatible / Ollama |
| Other | httpx, PyYAML, DuckDB (via PandasAI stack) |

---

## API surface (backend)

Routers are mounted under a shared `APIRouter` in [`server/app/router/__init__.py`](server/app/router/__init__.py):

| Prefix | Tag | Purpose |
|--------|-----|---------|
| `/aging` | Aging | Aging requests and aging test data |
| `/user` | User | Authentication and user management |
| `/report` | Report | Report file listing, upload, download |
| `/llm` | LLM | Chat / analytics over configured datasets |
| `/sample` | Sample | Sample categories and options |

Interactive docs (when the server is running):

- Swagger UI: `http://<host>:<port>/docs`
- ReDoc: `http://<host>:<port>/redoc`

Health check: `GET /health` → `{"status":"ok"}`.

---

## Data model (conceptual)

The backend README includes a detailed **ER diagram** (`aging_requests` → `aging_data`, `sample_info` → `category_options`, `user_profiles`). See [`server/README.md`](server/README.md) for the full Mermaid ER block and field list.

**PandasAI datasets** are described under [`server/datasets/ctd/`](server/datasets/ctd/) (e.g. `aging-requests/schema.yaml`, `aging-data/schema.yaml`).

---

## Configuration

### Backend (`server/`)

- Environment variables are loaded via **`Settings`** in [`server/app/core/config.py`](server/app/core/config.py) from `.env` (UTF-8).
- If `SECRET_KEY` or `POSTGRESQL_PASSWORD` are empty, the app can fall back to files under **`SECRETS_DIR`** (e.g. `secret_key.txt`, `db_password.txt`).
- Typical variables (names only — set real values locally; do not commit secrets):

  `PROJECT_VERSION`, `SERVER_IP`, `SERVER_PORT`, `SECRET_KEY`, `POSTGRESQL_*`, `REPORTS_PATH`, `SECRETS_DIR`

- **CORS** is currently permissive (`allow_origins=["*"]`) in [`server/main.py`](server/main.py); tighten for production if needed.

### Frontend (`ui/`)

- API base URL: [`ui/src/config/config.js`](ui/src/config/config.js) — development uses `http://localhost:8001`; production build uses **`/api`** (expects a reverse proxy to the backend).
- Vite dev server: **port 3001** ([`ui/vite.config.js`](ui/vite.config.js)).

### LLM

- [`server/app/services/llm_service.py`](server/app/services/llm_service.py) configures **LiteLLM** with an **Ollama** chat model. Replace `api_base` and model name to match your infrastructure.

---

## Local development

### Prerequisites

- **Node.js** 18+ (Dockerfile uses 18.18.2)
- **Python** 3.9+
- **PostgreSQL** reachable from the machine running the API

### Backend

```bash
cd server
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
# Create .env with your DB and paths (see server/README.md)
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

### Frontend

```bash
cd ui
npm install
npm run dev
```

Open the URL printed by Vite (configured for **localhost:3001**). Ensure `BASE_URL` in dev points at your API (default `http://localhost:8001`).

### Production build (frontend)

```bash
cd ui
npm run build
npm run preview   # optional local check of dist/
```

---

## Docker

- **UI:** [`ui/Dockerfile`](ui/Dockerfile) — build stage with `npm run build`, then **nginx:alpine** serving `dist` on port **80**.
- **API:** [`server/Dockerfile`](server/Dockerfile) — Python 3.9 venv, copies `app/`, `main.py`, and expects **`.env.production`** copied to `.env` in the image build context (adjust for your pipeline).

There is **no** root-level `docker-compose.yml` in this workspace; the component READMEs contain **example** Compose snippets you can adapt to wire **frontend + backend + postgres**.

---

## Security notes

- Never commit **`.env`**, **`secrets/`** contents, or production **`.env.production`** with real credentials.
- Rotate `SECRET_KEY` and database passwords for each environment.
- Restrict CORS and LLM network access in production deployments.

---

## Contributing & ownership

Application modules retain their original headers (e.g. author contact in `server/main.py`). For Syensqo-internal clone URLs and extended procedures, refer to [`server/README.md`](server/README.md) and [`ui/README.md`](ui/README.md).

---

## License

License terms are not specified at the repository root; follow your organization’s policy for internal or open distribution.
