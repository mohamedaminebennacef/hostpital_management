# Project Modules, Interfaces, and Features

This project is a hospital management system with a Django REST Framework backend and a React/Vite frontend. The backend is split into Django apps that each own a business domain, while the frontend exposes role-based portals and dashboards that consume those API domains.

## 1. Django Apps and Their Responsibilities

| Django app | Responsibility | Main API surface | Frontend relationship |
| --- | --- | --- | --- |
| `backend` | Project configuration, routing, authentication setup, JWT, CORS, pagination, media serving, and environment-driven settings. | `/api/token/`, `/api/token/refresh/`, plus all included app routes. | Supports the entire frontend by providing auth, API routing, and shared settings.
| `users` | Identity and access management. Handles custom users, patient/doctor/staff profiles, registration, OTP verification, and role-based access control. | `/api/users/`, `/api/users/verify_otp/`, `/api/patients/`, `/api/doctors/`, `/api/staff/` | Powers login, registration, user profile lookup, and role checks in the React app.
| `appointments` | Booking and scheduling. Manages appointment creation, conflict checks, status changes, and confirmation workflow. | `/api/appointments/` and `/api/appointments/{id}/confirm/` | Used by the patient dashboard for booking/cancellation and by staff/doctor views for scheduling and confirmation.
| `records` | Clinical history. Stores medical records, prescriptions, and uploaded record documents. | `/api/medical-records/`, `/api/record-documents/`, `/api/prescriptions/` | Used in patient and doctor dashboards to read records, create notes, and upload or filter documents.
| `billing` | Financial records. Handles invoices and payments. | `/api/invoices/`, `/api/payments/` | Exposed mainly through the staff/admin dashboard for billing operations and review.
| `pharmacy` | Medication inventory and dispensing. Tracks medication stock and dispense events. | `/api/medications/`, `/api/dispenses/` | Managed from the staff/admin dashboard for inventory and dispense workflows.
| `wards` | Bed and admission management. Tracks rooms and patient admissions. | `/api/rooms/`, `/api/admissions/` | Managed from the staff/admin dashboard for room and admission administration.

## 2. Frontend Interfaces and Pages

The React app is centered in `frontend/src/App.jsx`. It defines the public login and registration routes plus a protected dashboard route.

| Page / interface | Purpose | Connected backend areas |
| --- | --- | --- |
| `frontend/src/pages/Login.jsx` | Main login entry point. | `users` authentication via JWT token login. |
| `frontend/src/pages/PatientLogin.jsx` | Patient-specific login portal. | `users` auth and patient role enforcement. |
| `frontend/src/pages/StaffLogin.jsx` | Staff and admin login portal. | `users` auth and staff/admin role enforcement. |
| `frontend/src/pages/Register.jsx` | Public patient registration flow. | `users` registration and OTP verification. |
| `frontend/src/pages/Dashboard.jsx` | Role router that sends the logged-in user to the correct dashboard. | Reads token role from `AuthContext` and dispatches to the correct portal. |
| `frontend/src/pages/PatientDashboard.jsx` | Patient portal for appointments and medical records. | `appointments` and `records`. |
| `frontend/src/pages/DoctorDashboard.jsx` | Doctor portal for schedules, patient history, clinical notes, and document upload. | `appointments`, `users` patients profiles, `records`, `record-documents`. |
| `frontend/src/pages/StaffDashboard.jsx` | Staff/admin operations console for administration, billing, pharmacy, and wards. | `users`, `appointments`, `billing`, `pharmacy`, `wards`. |

### How the routing works

- `frontend/src/context/AuthContext.jsx` stores the access and refresh tokens in local storage and decodes the JWT to determine the current user role.
- `frontend/src/App.jsx` protects `/dashboard` behind authentication.
- `frontend/src/pages/Dashboard.jsx` switches the user to the patient, doctor, or staff/admin dashboard based on role.
- The dashboards call the backend through `frontend/src/api.js`, which adds auth headers and refreshes tokens when needed.

## 3. Implemented Feature Set

The repository currently includes these product features:

### Authentication and access control

- JWT login with a custom `identifier` field that supports username, CIN, or phone number.
- Role-based access control for patient, doctor, staff, and admin users.
- Public patient registration with OTP verification.
- Token refresh support on the frontend.

### Appointments

- Patient appointment booking.
- Future-date validation and duplicate booking prevention.
- Appointment cancellation by patients.
- Staff-confirmed scheduling for pending requests.
- Doctor assignment and availability checks during confirmation.

### Clinical records

- Medical record creation by clinical users.
- Prescription support.
- Medical document upload and filtering.
- Structured record fields such as diagnosis, symptoms, and treatment plan.

### Billing

- Invoice creation, update, and deletion.
- Payment tracking.
- Role-limited access for financial operations.

### Pharmacy

- Medication inventory management.
- Dispense tracking.
- Stock decrement on dispense.

### Wards

- Room management.
- Patient admissions tracking.

### Frontend experience

- Separate patient and staff login portals.
- A role-aware dashboard shell.
- Patient, doctor, and staff/admin dashboards with domain-specific tabs.
- Paginated data fetching helpers for list endpoints.

## 4. Notes on Scope

- The frontend currently exposes these backend modules through role-based dashboards rather than separate standalone screens for every backend entity.
- The admin experience is handled through the staff dashboard, with additional user-management controls visible for admin users.
- Optional infrastructure features already supported by the codebase include Twilio OTP delivery, local or S3-backed media storage, and development-time media serving.
