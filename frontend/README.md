# Frontend - Medisync Health

React + Vite client for Medisync Health.

## Main routes

- `/` portal selector
- `/patient-login` patient login
- `/staff-login` clinic login (doctor/staff/admin)
- `/register` patient registration + OTP flow
- `/dashboard` role-based dashboard

## Role dashboards

- Patient dashboard
- Doctor dashboard
- Staff/Admin dashboard

## API integration

- Axios client with JWT bearer token
- Automatic token refresh and retry on 401
- Paginated list helper (`getAllPages`) for DRF pagination compatibility

## Environment

Copy from `.env.example`:

- `VITE_API_BASE_URL` (default `http://localhost:8000/api/`)

## Commands

- `npm install`
- `npm run dev`
- `npm run lint`
- `npm run build`
