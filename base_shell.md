# ProManage Base Shell

- Generated on April 1, 2026 in `/mnt/d/nk`.
- Backend: Django REST Framework project in `django-project/`.
- Frontend: React + Vite + Tailwind v3 project in `react-app/`.
- Env source: `env.json` -> React `.env`.

## Backend

- Custom auth app: `django-project/accounts/`
- Custom models:
  - `RoleDefinition`
  - `Organization`
  - `User`
  - `PasswordResetToken`
- JWT auth with SimpleJWT and refresh-token blacklist enabled.
- Public registration creates:
  - a new `Organization`
  - the first `User`
  - automatic `Admin` role assignment
- Auth routes are mounted under `/api/auth/`.

### Auth endpoints

- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/logout/`
- `POST /api/auth/refresh/`
- `GET /api/auth/me/`
- `POST /api/auth/forgot-password/`
- `POST /api/auth/reset-password/`

## Frontend

- Auth pages:
  - `src/pages/Login.jsx`
  - `src/pages/Register.jsx`
  - `src/pages/ForgotPassword.jsx`
  - `src/pages/ResetPassword.jsx`
- Protected shell:
  - `src/components/layout/Sidebar.jsx`
  - `src/components/layout/Header.jsx`
  - `src/components/layout/DashboardLayout.jsx`
- Auth context:
  - `src/context/AuthContext.jsx`

## Commands

- Backend dev server:
  - `cd django-project && python3 manage.py runserver 0.0.0.0:8000`
- Frontend dev server:
  - `cd react-app && npm run dev`

## Validation

- `python3 manage.py check` passed.
- `npm run build` passed.

## Notes

- `all_modules.json` and `db_info/` define the planned ProManage module build order.
- Earlier failed scaffold outputs were preserved as:
  - `django-project.partial_20260401_151735/`
  - `react-app.partial_20260401_151735/`
