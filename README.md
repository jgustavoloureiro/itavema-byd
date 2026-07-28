# Itavema BYD Mobility Intelligence

Projeto demonstrativo completo de dados para uma operação automotiva multimarca, incluindo uma **BYD Global Data & Operations Control Tower — Brasil ↔ China**.

> Projeto independente e não oficial. Todos os dados são sintéticos e destinados a portfólio.

## Dashboard

Após ativar o GitHub Pages:

**https://jgustavoloureiro.github.io/itavema-byd/**

## Arquitetura do repositório

- `index.html`: página principal do dashboard.
- `assets/css/styles.css`: identidade visual e responsividade.
- `assets/js/app.js`: interações, filtros, gráficos e insights.
- `assets/js/dashboard-data.js`: dados demonstrativos gerados.
- `src/etl`: pipeline de engenharia de dados.
- `src/ml`: lead scoring, forecast e churn.
- `sql`: modelo estrela e consultas de negócio.
- `dbt`: staging, marts e testes.
- `airflow`: DAG de orquestração.
- `data/raw`: fatos e dimensões sintéticas.
- `data/curated`: marts analíticos.
- `powerbi`: medidas DAX e blueprint das páginas.
- `docs`: arquitetura, governança, data contracts e dicionário BR–China.
- `workbook`: material executivo em Excel.
- `.github/workflows`: CI e publicação automática no GitHub Pages.

## Conteúdo analítico

- Receita, unidades, margem e EBITDA.
- Funil de leads, canais, conversão e SLA.
- Estoque, aging, cobertura, giro e capital empregado.
- Rede de lojas, cidades, estados e benchmark.
- Pós-venda, peças, prazo, NPS e retorno.
- Marketing, CPL, CAC e ROAS.
- BYD Brasil ↔ China: meta, forecast, produção, alocação, embarque, porto, desembaraço e dealer.
- Garantia, bateria, peças, software e OTA.
- Qualidade e governança das interfaces internacionais.

## Publicação

No PowerShell:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\publicar_no_github.ps1
```

Depois selecione `GitHub Actions` em `Settings > Pages`.

## Autoria

Desenvolvido por **José Gustavo Loureiro Campos Silva**.
