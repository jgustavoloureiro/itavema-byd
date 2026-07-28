$ErrorActionPreference = "Stop"
Write-Host "Abrindo servidor local em http://localhost:8000" -ForegroundColor Cyan
Start-Process "http://localhost:8000"
python -m http.server 8000
