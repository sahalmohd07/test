# Frontend Setup Script for PowerShell
# Run this script from the project root: .\setup-frontend.ps1

Write-Host "Setting up frontend..." -ForegroundColor Green

# Navigate to frontend directory
Set-Location frontend

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm.cmd install

# Create .env.local file if it doesn't exist
if (-not (Test-Path .env.local)) {
    Write-Host "Creating .env.local file..." -ForegroundColor Yellow
    "NEXT_PUBLIC_API_URL=http://localhost:3001/api" | Out-File -FilePath .env.local -Encoding utf8
}

Write-Host "Frontend setup complete!" -ForegroundColor Green
Write-Host "To start the dev server, run: npm.cmd run dev" -ForegroundColor Cyan

# Return to root
Set-Location ..
