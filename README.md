# NEXORA — Bilingual E-commerce Platform

NEXORA is a Bangladesh-focused single-vendor e-commerce platform built with React and Django REST Framework. It provides a bilingual shopping experience in Bengali and English, with Cash on Delivery (COD) as the initial payment method.

## Features

### Customer Experience
- Bengali and English language support
- Product browsing and category filtering
- Product details and image display
- Shopping cart and checkout
- Cash on Delivery (COD)
- Customer registration and login
- JWT-based authentication
- Order history and order tracking

### Administration
- Admin dashboard
- Product and category management
- Product image uploads
- Inventory and stock management
- Banner management
- Order management and status updates
- Customer management
- Reports and settings

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| State management | Redux Toolkit |
| HTTP client | Axios |
| Internationalization | i18next, react-i18next |
| Backend | Django 6.1, Django REST Framework |
| Authentication | SimpleJWT |
| Database | PostgreSQL |
| Image processing | Pillow |

## Project Structure

```text
NEXORA/
├── backend/
│   ├── accounts/
│   ├── catalog/
│   ├── config/
│   ├── orders/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── package.json
│   └── ...
├── assets/
├── documentation/
└── .gitignore
```

## Requirements

- Python 3.12 or later
- Node.js compatible with Vite 8
- npm
- PostgreSQL
- Git

## Getting Started

For complete Windows setup instructions, see:

`documentation/DEVELOPER_SETUP.md`

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8001
```

Backend API:

`http://127.0.0.1:8001/api/`

Django Admin:

`http://127.0.0.1:8001/admin/`

### Frontend

Open another PowerShell terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

## API Overview

| Endpoint | Purpose |
|---|---|
| `/api/accounts/register/` | Customer registration |
| `/api/accounts/login/` | Login |
| `/api/accounts/token/refresh/` | Refresh JWT token |
| `/api/accounts/profile/` | Customer profile |
| `/api/categories/` | Categories |
| `/api/products/` | Products |
| `/api/banners/` | Homepage banners |
| `/api/orders/` | Orders |

The API uses JWT Bearer authentication where required. Product and category APIs support filtering and pagination.

## Environment Configuration

The backend uses `backend/.env` for Django and PostgreSQL configuration.

The frontend uses `frontend/.env.local` for its API base URL.

Never commit real credentials, secret keys, passwords, or private environment files.

## Development Checks

Frontend:

```powershell
npm run lint
npm run build
```

Backend:

```powershell
python manage.py check
python manage.py test
```

## Project Status

NEXORA is under active development. Features and implementation details may change as the project evolves.

## Security

- Keep environment files private.
- Never commit database credentials or secret keys.
- Use `DEBUG=False` and configure production security settings before deployment.
- Configure production hosts, CORS, HTTPS, and media storage before launch.

## License

No open-source license has been selected yet. All rights remain with the project owner unless a license is added.

## Screenshots

### Homepage
![NEXORA Homepage](assets/screenshots/homepage.png)

### Products
![NEXORA Products](assets/screenshots/products.png)

### Product Details
![NEXORA Product Details](assets/screenshots/product-details.png)

### Admin Dashboard
![NEXORA Admin Dashboard](assets/screenshots/admin-dashboard.png)
