# Backend Setup Script for PowerShell
# Run this script from the project root: .\setup-backend.ps1

Write-Host "Setting up backend..." -ForegroundColor Green

# Navigate to backend directory
Set-Location backend

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm.cmd install

# Create .env file if it doesn't exist
if (-not (Test-Path .env)) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    @"
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PORT=3001
NODE_ENV=development
"@ | Out-File -FilePath .env -Encoding utf8
}

# Seed the database
Write-Host "Seeding database..." -ForegroundColor Yellow
npm.cmd run seed

Write-Host "Backend setup complete!" -ForegroundColor Green
Write-Host "To start the server, run: npm.cmd run dev" -ForegroundColor Cyan

# Return to root
Set-Location ..
