# CTD Pro — CTD 数据库平台

**语言:** [English](README.md)

面向 **CTD（Customer Technology Department，客户技术部门）** 团队的全栈 Web 平台：老化试验数据全生命周期管理、报告文件、可视化看板、后台管理，以及基于结构化数据的 **AI 辅助分析**。

本仓库为 **单体多包（monorepo）** 结构，包含两个可独立部署的应用：

| 部分 | 路径 | 职责 |
|------|------|------|
| **前端** | [`ui/`](ui/) | React 单页应用（Vite）：登录、老化数据库、上传、仪表盘、报告、管理后台、AI 对话 |
| **后端** | [`server/`](server/) | FastAPI REST API、PostgreSQL、文件解析与存储、JWT 鉴权、PandasAI / 大模型集成 |

各子项目还有更细的说明：[`ui/README.md`](ui/README.md)、[`server/README.md`](server/README.md)。

---

## 功能概览

- **身份认证与权限** — 基于 JWT 的登录；前端路由保护；后端用户档案与用户组。
- **老化数据** — 管理老化申请（aging requests）与试验记录（力学性能、温度、供应商、批次等）。
- **上传与解析** — 通过后端解析服务处理 **PDF**、**Excel** 等试验与报告文件。
- **报告文件** — 在可配置的目录下上传、浏览、下载与组织报告文件。
- **数据看板** — 使用 **Recharts** 做图表与筛选视图（如温度、老化时间等维度）。
- **样品元数据** — 可配置的 **分类（category）** 与 **选项（options）**。
- **AI 助手** — 通过 **PandasAI**、**LiteLLM** 与本地 **Ollama** 模型对注册数据集做自然语言问答（代码中默认模型为 `qwen3:8b`，`llm_service.py` 中可改 `api_base` 与模型名）。
- **容器化** — 前端多阶段构建（Node → Nginx）；后端 Python 3.9 + Uvicorn 镜像。

---

## 总体架构

```mermaid
flowchart LR
  subgraph Client
    B[浏览器]
  end
  subgraph ui["ui — React + Vite"]
    R[React Router]
    C[Auth / Aging 上下文]
    A[Axios 客户端]
  end
  subgraph server["server — FastAPI"]
    API[REST 路由]
    SVC[服务层: 鉴权、文件、LLM、解析]
    DB[(PostgreSQL)]
    FS[报告/导出 文件系统]
    DS[datasets YAML — PandasAI]
  end
  subgraph Optional
    OLL[Ollama 大模型]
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

**典型请求路径：** 前端 SPA 调用 FastAPI 暴露的接口（`/user`、`/aging`、`/report`、`/sample`、`/llm` 等）。API 使用 **Pydantic** 校验入参，通过 **SQLAlchemy** 访问 PostgreSQL，并在磁盘上读写报告与导出文件。LLM 相关接口从 `server/datasets/` 加载数据集定义，再交给 PandasAI 处理。

---

## 仓库目录结构

```
CTD_pro/
├── README.md                 # 英文说明
├── README.zh-CN.md           # 本文件（中文）
├── ui/                       # 前端（Vite + React）
│   ├── src/
│   │   ├── pages/            # 登录、应用壳、Dashboard、上传、报告、管理、AI、Database/Aging
│   │   ├── components/       # 如 ProtectedRoute
│   │   ├── context/          # AuthContext、AgingDataContext、useAuth
│   │   ├── router/           # createBrowserRouter
│   │   ├── service/          # request.js — Axios 与拦截器
│   │   ├── config/           # BASE_URL、options
│   │   └── styles/           # SCSS + Tailwind 入口（index.css）
│   ├── Dockerfile
│   ├── vite.config.js        # 开发端口 3001，@ → src
│   └── package.json
└── server/                   # 后端（FastAPI）
    ├── main.py               # 应用创建、CORS、/health、uvicorn 入口
    ├── requirements.txt
    ├── Dockerfile
    ├── entrypoint.sh
    ├── datasets/ctd/         # PandasAI 数据集 schema（YAML）
    ├── app/
    │   ├── core/             # 配置 Settings、安全（JWT、密码）
    │   ├── database/         # 会话与 crud（aging、sample、user）
    │   ├── models/           # SQLAlchemy 模型
    │   ├── router/           # aging、user、report、llm、sample
    │   ├── schemas/          # Pydantic：aging、user、report、chat、sample、token
    │   └── services/         # 鉴权、目录、文件存储、解析、LLM
    └── panda_ai_setup.py     # PandasAI 相关辅助
```

---

## 技术栈

### 前端（`ui/`）

| 领域 | 技术 |
|------|------|
| 运行时 | React 18、Vite 5 |
| UI | Ant Design 5、**@ant-design/x** |
| 样式 | Sass（页面/组件 SCSS）、**Tailwind CSS 4**（`src/index.css` 中 `@import 'tailwindcss'`） |
| 路由 | React Router 6 |
| HTTP | Axios、`jwt-decode` |
| 图表 | Recharts |
| 搜索 | Fuse.js |
| 工具 | ESLint、PostCSS |

### 后端（`server/`）

| 领域 | 技术 |
|------|------|
| Web | FastAPI、Uvicorn、Starlette |
| 数据 | SQLAlchemy 2、PostgreSQL（psycopg2）、Pydantic v2 / pydantic-settings |
| 鉴权 | JWT（PyJWT）、passlib / bcrypt |
| 文件 | PyMuPDF、openpyxl、python-multipart |
| 分析 / AI | pandas、PandasAI、**pandasai-litellm**、LiteLLM、可选 OpenAI 兼容 / Ollama |
| 其他 | httpx、PyYAML、DuckDB（随 PandasAI 依赖链） |

---

## 后端 API 一览

路由在 [`server/app/router/__init__.py`](server/app/router/__init__.py) 中统一挂载：

| 前缀 | 标签 | 说明 |
|------|------|------|
| `/aging` | Aging | 老化申请与老化试验数据 |
| `/user` | User | 登录与用户管理 |
| `/report` | Report | 报告列表、上传、下载 |
| `/llm` | LLM | 针对配置数据集的自然语言分析 |
| `/sample` | Sample | 样品分类与选项 |

服务启动后可访问：

- Swagger UI：`http://<主机>:<端口>/docs`
- ReDoc：`http://<主机>:<端口>/redoc`

健康检查：`GET /health` → `{"status":"ok"}`。

---

## 数据模型（概念）

后端 README 中有完整 **ER 图**（`aging_requests` → `aging_data`，`sample_info` → `category_options`，`user_profiles` 等）。详见 [`server/README.md`](server/README.md) 中的 Mermaid 与字段说明。

**PandasAI 数据集** 的 schema 位于 [`server/datasets/ctd/`](server/datasets/ctd/)（例如 `aging-requests/schema.yaml`、`aging-data/schema.yaml`）。

---

## 配置说明

### 后端（`server/`）

- 环境变量由 [`server/app/core/config.py`](server/app/core/config.py) 中的 **`Settings`** 从 `.env`（UTF-8）加载。
- 若 `SECRET_KEY` 或 `POSTGRESQL_PASSWORD` 为空，可回退读取 **`SECRETS_DIR`** 下的文件（如 `secret_key.txt`、`db_password.txt`）。
- 常见变量名（具体值请在本地配置，勿提交密钥）：`PROJECT_VERSION`、`SERVER_IP`、`SERVER_PORT`、`SECRET_KEY`、`POSTGRESQL_*`、`REPORTS_PATH`、`SECRETS_DIR`。
- [`server/main.py`](server/main.py) 中 CORS 当前为 `allow_origins=["*"]`，生产环境建议收紧。

### 前端（`ui/`）

- API 基地址：[`ui/src/config/config.js`](ui/src/config/config.js) — 开发环境默认 `http://localhost:8001`；生产构建使用 **`/api`**（需由反向代理转发到后端）。
- Vite 开发服务器端口：**3001**（见 [`ui/vite.config.js`](ui/vite.config.js)）。

### 大模型

- [`server/app/services/llm_service.py`](server/app/services/llm_service.py) 使用 **LiteLLM** 连接 **Ollama**。请按实际环境修改 `api_base` 与模型名称。

---

## 本地开发

### 环境要求

- **Node.js** 18+（Dockerfile 使用 18.18.2）
- **Python** 3.9+
- 可访问的 **PostgreSQL**

### 后端

```bash
cd server
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
# 按 server/README.md 创建 .env
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

### 前端

```bash
cd ui
npm install
npm run dev
```

在终端输出的地址打开（默认 **localhost:3001**）。确认开发环境下 `BASE_URL` 指向你的 API（默认 `http://localhost:8001`）。

### 前端生产构建

```bash
cd ui
npm run build
npm run preview   # 可选：本地预览 dist
```

---

## Docker

- **前端：** [`ui/Dockerfile`](ui/Dockerfile) — `npm run build` 后用 **nginx:alpine** 在 **80** 端口提供静态资源。
- **后端：** [`server/Dockerfile`](server/Dockerfile) — Python 3.9 虚拟环境；构建时会复制 **`.env.production`** 为镜像内 `.env`（请按 CI/CD 实际情况调整）。

仓库根目录 **没有** 现成的 `docker-compose.yml`；子项目 README 中有 **示例** Compose 片段，可自行组合前端、后端与 PostgreSQL。

---

## 安全提示

- 勿将 **`.env`**、**`secrets/`** 内容或含真实密钥的 **`.env.production`** 提交到版本库。
- 各环境应使用独立的 `SECRET_KEY` 与数据库密码。
- 生产环境应限制 CORS 范围，并对 LLM 服务做网络隔离与访问控制。

---

## 协作与归属

部分模块保留原作者头注释（如 `server/main.py` 中的联系方式）。内部 Git 克隆地址与更细流程见 [`server/README.md`](server/README.md)、[`ui/README.md`](ui/README.md)。

---

## 许可证

仓库根目录未统一声明许可证；对内或对外分发请遵循所在组织的合规要求。
