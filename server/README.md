# CTD Database Backend

## Project Overview

💡 This project is a web-based backend application that provides data management and analysis capabilities for the CTD (Customer Technology Department) team. It offers RESTful APIs for managing aging test data, user authentication, report generation, and AI-powered data analysis.

## Technology Stack

- [Python](https://www.python.org/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [PostgreSQL](https://www.postgresql.org/)
- [SQLAlchemy](https://www.sqlalchemy.org/)
- [Pydantic](https://pydantic-docs.helpmanual.io/)
- [JWT](https://jwt.io/)
- [Docker](https://www.docker.com/)

## Architecture

```mermaid
graph TD
    A[Frontend] --> B[FastAPI Server]
    B --> C[Authentication Service]
    B --> D[Database Service]
    B --> E[File Storage Service]
    B --> F[LLM Service]
    C --> G[Security Module]
    D --> H[PostgreSQL Database]
    E --> I[Report Files]
    F --> J[PandasAI]
    J --> K[Ollama/qwen3:8b]

    subgraph Backend
        B
        C
        D
        E
        F
        G
        H
        I
        J
        K
    end

    style A fill:#4CAF50,stroke:#388E3C
    style B fill:#2196F3,stroke:#0D47A1
    style H fill:#FF9800,stroke:#E65100
    style I fill:#9C27B0,stroke:#4A148C
    style K fill:#F44336,stroke:#B71C1C
```

## Project Structure

```
backend/
├── app/                    # Main application package
│   ├── core/              # Core configurations and security
│   ├── database/          # Database models and CRUD operations
│   │   └── crud/          # CRUD operations for each model
│   ├── models/            # SQLAlchemy database models
│   ├── router/            # API route definitions
│   ├── schemas/           # Pydantic data schemas
│   └── services/          # Business logic services
├── datasets/              # Dataset configurations
├── exports/               # Exported data and reports
├── secrets/               # Sensitive configuration files
├── Dockerfile             # Docker configuration
├── entrypoint.sh          # Docker entrypoint script
├── main.py                # Application entry point
├── requirements.txt       # Python dependencies
└── panda_ai_setup.py      # PandasAI dataset configuration
```

## Key Components

### 1. Core Module

- **config.py**: Application configuration management
- **security.py**: Authentication and password security utilities

### 2. Database Module

- **db.py**: Database connection and session management
- **models/**: SQLAlchemy data models
  - `aging.py`: Aging request and data models
  - `sample.py`: Sample information models
  - `user.py`: User profile models
- **crud/**: Database operations
  - `aging.py`: Aging data CRUD operations
  - `sample.py`: Sample information CRUD operations
  - `user.py`: User management CRUD operations

### 3. Router Module (API Endpoints)

- **aging.py**: Aging data management APIs
- **user.py**: User authentication and management APIs
- **report.py**: Report file management APIs
- **llm.py**: AI chatbot APIs
- **sample.py**: Sample category management APIs

### 4. Schemas Module (Data Validation)

- **aging.py**: Aging data validation schemas
- **user.py**: User data validation schemas
- **report.py**: Report data validation schemas
- **chat.py**: Chat request validation schemas
- **sample.py**: Sample information validation schemas
- **token.py**: JWT token validation schemas

### 5. Services Module

- **auth_service.py**: User authentication logic
- **directory_service.py**: File directory management
- **file_parser_service.py**: PDF and Excel file parsing
- **file_storage_service.py**: File upload and storage
- **llm_service.py**: AI-powered data analysis with PandasAI

## Installation

### Prerequisites

- Python 3.9+
- PostgreSQL database
- Docker (optional, for containerization)

### 1. Clone the repository

```bash
git clone https://gitlab.syensqo.com/solvay-anr/project/asia/ctd-database-project/server.git
cd backend
```

### 2. Create virtual environment

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the root directory with the following variables:

```env
PROJECT_VERSION=1.0.0
SERVER_IP=localhost
SERVER_PORT=8001
SECRET_KEY=your-secret-key
POSTGRESQL_USERNAME=your-db-username
POSTGRESQL_PASSWORD=your-db-password
POSTGRESQL_HOST=localhost
POSTGRESQL_DB=your-db-name
REPORTS_PATH=./reports
SECRETS_DIR=./secrets
```

### 5. Set up database

1. Create a PostgreSQL database
2. Update the database connection details in the `.env` file
3. Run the application to create tables automatically

### 6. Run the development server

```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8001`

## Docker Deployment

### Build and run with Docker

```bash
docker build -t ctd-backend .
docker run -p 8001:8001 ctd-backend
```

### Docker Compose (recommended)

Create a `docker-compose.yml` file with the following content:

```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - '8001:8001'
    environment:
      - SERVER_IP=0.0.0.0
      - POSTGRESQL_HOST=database
    depends_on:
      - database
    volumes:
      - ./backend/reports:/backend/reports

  database:
    image: postgres:13
    environment:
      POSTGRES_USER: your-db-username
      POSTGRES_PASSWORD: your-db-password
      POSTGRES_DB: your-db-name
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - '5432:5432'

volumes:
  postgres_data:
```

Then run:

```bash
docker-compose up -d
```

## API Documentation

Once the server is running, you can access the API documentation at:

- Swagger UI: `http://localhost:8001/docs`
- ReDoc: `http://localhost:8001/redoc`

## Key Features

### 1. User Management

- User registration and authentication
- Role-based access control
- JWT token management

### 2. Aging Data Management

- Create and manage aging requests
- Upload and parse test reports (PDF/Excel)
- Store and retrieve aging test data
- Update and delete aging data

### 3. File Management

- Upload and download test reports
- Organize files in a hierarchical structure
- Delete files and directories

### 4. AI-Powered Analysis

- Natural language querying of database
- Integration with PandasAI and qwen3:8b model
- Data visualization through chat interface

### 5. Sample Information Management

- Dynamic category and option management
- Flexible sample information configuration

## Database Schema

```mermaid
erDiagram
    aging_requests ||--o{ aging_data : contains
    sample_info ||--o{ category_options : has

    aging_requests {
        int id PK
        string sample_grade
        timestamp last_updated
    }

    aging_data {
        int id PK
        string sampling_time
        timestamp test_date
        string aging_type
        string fluid_grade
        string sample_type
        string lot_number
        string test_id
        string supplier
        int temperature
        string additional_details
        int grade_id FK
        float tensile_modulus_mean
        float tensile_modulus_std
        float tensile_stress_break_mean
        float tensile_stress_break_std
        float tensile_strain_break_mean
        float tensile_strain_break_std
        float tensile_stress_yield_mean
        float tensile_stress_yield_std
        float tensile_strain_yield_mean
        float tensile_strain_yield_std
        float charpy_notched_mean
        float charpy_notched_std
        float charpy_unnotched_mean
        float charpy_unnotched_std
        float izod_notched_mean
        float izod_notched_std
        float izod_unnotched_mean
        float izod_unnotched_std
        float flexural_modulus_mean
        float flexural_modulus_std
        float flexural_stress_break_mean
        float flexural_stress_break_std
        float flexural_strain_break_mean
        float flexural_strain_break_std
    }

    sample_info {
        int id PK
        string category
    }

    category_options {
        int id PK
        int category_id FK
        string value
        string label
    }

    user_profiles {
        int user_id PK
        string username
        string hashed_password
        string user_group
    }
```
