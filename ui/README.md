# CTD Database Frontend

## Project Overview

💡 This project is the web-based frontend application that allows users to visualize and analyze data for the CTD (Customer Technology Department) team. It provides an intuitive user interface for data management, reporting, and AI-powered data analysis.

## Technology Stack

- [React](https://reactjs.org/)
- [Ant Design](https://ant.design/)
- [Vite](https://vitejs.dev/)
- [React Router](https://reactrouter.com/)
- [Axios](https://axios-http.com/)
- [Sass](https://sass-lang.com/)
- [Recharts](https://recharts.org/)
- [Docker](https://www.docker.com/)

## Architecture

```mermaid
graph TD
    A[User Browser] --> B[React Application]
    B --> C[Authentication Module]
    B --> D[Data Management Module]
    B --> E[Reporting Module]
    B --> F[AI Chatbot Module]
    B --> G[Administration Module]
    C --> H[Auth API]
    D --> I[Aging Data API]
    E --> J[Report API]
    F --> K[LLM API]
    G --> L[User Management API]

    subgraph Frontend
        B
        C
        D
        E
        F
        G
    end

    subgraph Backend_APIs
        H
        I
        J
        K
        L
    end

    style A fill:#4CAF50,stroke:#388E3C
    style B fill:#2196F3,stroke:#0D47A1
    style H fill:#FF9800,stroke:#E65100
    style I fill:#FF9800,stroke:#E65100
    style J fill:#FF9800,stroke:#E65100
    style K fill:#FF9800,stroke:#E65100
    style L fill:#FF9800,stroke:#E65100
```

## Project Structure

```
frontend/
├── public/                 # Static assets
├── src/                    # Source code
│   ├── assets/            # Images and SVG files
│   ├── components/        # Reusable React components
│   ├── config/            # Configuration files
│   ├── context/           # React context providers
│   ├── pages/             # Page components
│   ├── router/            # Routing configuration
│   ├── service/           # API service layer
│   └── styles/            # SCSS stylesheets
├── Dockerfile             # Docker configuration
├── index.html             # HTML entry point
├── package.json           # NPM dependencies and scripts
├── vite.config.js         # Vite configuration
└── README.md              # Project documentation
```

## Key Components

### 1. Pages

- **Login.jsx**: User authentication page
- **App.jsx**: Main application layout with navigation
- **Dashboard.jsx**: Data visualization and analytics dashboard
- **Upload.jsx**: Data upload and management interface
- **Database/Aging.jsx**: Aging data management and viewing
- **Reports.jsx**: Report file browsing and management
- **AIChatbot.jsx**: AI-powered data analysis chat interface
- **Admin.jsx**: Administrative functions and user management

### 2. Components

- **ProtectedRoute.jsx**: Route protection for authenticated users
- Various Ant Design components customized for the application

### 3. Context

- **AuthContext.jsx**: Authentication state management
- **AgingDataContext.jsx**: Aging data state management

### 4. Services

- **request.js**: HTTP client for API communication

### 5. Configuration

- **config.js**: API endpoint and application configuration
- **options.js**: Select options and dropdown data

## Installation

### Prerequisites

- Node.js 16+
- npm or yarn

### 1. Clone the repository

```bash
git clone https://gitlab.syensqo.com/solvay-anr/project/asia/ctd-database-project/ui.git
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Update the API base URL in `src/config/config.js`:

```javascript
export const BASE_URL = 'http://localhost:8001'; // Change to your backend URL
```

### 4. Run the development server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Build for Production

### Create a production build

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## Docker Deployment

### Build and run with Docker

```bash
docker build -t ctd-frontend .
docker run -p 80:80 ctd-frontend
```

### Docker Compose (recommended)

Create a `docker-compose.yml` file with the following content:

```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - '80:80'
    depends_on:
      - backend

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

## Key Features

### 1. User Authentication

- Secure login with JWT token management
- Session persistence
- Role-based access control

### 2. Data Management

- Upload and manage aging test data
- Multi-file upload for different test types (tensile, flexural, impact)
- Data validation and error handling

### 3. Data Visualization

- Interactive charts and graphs
- Filterable dashboard with temperature and aging time views
- Real-time data updates

### 4. Reporting

- File browsing and organization
- Download and upload capabilities
- File search functionality

### 5. AI-Powered Analysis

- Natural language querying of database
- Interactive chat interface with AI assistant
- Data insights and visualization through conversation

### 6. Administration

- User management (create/delete users)
- Sample category and option management
- System configuration

## UI Components

### 1. Navigation

- Sidebar navigation with collapsible menu
- Responsive design for different screen sizes
- Breadcrumb navigation

### 2. Forms

- Comprehensive data upload forms
- Form validation and error handling
- Draft saving functionality

### 3. Data Display

- Tables with sorting and filtering capabilities
- Expandable rows for detailed information
- Editable cells for data modification

### 4. Charts

- Line charts for trend analysis
- Bar charts for comparative data
- Custom tooltips and legends

### 5. File Management

- Tree view for directory structure
- File icons based on file type
- Drag and drop upload capabilities

## Development Guidelines

### Code Structure

- Follow component-based architecture
- Use functional components with hooks
- Maintain consistent naming conventions
- Implement proper error handling

### Styling

- Use SCSS for styling
- Follow BEM methodology for class naming
- Utilize Ant Design components for consistency
- Implement responsive design principles

### State Management

- Use React Context for global state
- Implement proper state update patterns
- Manage loading and error states appropriately

### API Integration

- Centralize API calls in service layer
- Handle HTTP status codes appropriately
- Implement proper error messaging

## Deployment

### Production Build

1. Update the `BASE_URL` in `src/config/config.js` to point to your production backend
2. Run `npm run build` to create the production build
3. Deploy the contents of the `dist` folder to your web server

### Environment-Specific Configuration

Create environment-specific configuration files for different deployment environments (development, staging, production).
