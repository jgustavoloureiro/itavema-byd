# Guia de publicação — Itavema BYD

## Estrutura pronta

O arquivo `index.html` está na raiz. O frontend foi dividido em:

- `assets/css/styles.css`
- `assets/js/app.js`
- `assets/js/dashboard-data.js`

O arquivo `.gitattributes` impede que a base JavaScript gerada distorça as linguagens do repositório.

## Publicar no repositório vazio

1. Extraia todo o ZIP dentro da pasta local `itavema-byd`.
2. Abra o PowerShell nessa pasta.
3. Execute:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\publicar_no_github.ps1
```

## Ativar o GitHub Pages

No repositório:

1. `Settings`
2. `Pages`
3. Em `Source`, selecione `GitHub Actions`
4. Abra a aba `Actions` e aguarde o workflow `Deploy GitHub Pages` ficar verde.

Site esperado:

`https://jgustavoloureiro.github.io/itavema-byd/`

## Abrir localmente

O dashboard funciona por arquivo, mas o modo mais seguro é:

```powershell
.\ABRIR_PROJETO_LOCAL.ps1
```
