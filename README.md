# Hospital Management System API Documentation

Base URL: `/api/`

The API uses Django REST Framework + SimpleJWT and supports paginated list responses (`count`, `next`, `previous`, `results`) for collection endpoints.

---

## Authentication

- `POST /api/token/`
  - Payload: `{ "identifier": "...", "password": "..." }`
  - `identifier` can be username, CIN, or phone number.
  - Returns: `{ "access": "...", "refresh": "..." }`
- `POST /api/token/refresh/`
  - Payload: `{ "refresh": "..." }`
  - Returns: `{ "access": "..." }`

---

## Users & Profiles (`users`)

### `POST /api/users/` (registration / account creation)

- Public patient registration (`role=patient`) with OTP.
- Clinic user management (`doctor`, `staff`, `admin`) is **admin-only**.

Main fields:

- `username` (optional for patient, auto-filled from CIN when omitted)
- `password`
- `role` (`patient`, `doctor`, `staff`, `admin`)
- `cin` (required for patient registration)
- `phone_number` (required for patient registration)
- `address` (optional)

Behavior:

- Patient accounts are created inactive (`is_active=False`) until OTP verification.
- Doctor/staff/admin accounts are active immediately when created by admin.

### `POST /api/users/verify_otp/`

- Payload: `{ "phone_number": "...", "otp": "..." }`
- Verifies patient OTP and activates account.
- OTP expiry window controlled by `OTP_EXPIRY_MINUTES`.

### `GET /api/users/`

- Admin: full user list.
- Non-admin: only self.

### `PUT/PATCH/DELETE /api/users/{id}/`

- Admin only.

### Profile endpoints

- `/api/patients/`
  - Admin/staff/doctor: all patients.
  - Patient: self profile only.
- `/api/doctors/`
  - Admin/staff: all doctors.
  - Doctor: self profile only.
- `/api/staff/`
  - Admin: all staff.
  - Staff: self profile only.

---

## Appointments (`appointments`)

Endpoint: `/api/appointments/`

Fields:

- `date_time` (must be future)
- `reason` (validated, minimum quality)
- `requested_specialty` (optional string, used by staff for doctor assignment)
- `status` (`pending`, `scheduled`, `completed`, `cancelled`)
- `notes` (optional)

Behavior:

- Patient booking creates a `pending` request (no doctor assigned yet).
- Prevents duplicate patient booking at same datetime.
- Update restrictions:
  - Patient can only cancel own appointments.
  - Doctor can update only own appointments.
  - Staff/Admin can update all, but must use confirm action to schedule pending requests.

Confirm action:

- `POST /api/appointments/{id}/confirm/`
  - Roles: `staff`, `admin`
  - Body: `{ "doctor_id": <doctorProfileId> }` (required for first-time patients)
  - Rules:
    - only pending appointments can be confirmed,
    - first-time patients: selected doctor should match requested specialty,
    - comeback patients: same previous doctor is enforced,
    - doctor must be available and free at the requested datetime.

---

## Medical Records (`records`)

- `/api/medical-records/`
  - Doctor creates records.
  - API supports current frontend payload compatibility (`patient_id`, `description`) and maps it to structured fields.
  - Role-filtered listing.
  - Records include structured medical data (`diagnosis`, `symptoms`, `treatment_plan`) and nested `documents` list.
- `/api/record-documents/`
  - Upload and list medical analysis/diagnosis files linked to records.
  - Upload allowed for clinic roles (`doctor`, `staff`, `admin`).
  - Patients can list/download documents for their own records.
  - Upload payload: multipart form-data with:
    - `record` (medical record ID)
    - `file` (binary)
    - `title` (optional)
    - `document_type` (`analysis`, `diagnosis`, `imaging`, `prescription`, `other`)
    - `category` (optional)
    - `is_signed_report` (`true`/`false`)
  - List filters (query params):
    - `record`
    - `document_type`
    - `category`
    - `is_signed_report`
    - `q` (search across title/category/type)
- `/api/prescriptions/`
  - Role-filtered listing.
  - Create allowed for doctor/staff/admin.

---

## Billing (`billing`)

- `/api/invoices/`
- `/api/payments/`

Permissions:

- Patient/Doctor: filtered read access.
- Staff/Admin: full CRUD.

---

## Pharmacy (`pharmacy`)

- `/api/medications/`
  - Staff/Admin: CRUD
- `/api/dispenses/`
  - Role-filtered reads
  - Create allowed for doctor/staff/admin
  - Stock checked and decremented on dispense

---

## Wards (`wards`)

- `/api/rooms/`
  - Staff/Admin: CRUD
- `/api/admissions/`
  - Patient: own admissions only (read)
  - Staff/Admin: full CRUD

---

## OTP & Twilio Environment Variables

Use `.env` values (examples in `.env.example`):

- `TWILIO_ENABLED`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_FROM_NUMBER`
- Optional: `TWILIO_API_KEY`, `TWILIO_API_SECRET`
- `OTP_EXPIRY_MINUTES`
- `OTP_LOG_ENABLED` (log OTP for testing)

Note: on Twilio trial, SMS can only be sent to verified recipient numbers.

## Medical Documents Storage (S3 optional)

When using S3 for medical documents, install extras:

- `pip install django-storages boto3`

Environment variables:

- `USE_S3_STORAGE` (`True`/`False`)
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_STORAGE_BUCKET_NAME`
- `AWS_S3_REGION_NAME`
- `AWS_S3_CUSTOM_DOMAIN` (optional)
- `AWS_QUERYSTRING_AUTH` (optional)

If `USE_S3_STORAGE=False`, files are stored locally under `MEDIA_ROOT` and served in development.
