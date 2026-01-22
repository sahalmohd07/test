# Quick Start Guide

## ✅ Setup Complete!

Your Vessel Issue Reporting System is ready to use!

## 🚀 Starting the Application

### Step 1: Start Backend Server

Open PowerShell or Command Prompt and run:

```powershell
cd backend
npm.cmd run dev
```

**Note:** If you get execution policy errors, use `npm.cmd` instead of `npm`.

The backend will start on `http://localhost:3001`

### Step 2: Start Frontend Server

Open a **new** PowerShell or Command Prompt window and run:

```powershell
cd frontend
npm.cmd run dev
```

The frontend will start on `http://localhost:3000`

### Step 3: Access the Application

1. Open your browser and go to: `http://localhost:3000`
2. You'll see the login page
3. Use these test credentials:

**Admin Login:**
- Email: `admin@fleet.com`
- Password: `admin123`

**Crew Login:**
- Email: `crew@vessel.com`
- Password: `crew123`

## 📋 What's Included

### Backend Features
- ✅ JWT Authentication
- ✅ Role-based Access Control (Admin & Crew)
- ✅ Vessel CRUD Operations
- ✅ Issue Reporting & Management
- ✅ Maintenance Scan
- ✅ Database Seeded with Test Data

### Frontend Features
- ✅ Login Page
- ✅ Vessels List (Role-based)
- ✅ Report Issue (Crew)
- ✅ My Issues (Crew)
- ✅ Admin Vessel Management
- ✅ Admin Issue Management

## 🔧 Troubleshooting

### PowerShell Execution Policy Error
Use `npm.cmd` instead of `npm`:
```powershell
npm.cmd install
npm.cmd run dev
```

See `POWERSHELL_FIX.md` for more solutions.

### Port Already in Use
- Backend: Change `PORT` in `backend/.env`
- Frontend: Run `npm.cmd run dev -- -p 3002`

### Database Issues
Delete `backend/vessel_issues.db` and run:
```powershell
cd backend
npm.cmd run seed
```

## 📚 Documentation

- `README.md` - Full project documentation
- `SETUP.md` - Detailed setup instructions
- `API_DOCUMENTATION.md` - API endpoint reference
- `POWERSHELL_FIX.md` - PowerShell troubleshooting

## 🎯 Next Steps

1. Start both servers (backend and frontend)
2. Login with test credentials
3. Explore the application features
4. Check out the API documentation for integration

Enjoy your Vessel Issue Reporting System! 🚢
