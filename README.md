# TransitOps

**Smart Transport Operations Platform** — a full-stack application for fleet, driver, trip, maintenance, and fuel management. Built for the Odoo Hackathon.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React, Vite, Tailwind CSS, shadcn/ui, React Router DOM, Axios, Recharts, Lucide React |
| **Backend** | Flask, Flask-SQLAlchemy, Flask-JWT-Extended, Flask-CORS |
| **Database** | MySQL |

## Project Structure

```
TransitOps/
├── docs/              # Project documentation
├── backend/           # Flask API
│   ├── app/           # Application package
│   └── run.py         # Entry point
├── frontend/          # React SPA
│   └── src/           # Source code
├── .env.example       # Environment variable template
└── README.md
```

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- **MySQL** 8+

## Getting Started

### 1. Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your database credentials and secret keys.

### 2. Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
python run.py
```

The API runs at `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Available Scripts

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run Oxlint |

### Backend

| Command | Description |
|---------|-------------|
| `python run.py` | Start Flask development server |

## Adding shadcn/ui Components

From the `frontend` directory:

```bash
npx shadcn@latest add button
```

## Documentation

- [Requirements](docs/requirements.md)
- [API Spec](docs/api.md)
- [Workflow](docs/workflow.md)

## License

Hackathon project — Odoo Hackathon 2026.
