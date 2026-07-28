# Itavema Mobility Intelligence 2.0

Projeto completo de dados para uma operação automotiva multimarca, com uma **BYD Global Data & Operations Control Tower — Brasil ↔ China**.

## Dashboard

Após ativar o GitHub Pages:

**https://jgustavoloureiro.github.io/itavema-byd/**

Para abrir localmente, execute [`index.html`](index.html).

## Escopo

- Visão executiva multimarca.
- Comercial, leads, conversão e SLA.
- Estoque, aging, giro, margem e capital empregado.
- Rede de lojas e desempenho regional.
- Pós-venda, peças, NPS, prazo e retorno.
- Marketing, CPL, CAC e ROAS.
- BYD Brasil ↔ China: meta, forecast, produção, alocação, embarque, porto, desembaraço e dealer.
- Bateria, garantia, peças, software e OTA.
- Contratos e qualidade das interfaces internacionais.
- Engenharia, ciência, arquitetura e governança de dados.

## Estrutura do repositório

```text
itavema-byd/
├── index.html
├── 404.html
├── .nojekyll
├── .github/workflows/deploy-pages.yml
├── data/
│   ├── raw/
│   └── curated/
├── src/
│   ├── etl/
│   └── ml/
├── sql/
├── dbt/
├── airflow/
├── powerbi/
├── docs/
├── tests/
├── workbook/
├── publicar_no_github.ps1
└── GUIA_PUBLICACAO.md
```

## Publicação

Consulte [`GUIA_PUBLICACAO.md`](GUIA_PUBLICACAO.md) ou execute:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\publicar_no_github.ps1
```

## Autoria

Desenvolvido por **José Gustavo Loureiro Campos Silva**.

## Aviso

Projeto independente e não oficial. Todos os dados são sintéticos e destinados a portfólio e demonstração técnica.
