# NEXORA Developer Setup Guide

This guide explains how to run the NEXORA project locally on Windows using PowerShell.

## 1. Project Requirements

Install:

- Python 3.12+
- Node.js compatible with Vite 8
- npm
- PostgreSQL
- Git

## 2. Clone the Repository

```powershell
git clone https://github.com/teacher019/NEXORA.git
cd NEXORA
```

If the repository is private, GitHub authentication is required.

## 3. Configure PostgreSQL

Create a PostgreSQL database and user.

The current Django configuration expects these default values:

- Database: `nexora_db`
- User: `nexora_user`
- Host: `localhost`
- Port: `5432`

Set a secure database password for your local environment.

## 4. Configure the Backend

Navigate to the backend:

```powershell
cd backend
```

Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks script activation, use an appropriate local execution policy or activate the environment through another terminal.

Install dependencies:

```powershell
pip install -r requirements.txt
```

### Create backend environment file

Create:

`backend/.env`

Example:

```env
DJANGO_SECRET_KEY=replace-with-a-secure-random-secret
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=127.0.0.1,localhost

DB_NAME=nexora_db
DB_USER=nexora_user
DB_PASSWORD=replace-with-your-local-database-password
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Do not use these development settings as production settings.

### Apply migrations

```powershell
python manage.py migrate
```

Create an administrator:

```powershell
python manage.py createsuperuser
```

Run the backend:

```powershell
python manage.py runserver 127.0.0.1:8001
```

Backend API:

`http://127.0.0.1:8001/api/`

Admin:

`http://127.0.0.1:8001/admin/`

## 5. Configure the Frontend

Open a separate PowerShell terminal.

Navigate to the frontend:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Create:

`frontend/.env.local`

Add:

```env
VITE_API_BASE_URL=http://127.0.0.1:8001/api
```

Run the frontend:

```powershell
npm run dev
```

Open:

`http://localhost:5173`

## 6. Development Commands

### Frontend

Run development server:

```powershell
npm run dev
```

Run lint:

```powershell
npm run lint
```

Create production build:

```powershell
npm run build
```

Preview production build:

```powershell
npm run preview
```

### Backend

Run Django checks:

```powershell
python manage.py check
```

Run backend tests:

```powershell
python manage.py test
```

Apply new migrations:

```powershell
python manage.py makemigrations
python manage.py migrate
```

## 7. API Routes

### Accounts

- `POST /api/accounts/register/`
- `POST /api/accounts/login/`
- `POST /api/accounts/token/refresh/`
- `GET /api/accounts/profile/`

### Catalog

- `/api/categories/`
- `/api/products/`
- `/api/banners/`

### Orders

- `/api/orders/`

The API root is:

`http://127.0.0.1:8001/api/`

## 8. Important Development Notes

- The project uses Bengali and English translations.
- The initial payment method is Cash on Delivery.
- JWT authentication is handled by the frontend API client.
- Product and category endpoints support pagination.
- Development media files are served by Django when `DEBUG=True`.
- PostgreSQL is the configured database backend.
- Keep the existing project architecture intact when introducing new features.

## 9. Security and Git Guidelines

Do not commit:

- `.env`
- `.env.local`
- Database passwords
- Django secret keys
- Media uploads
- Virtual environments
- `node_modules`
- Production secrets

The root `.gitignore` contains shared ignore rules.

Keep the GitHub repository private during development unless the project owner decides otherwise.

## 10. Before Production Deployment

Review and configure:

- `DJANGO_DEBUG=False`
- Secure Django secret key
- Production `DJANGO_ALLOWED_HOSTS`
- Production CORS origins
- HTTPS
- Static and media storage
- Database backups
- Frontend production API URL
- Production server and deployment configuration
