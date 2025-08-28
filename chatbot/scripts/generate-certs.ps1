# Run this script as Administrator to generate proper SSL certificates

# Check if running as administrator
$currentPrincipal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $currentPrincipal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host "This script requires Administrator privileges. Please run PowerShell as Administrator and try again." -ForegroundColor Red
    exit 1
}

$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptPath
$certsPath = Join-Path $projectRoot "certs"

# Create certs directory if it doesn't exist
if (-not (Test-Path $certsPath)) {
    New-Item -ItemType Directory -Path $certsPath -Force | Out-Null
}

# Generate self-signed certificate
try {
    Write-Host "Generating SSL certificates..." -ForegroundColor Cyan
    
    $certParams = @{
        DnsName = "localhost"
        CertStoreLocation = "cert:\LocalMachine\My"
        KeyExportPolicy = "Exportable"
        KeySpec = "Signature"
        KeyUsage = "DigitalSignature"
        KeyAlgorithm = "RSA"
        KeyLength = 2048
        NotAfter = (Get-Date).AddYears(1)
    }
    
    $cert = New-SelfSignedCertificate @certParams
    $pwd = ConvertTo-SecureString -String "" -Force -AsPlainText
    
    # Export certificate
    $pfxPath = Join-Path $certsPath "cert.pfx"
    Export-PfxCertificate -Cert $cert -FilePath $pfxPath -Password $pwd | Out-Null
    
    # Export certificate as .cer
    $cerPath = Join-Path $certsPath "cert.cer"
    Export-Certificate -Cert $cert -FilePath $cerPath -Type CERT | Out-Null
    
    # Convert to PEM format
    $certPem = [System.Convert]::ToBase64String([System.IO.File]::ReadAllBytes($pfxPath))
    $certOutPath = Join-Path $certsPath "cert.pem"
    "-----BEGIN CERTIFICATE-----
$([System.Convert]::ToBase64String($cert.RawData) -replace '.{64}', "`$0`n")
-----END CERTIFICATE-----`n" | Out-File -FilePath $certOutPath -Encoding ascii -NoNewline
    
    # Export private key
    $keyOutPath = Join-Path $certsPath "key.pem"
    "-----BEGIN PRIVATE KEY-----
$([System.Convert]::ToBase64String($cert.PrivateKey.ExportPkcs8PrivateKey()) -replace '.{64}', "`$0`n")
-----END PRIVATE KEY-----" | Out-File -FilePath $keyOutPath -Encoding ascii -NoNewline
    
    # Clean up
    Remove-Item -Path $pfxPath -Force -ErrorAction SilentlyContinue
    Remove-Item -Path $cerPath -Force -ErrorAction SilentlyContinue
    
    Write-Host "`n✅ Successfully generated SSL certificates in $certsPath" -ForegroundColor Green
    Write-Host "`nTo enable HTTPS in development:" -ForegroundColor Yellow
    Write-Host "1. Update .env file and set:" -ForegroundColor Cyan
    Write-Host "   HTTPS_ENABLED=true" -ForegroundColor White
    Write-Host "   SSL_CERT_PATH=./certs/cert.pem" -ForegroundColor White
    Write-Host "   SSL_KEY_PATH=./certs/key.pem" -ForegroundColor White
    Write-Host "`n2. Restart your development server" -ForegroundColor Cyan
    
} catch {
    Write-Host "`n❌ Error generating certificates: $_" -ForegroundColor Red
    exit 1
}
