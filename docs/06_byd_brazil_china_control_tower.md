# BYD Brasil ↔ China — Global Data & Operations Control Tower

## Objetivo

Criar uma torre de controle única para a operação da BYD no Brasil e para a comunicação estruturada com a matriz na China. O produto integra o que a operação brasileira **recebe** da matriz e o que precisa **reportar** de volta.

Todos os números do case são sintéticos. A arquitetura representa uma proposta de portfólio, não um processo interno real da BYD.

## Dados recebidos da China

- Plano de produção e alocação por modelo, versão, fábrica e semana.
- VIN master, configuração do veículo, bateria, hardware e software.
- Embarque, navio, porto, ETA e marcos logísticos.
- Custos de fábrica e referências comerciais em moeda de origem.
- Campanhas OTA, versões de software e elegibilidade.
- Boletins técnicos, garantia, recall e qualidade.
- Peças, lead time, supersession e disponibilidade.
- Roadmap de produto e marcos de homologação.

## Dados reportados pelo Brasil

- Sell-in, sell-out, emplacamentos e cumprimento de meta.
- Estoque por dealer/modelo/status, aging e cobertura.
- Funil de leads, mídia, test-drive, conversão e motivos de perda.
- Preço, desconto, margem e elasticidade.
- NPS, temas de voz do cliente e qualidade percebida.
- Garantia, retorno à oficina, componente, bateria e software.
- Demanda de peças, backorder e disponibilidade.
- Concorrência, preço de mercado e participação demonstrativa.
- Status de homologação, certificações e requisitos locais.

## KPIs executivos

### Comercial
- Target attainment.
- Sell-in e sell-out.
- Forecast accuracy e forecast bias.
- Market mix e receita por modelo.
- Conversão, SLA de leads e cancelamentos.

### Supply Chain
- Production plan, allocation, shipped, arrived, customs released e dealer received.
- Fill rate.
- Lead time China → porto → desembaraço → dealer.
- Estoque em trânsito, cobertura e aging 60/90+.
- Custo logístico e landed cost demonstrativo.

### Qualidade e veículo conectado
- Warranty rate.
- Battery claim PPM.
- Parts fill rate.
- OTA completion.
- Latest software adoption.
- Recall/campaign completion.

### Dados e governança
- Data quality score.
- Completude, validade, pontualidade e reconciliação.
- Schema pass rate.
- Latência de interface.
- Incidentes críticos e reprocessamentos.
- Relatórios enviados no prazo.

## Princípio de privacidade

Sempre que possível, o reporte Brasil → China deve ser agregado. Casos que precisem de granularidade por veículo usam tokenização/pseudonimização e controles adicionais. Dados pessoais diretos não devem compor o fluxo analítico padrão.

## Cadência de gestão

- **Diária:** vendas, estoque, ETA, VIN, qualidade de carga.
- **Semanal:** produção, alocação, garantia, peças, forecast.
- **Mensal:** fechamento executivo, NPS, marketing, concorrência e rentabilidade.
- **Por evento:** OTA, recall, homologação e boletins técnicos.
