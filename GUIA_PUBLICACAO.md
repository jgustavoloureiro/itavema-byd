# Como publicar o Itavema BYD no GitHub Pages

## Repositório

`https://github.com/jgustavoloureiro/itavema-byd`

## URL esperada

`https://jgustavoloureiro.github.io/itavema-byd/`

## Estrutura já preparada

- `index.html` na raiz.
- `404.html` para fallback.
- `.nojekyll` para publicação estática.
- Workflow automático em `.github/workflows/deploy-pages.yml`.
- Cópia alternativa em `docs/index.html`.
- Dashboard autônomo: não precisa de Node, Python, banco ou API para abrir.

## Publicar pelo PowerShell

Depois de extrair o ZIP, abra a pasta `itavema-byd` no PowerShell e execute:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\publicar_no_github.ps1
```

Depois, no GitHub:

1. Abra `Settings`.
2. Entre em `Pages`.
3. Em `Build and deployment`, selecione `GitHub Actions`.
4. Abra a aba `Actions` e acompanhe `Deploy GitHub Pages`.

## Alternativa sem workflow

Em `Settings > Pages`, use:

- Source: `Deploy from a branch`
- Branch: `main`
- Folder: `/(root)`

Como o `index.html` está na raiz, o projeto também funciona por esse método.

## Atualizações futuras

```powershell
git add .
git commit -m "Atualiza dashboard Itavema BYD"
git push
```

## Teste local

Dê dois cliques em `index.html` ou execute:

```powershell
.\ABRIR_PROJETO_LOCAL.ps1
```
