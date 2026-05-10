# Claude Guidelines for Hospital Management System

## Project Overview

This is a **Hospital Management System** built with:
- **Backend**: Django REST Framework with role-based access control (RBAC)
- **Frontend**: React/Vite single-page application
- **Database**: SQLite (development), PostgreSQL (production-ready)
- **Authentication**: JWT with custom identifier support (username, CIN, phone)

### Core Modules
- **users**: User management, profiles, OTP authentication via Twilio
- **appointments**: Booking, scheduling, conflict detection
- **records**: Medical records, prescriptions, document uploads
- **billing**: Invoices and payments
- **pharmacy**: Medications, dispensing with stock management
- **wards**: Room management and patient admissions

## Key Patterns & Conventions

### Django Backend

1. **RBAC Overview** (see `MODULES_OVERVIEW.md` for detailed permissions)
   - Patient: Public registration, OTP verification, restricted read/write access
   - Doctor: Record creation, appointment management, prescription writing
   - Staff: Clinical support, administrative tasks
   - Admin: Full system access

2. **API Response Format**: DRF paginated responses for list endpoints
   ```json
   {
     "count": 100,
     "next": "...",
     "previous": "...",
     "results": [...]
   }
   ```

3. **User Identification**: Login accepts `identifier` field (username, CIN, or phone_number)

4. **OTP Flow**: Patients register → OTP sent → verify to activate account
   - Controlled by `OTP_EXPIRY_MINUTES` in settings
   - Twilio SMS or console logging for testing

5. **File Storage**: Medical documents via S3 (optional) or local media folder
   - Document types: analysis, diagnosis, imaging, prescription, other
   - Signed report flag for formal documents

### Frontend (React/Vite)

1. **Authentication Context** (`src/context/AuthContext.jsx`)
   - Manages login/logout and session state
   - Role-based route enforcement

2. **API Client** (`src/api.js`)
   - Axios instance with auth headers
   - Automatic JWT refresh on 401
   - `fetchAllPages()` helper for paginated endpoints

3. **Dashboard Routes**
   - `/patient-login`, `/staff-login` → separate login portals
   - `/dashboard` → role-aware main dashboard
   - Each role has dedicated pages: `PatientDashboard.jsx`, `DoctorDashboard.jsx`, etc.

## Development Workflow

### Setting Up

1. **Backend**:
   ```bash
   python -m venv venv
   source venv/Scripts/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```

2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Database & Migrations

- Always create migrations after model changes: `python manage.py makemigrations`
- Run migrations before testing: `python manage.py migrate`
- Use `seed_data.py` for test data (already exists)

### Testing

- Backend test files: `test_api.py`, `test_api_otp.py`
- Frontend test: `test.js`
- Run tests before committing significant changes

### Environment Variables

Create `.env` file in project root with:
```
DJANGO_SECRET_KEY=your-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

# OTP/Twilio (optional for Twilio integration)
TWILIO_ENABLED=False
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_FROM_NUMBER=+1234567890
OTP_EXPIRY_MINUTES=10
OTP_LOG_ENABLED=True  # Log OTP to console for testing

# S3 Storage (optional)
USE_S3_STORAGE=False
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_STORAGE_BUCKET_NAME=...
```

## Code Style & Quality

- **Backend**: Follow PEP 8, use type hints where helpful
- **Frontend**: Use functional components and hooks, follow React best practices
- **API naming**: Use kebab-case for endpoints (`/api/medical-records/`)
- **Serializer validation**: Implement custom validators in serializers (e.g., future datetime checks)
- **Permission checks**: Use DRF's `IsAuthenticated` and custom permission classes

## Common Tasks

### Adding a New API Endpoint

1. Create/update model in `app/models.py`
2. Create serializer in `app/serializers.py`
3. Create viewset in `app/views.py` with RBAC checks
4. Register in `app/urls.py` using DRF router
5. Add tests in `test_api.py`

### Adding a Frontend Component

1. Create component in `src/components/`
2. Use Axios from `src/api.js` for API calls
3. Leverage `AuthContext` for role checks
4. Use TailwindCSS for styling

### Modifying User Permissions

- Edit `views.py` permission methods (`has_permission()`, `check_object_permissions()`)
- Update `MODULES_OVERVIEW.md` to document changes
- Run existing tests to ensure no regressions

## Important Notes

- **OTP Testing**: With Twilio trial, SMS only works for verified numbers. Use `OTP_LOG_ENABLED=True` to see OTP in console.
- **Patient First-Time Logic**: Appointments enforce doctor specialty matching for first-time patients, previous doctor for returning patients.
- **Stock Management**: Pharmacy dispensing automatically decrements medication stock.
- **Document Upload**: Only clinic roles (doctor/staff/admin) can upload medical documents.
- **Security**: Never commit `.env` files or API keys. Use `.env.example` as template.

## File Locations Reference

- **API Documentation**: `README.md`
- **Module Overview**: `MODULES_OVERVIEW.md`
- **Project Settings**: `backend/settings.py`
- **Main Routes**: `backend/urls.py`
- **Frontend Entry**: `frontend/src/App.jsx`
- **Auth Context**: `frontend/src/context/AuthContext.jsx`
- **API Client**: `frontend/src/api.js`

## Troubleshooting

- **OTP not sending**: Check Twilio credentials and `OTP_ENABLED` setting. See console logs if `OTP_LOG_ENABLED=True`.
- **CORS issues**: Check `CORS_ALLOWED_ORIGINS` in `settings.py` and frontend API base URL.
- **JWT token expired**: Frontend should auto-refresh on 401 via `api.js` retry logic.
- **Migration conflicts**: Clear `.venv` and run `pip install -r requirements.txt && python manage.py migrate` fresh.
