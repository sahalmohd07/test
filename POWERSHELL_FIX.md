# Fixing PowerShell Execution Policy Issue

You're encountering a PowerShell execution policy error. Here are solutions:

## ✅ Solution: Use npm.cmd (Easiest)

In PowerShell, use `npm.cmd` instead of `npm`:

```powershell
cd backend
npm.cmd install
npm.cmd run seed
npm.cmd run dev
```

## Alternative Solutions

### Solution 1: Use Setup Scripts

I've created setup scripts that use `npm.cmd` automatically:

```powershell
# Setup backend
.\setup-backend.ps1

# Setup frontend (in a new terminal)
.\setup-frontend.ps1
```

### Solution 2: Change Execution Policy (If you have admin rights)

Run PowerShell as Administrator and execute:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then you can use `npm` directly.

### Solution 3: Use Command Prompt (CMD) Instead

Open Command Prompt (cmd.exe) instead of PowerShell and run:

```cmd
cd backend
npm install
npm run seed
npm run dev
```

## Quick Commands (Using npm.cmd)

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
