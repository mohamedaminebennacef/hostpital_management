# Hospital Management - Modules Overview

## Core project modules

### backend

Django project configuration:

- `settings.py`: global config (auth, JWT, CORS, pagination, i18n, DB, Twilio OTP settings).
- `urls.py`: central API routing, includes all app routes.
- `asgi.py`, `wsgi.py`: server entrypoints.

### users

Identity + auth domain:

- `models.py`: custom `User`, `PatientProfile`, `DoctorProfile`, `StaffProfile`.
- `serializers.py`: user/profile serializers + custom JWT login via `identifier`.
- `views.py`: registration, strict RBAC, OTP verification, profile APIs.
- `services.py`: Twilio SMS OTP sending helper.
- `urls.py`: DRF router endpoints (`users`, `patients`, `doctors`, `staff`).

### appointments

Scheduling domain:

- `models.py`: `Appointment`.
- `serializers.py`: appointment validation (future time, reason quality).
- `views.py`: role-aware listing, patient booking, conflict checks, updates.
- `urls.py`: `appointments/` endpoints.

### records

Clinical records domain:

- `models.py`: `MedicalRecord`, `Prescription`.
- `serializers.py`: record/prescription serialization.
- `views.py`: doctor-driven record creation, role-filtered access.
- `urls.py`: `medical-records/`, `prescriptions/`.

### billing

Financial domain:

- `models.py`: `Invoice`, `Payment`.
- `serializers.py`: invoice/payment serializers.
- `views.py`: filtered reads + staff/admin write restrictions.
- `urls.py`: `invoices/`, `payments/`.

### pharmacy

Medication + dispensing domain:

- `models.py`: `Medication`, `Dispense`.
- `serializers.py`: medication/dispense serializers.
- `views.py`: stock-aware dispensing and role restrictions.
- `urls.py`: `medications/`, `dispenses/`.

### wards

Rooms + admissions domain:

- `models.py`: `Room`, `Admission`.
- `serializers.py`: room/admission serializers.
- `views.py`: room/admission access rules by role.
- `urls.py`: `rooms/`, `admissions/`.

---

## Frontend module

### frontend

React/Vite client app:

- `src/App.jsx`: routes (`/`, `/patient-login`, `/staff-login`, `/register`, `/dashboard`).
- `src/api.js`: Axios client, auth header, token refresh retry, paginated fetch helper.
- `src/context/AuthContext.jsx`: login/logout/session state + portal-role enforcement.
- Pages in `src/pages`:

  - `Login.jsx`
  - `PatientLogin.jsx`
  - `StaffLogin.jsx`
  - `Register.jsx`
  - `Dashboard.jsx`
  - `PatientDashboard.jsx`
  - `DoctorDashboard.jsx`
  - `StaffDashboard.jsx`

- Shared UI components in `src/components/ui`.

---

## Other top-level items

- `README.md`: API/usage documentation.
- `manage.py`: Django command runner.
- `db.sqlite3`: SQLite database.
- `venv`: Python virtual environment.
- `seed_data.py`, `test_api.py`, `test_api_otp.py`, `test.py`, `test.js`: data seeding/tests.
- Translation helper scripts in `frontend`:
  - `translate.py`
  - `translate_doctor.py`
  - `translate_staff.py`
  - `fix_translation.py`

## Current RBAC summary

- User management (`/api/users/` CRUD for clinic roles) is admin-only.
- Staff and admin have CRUD on invoices, medications, and rooms.
- Patients have public registration + OTP verification flow.
