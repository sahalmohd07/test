# Quick Setup Guide

## Step-by-Step Setup

### For PowerShell Users (Windows)

If you're getting execution policy errors, use `npm.cmd` instead of `npm`:

**Backend:**
```powershell
cd backend
npm.cmd install
npm.cmd run seed
npm.cmd run dev
```

**Frontend:**
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Or use the setup scripts:
```powershell
.\setup-backend.ps1
.\setup-frontend.ps1
```

### For Bash/CMD Users

#### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Seed the database (creates .env automatically if missing)
npm run seed

# Start the server (in development mode)
npm run dev
```

The backend will be running on `http://localhost:3001`

#### 2. Frontend Setup

Open a new terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be running on `http://localhost:3000`

### 3. Access the Application

1. Open your browser and go to `http://localhost:3000`
2. You'll be redirected to the login page
3. Use one of these test credentials:

**Admin Login:**
- Email: `admin@fleet.com`
- Password: `admin123`

**Crew Login:**
- Email: `crew@vessel.com`
- Password: `crew123`

## Database Export

To export the database to CSV files:

```bash
cd backend
npm run export-csv
```

CSV files will be created in `backend/exports/` directory.

## Troubleshooting

### Port Already in Use
If port 3001 or 3000 is already in use:
- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port by running `npm run dev -- -p 3002`

### Database Issues
If you encounter database errors:
- Delete `backend/vessel_issues.db` and run `npm run seed` again

### CORS Errors
Make sure the frontend `.env.local` has the correct `NEXT_PUBLIC_API_URL` pointing to your backend URL.
