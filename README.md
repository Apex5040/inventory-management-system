# Inventory & Order Management System

A full-stack, production-ready application built with **React**, **FastAPI**, **PostgreSQL**, and **Docker**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Axios |
| Backend | Python 3.11, FastAPI, SQLAlchemy |
| Database | PostgreSQL 15 |
| Container | Docker + Docker Compose |

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── app/
│   │   ├── core/          # config, database
│   │   ├── models/        # SQLAlchemy models
│   │   ├── routers/       # API route handlers
│   │   ├── schemas/       # Pydantic schemas
│   │   └── main.py        # FastAPI app entry
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/    # Sidebar
│   │   ├── pages/         # Dashboard, Products, Customers, Orders
│   │   ├── services/      # API calls (axios)
│   │   └── App.js
│   ├── public/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env
└── README.md
```

---

## Running Locally with Docker Compose

### Prerequisites
- Docker Desktop installed and running
- (That's it — no Python or Node.js needed for Docker runs)

### Steps

```bash
# 1. Clone/navigate to the project folder
cd inventory-system

# 2. Copy the environment file (already pre-filled for local use)
# .env is already provided — no changes needed for local

# 3. Build and start all services
docker compose up --build

# 4. Open the app
# Frontend:  http://localhost:3000
# Backend API docs:  http://localhost:8000/docs
# Database:  localhost:5432
```

To stop:
```bash
docker compose down
```

To stop and wipe the database:
```bash
docker compose down -v
```

---

## Running Without Docker (Development)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Set DATABASE_URL in .env to point to your local PostgreSQL
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

# Run
uvicorn app.main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set backend URL
# Create a .env.local file:
# REACT_APP_API_URL=http://localhost:8000

# Run
npm start
```

Frontend available at: http://localhost:3000

---

## API Endpoints

### Products
| Method | Endpoint | Description |
|---|---|---|
| GET | /products/ | List all products |
| POST | /products/ | Create product |
| GET | /products/{id} | Get product by ID |
| PUT | /products/{id} | Update product |
| DELETE | /products/{id} | Delete product |

### Customers
| Method | Endpoint | Description |
|---|---|---|
| GET | /customers/ | List all customers |
| POST | /customers/ | Create customer |
| GET | /customers/{id} | Get customer by ID |
| DELETE | /customers/{id} | Delete customer |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| GET | /orders/ | List all orders |
| POST | /orders/ | Create order |
| GET | /orders/{id} | Get order by ID |
| DELETE | /orders/{id} | Cancel/delete order |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | /dashboard/stats | Get summary statistics |

---

## Business Logic Implemented

- ✅ Product SKU must be unique
- ✅ Customer email must be unique
- ✅ Product quantity cannot be negative
- ✅ Orders rejected if stock is insufficient
- ✅ Stock automatically decreases when order is placed
- ✅ Stock restored when an order is cancelled
- ✅ Order total auto-calculated by backend
- ✅ Proper HTTP status codes (201, 204, 400, 404)
- ✅ Input validation via Pydantic

---

## Deployment

### Backend — Deploy to Render

1. Push code to GitHub
2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo, select the `backend` folder
4. Set:
   - **Runtime**: Docker
   - **Dockerfile path**: `backend/Dockerfile`
5. Add environment variables:
   ```
   DATABASE_URL=<your_postgres_connection_string>
   ```
6. Create a free PostgreSQL database on Render and use its connection string

### Frontend — Deploy to Vercel

1. Go to https://vercel.com → New Project
2. Import your GitHub repo
3. Set:
   - **Root directory**: `frontend`
   - **Build command**: `npm run build`
   - **Output directory**: `build`
4. Add environment variable:
   ```
   REACT_APP_API_URL=https://your-render-backend-url.onrender.com
   ```
5. Deploy!

### Docker Hub (Backend Image)

```bash
# Build the image
docker build -t yourdockerhubusername/inventory-backend:latest ./backend

# Login to Docker Hub
docker login

# Push
docker push yourdockerhubusername/inventory-backend:latest
```

---

## Environment Variables

### Root `.env` (Docker Compose)
| Variable | Default | Description |
|---|---|---|
| POSTGRES_USER | postgres | Database user |
| POSTGRES_PASSWORD | postgres | Database password |
| POSTGRES_DB | inventory_db | Database name |
| REACT_APP_API_URL | http://localhost:8000 | Backend URL for frontend |

### Backend `.env`
| Variable | Description |
|---|---|
| DATABASE_URL | Full PostgreSQL connection string |
| DEBUG | true/false |

---

## Features

- **Dashboard** — Total products, customers, orders, low-stock alerts
- **Product Management** — Add, view, edit, delete products with stock tracking
- **Customer Management** — Add, view, delete customers
- **Order Management** — Create multi-item orders, view details, cancel orders
- **Responsive UI** — Works on desktop and mobile
- **Interactive API Docs** — Available at `/docs` (Swagger UI)
