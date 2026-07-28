$ErrorActionPreference = "Stop"

$Repositorio = "https://github.com/jgustavoloureiro/itavema-byd.git"

Write-Host "Validando os arquivos do projeto..." -ForegroundColor Cyan

$Obrigatorios = @(
    "index.html",
    "assets/css/styles.css",
    "assets/js/app.js",
    "assets/js/dashboard-data.js",
    ".github/workflows/deploy-pages.yml"
)

foreach ($Arquivo in $Obrigatorios) {
    if (-not (Test-Path $Arquivo)) {
        throw "Arquivo obrigatorio nao encontrado: $Arquivo"
    }
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw "Git nao encontrado. Instale o Git for Windows antes de continuar."
}

Write-Host "Preparando o repositorio local..." -ForegroundColor Cyan

if (-not (Test-Path ".git")) {
    git init
}

git branch -M main

$Remotos = @(git remote 2>$null)
if ($Remotos -contains "origin") {
    git remote set-url origin $Repositorio
} else {
    git remote add origin $Repositorio
}

git add .

$Alteracoes = git status --porcelain
if ($Alteracoes) {
    git commit -m "Publica Itavema BYD Mobility Intelligence"
} else {
    Write-Host "Nenhuma alteracao nova para commit." -ForegroundColor Yellow
}

Write-Host "Enviando para o GitHub..." -ForegroundColor Cyan

try {
    git push -u origin main
} catch {
    Write-Host "O push normal falhou. Tentando integrar o remoto..." -ForegroundColor Yellow
    try {
        git pull origin main --rebase --allow-unrelated-histories
        git push -u origin main
    } catch {
        Write-Host "Nao foi possivel integrar automaticamente." -ForegroundColor Red
        Write-Host "Confirme se o repositorio esta vazio e se voce possui acesso." -ForegroundColor Yellow
        throw
    }
}

Write-Host "Arquivos enviados com sucesso." -ForegroundColor Green
Write-Host "Agora abra: GitHub > Settings > Pages > Source: GitHub Actions" -ForegroundColor Green
Write-Host "URL esperada: https://jgustavoloureiro.github.io/itavema-byd/" -ForegroundColor Cyan
Write-Host "As linguagens podem levar alguns minutos para serem recalculadas." -ForegroundColor Yellow
