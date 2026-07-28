# Contratos de Dados Brasil ↔ China

## Componentes obrigatórios

Cada interface internacional deve registrar:

1. Nome corporativo e finalidade.
2. Owner no Brasil e owner na China.
3. Direção do fluxo.
4. Frequência e janela de processamento.
5. Grão e chave.
6. Campos obrigatórios e regras de domínio.
7. Classificação da informação.
8. Presença de dado pessoal, tokenizado ou agregado.
9. Mecanismo de transferência e criptografia.
10. Prazo de retenção.
11. SLA de entrega e latência.
12. Reconciliação financeira/operacional.
13. Política de reprocessamento.
14. Linhagem e versão do schema.
15. Critérios de bloqueio da publicação.

## Quality gate

Um lote somente é publicado na camada Gold quando:

- Completude ≥ 98%.
- Validade ≥ 97%.
- Reconciliação ≥ 98%.
- Schema aprovado.
- Duplicidade abaixo do limite.
- Janela de entrega cumprida.
- Nenhum campo restrito fora da política.
- Owner notificado em caso de desvio.

## Segregação

- **Global operational data:** produção, VIN, logística e qualidade.
- **Aggregated market data:** vendas, estoque, marketing e NPS.
- **Restricted vehicle data:** VIN token, software, garantia e componente.
- **Local personal data:** permanece na zona brasileira, salvo hipótese formalmente aprovada e controlada.
