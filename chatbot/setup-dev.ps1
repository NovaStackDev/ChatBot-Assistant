# Development Setup Script for Windows
Write-Host "Starting Chatbot Development Setup..." -ForegroundColor Green

function Test-CommandExists {
    param($command)
    $exists = $null -ne (Get-Command $command -ErrorAction SilentlyContinue)
    return $exists
}

if (-not (Test-CommandExists "node")) {
    Write-Host "ERROR: Node.js is not installed. Please install Node.js 16+ and try again." -ForegroundColor Red
    exit 1
}
$nodeVersion = node -v
Write-Host "SUCCESS: Node.js version: $nodeVersion" -ForegroundColor Green

if (-not (Test-CommandExists "npm")) {
    Write-Host "ERROR: npm is not installed. Please install npm and try again." -ForegroundColor Red
    exit 1
}
$npmVersion = npm -v
Write-Host "SUCCESS: npm version: $npmVersion" -ForegroundColor Green

try {
    $certsPath = Join-Path $PSScriptRoot "certs"
    if (-not (Test-Path $certsPath)) {
        New-Item -ItemType Directory -Path $certsPath -Force | Out-Null
        Write-Host "INFO: Created certs directory for development certificates" -ForegroundColor Cyan
        
        $keyPath = Join-Path $certsPath "key.pem"
        $certPath = Join-Path $certsPath "cert.pem"
        
        # Create empty key.pem
        "" | Out-File -FilePath $keyPath -Encoding ascii
        
        # Create empty cert.pem
        "" | Out-File -FilePath $certPath -Encoding ascii
        
        Write-Host "WARNING: Using placeholder SSL certificates for development." -ForegroundColor Yellow
        Write-Host "         For production, generate proper certificates with:" -ForegroundColor Yellow
        Write-Host "         1. Run PowerShell as Administrator" -ForegroundColor Yellow
        Write-Host "         2. Run: .\scripts\generate-certs.ps1" -ForegroundColor Yellow
    }
    
    # Install backend dependencies
    Write-Host "INFO: Installing backend dependencies..." -ForegroundColor Cyan
    Set-Location backend
    npm install
    if ($LASTEXITCODE -ne 0) { throw "Failed to install backend dependencies" }
    
    # Install frontend dependencies
    Write-Host "INFO: Installing frontend dependencies..." -ForegroundColor Cyan
    Set-Location ../frontend
    npm install
    if ($LASTEXITCODE -ne 0) { throw "Failed to install frontend dependencies" }
    
    # Create .env files if they don't exist
    $backendEnv = Join-Path $PSScriptRoot ".env"
    $frontendEnv = Join-Path $PSScriptRoot "frontend\.env"
    
    if (-not (Test-Path $backendEnv)) {
        Write-Host "INFO: Creating .env file..." -ForegroundColor Cyan
        @"
# Server Configuration
NODE_ENV=development
PORT=3000

# Security
CORS_ORIGIN=http://localhost:3001
API_KEY=your-secure-api-key

# HTTPS Configuration (disabled by default in development)
HTTPS_ENABLED=false
SSL_CERT_PATH=./certs/cert.pem
SSL_KEY_PATH=./certs/key.pem
"@ | Out-File -FilePath $backendEnv -Encoding ascii
    }
    
    if (-not (Test-Path $frontendEnv)) {
        Write-Host "INFO: Creating frontend .env file..." -ForegroundColor Cyan
        @"
# Frontend Configuration
REACT_APP_API_URL=/api
PORT=3001
"@ | Out-File -FilePath $frontendEnv -Encoding ascii
    }
    
    # Success message
    Write-Host "`nSETUP COMPLETED SUCCESSFULLY!" -ForegroundColor Green
    Write-Host "`nTo start the development servers:" -ForegroundColor Yellow
    Write-Host "1. Start backend: cd backend; npm run dev" -ForegroundColor Cyan
    Write-Host "2. In a new terminal, start frontend: cd frontend; npm start" -ForegroundColor Cyan
    Write-Host "`nOr start both with Docker:" -ForegroundColor Yellow
    Write-Host "docker-compose up --build" -ForegroundColor Cyan
    Write-Host "`nNote: Using HTTP in development. For HTTPS, run PowerShell as Administrator and execute:" -ForegroundColor Yellow
    Write-Host ".\scripts\generate-certs.ps1" -ForegroundColor Cyan
    Write-Host "Then update .env to set HTTPS_ENABLED=true" -ForegroundColor Yellow
    
} catch {
    Write-Host "`nERROR: $_" -ForegroundColor Red
    Write-Host "`nPlease fix the error and try again." -ForegroundColor Yellow
    exit 1
} finally {
    # Return to the original directory
    Set-Location $PSScriptRoot
}
