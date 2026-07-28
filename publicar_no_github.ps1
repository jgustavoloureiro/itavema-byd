$ErrorActionPreference = "Stop"

$Repositorio = "https://github.com/jgustavoloureiro/itavema-byd.git"

Write-Host "Preparando o repositorio Itavema BYD..." -ForegroundColor Cyan

if (-not (Test-Path ".git")) {
    git init
}

git branch -M main

$remotos = @(git remote 2>$null)
if ($remotos -contains "origin") {
    git remote set-url origin $Repositorio
} else {
    git remote add origin $Repositorio
}

git add .

$alteracoes = git status --porcelain
if ($alteracoes) {
    git commit -m "Publica Itavema Mobility Intelligence 2.0"
} else {
    Write-Host "Nenhuma alteracao nova para commit." -ForegroundColor Yellow
}

try {
    git push -u origin main
} catch {
    Write-Host "Integrando o conteudo remoto antes do novo push..." -ForegroundColor Yellow
    git pull origin main --rebase --allow-unrelated-histories
    git push -u origin main
}

Write-Host "Arquivos enviados com sucesso." -ForegroundColor Green
Write-Host "No GitHub: Settings > Pages > Source: GitHub Actions." -ForegroundColor Green
Write-Host "URL esperada: https://jgustavoloureiro.github.io/itavema-byd/" -ForegroundColor Green
