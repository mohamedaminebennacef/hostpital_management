# Medisync Health - Platform Features

Medisync Health is a role-based hospital management platform with separate login portals, JWT authentication, OTP patient onboarding, and operational dashboards.

## Login Portals

- **Patient Portal Login** (`/patient-login`)
- **Clinic Portal Login** (`/staff-login`) for doctor, staff, and admin
- **Portal Selector** (`/`) for fast entry

## OTP Registration (Patients)

- Public patient registration with CIN + phone number
- OTP generation + verification required before account activation
- Twilio SMS integration (trial-compatible)
- OTP debug logging available for test interception (`OTP_LOG_ENABLED`)

## Patient Portal

- View appointments
- Book appointments (doctor auto-assigned based on availability)
- Cancel own appointments
- View own medical records

## Doctor Portal

- View own schedule
- Update own appointment statuses
- Create clinical records for patients
- Manage prescriptions in authorized flows

## Staff / Admin Operations

### Admin-only

- User management (create/update/delete clinic users)

### Staff + Admin

- Invoices CRUD
- Medications CRUD
- Rooms CRUD

## Security and Access Controls

- JWT authentication with refresh flow
- Role-based endpoint filtering and write restrictions
- Paginated API list endpoints
- Admin-only clinic user management enforcement

## UI/UX

- French-first interface
- Responsive React + Tailwind + Shadcn components
- Animated dashboards with role-specific views
