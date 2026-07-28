# Governança, Segurança e LGPD

## Classificação
- **Pública:** endereços de lojas, marca e catálogo público.
- **Interna:** metas, estoque, margem, produtividade e custos.
- **Confidencial:** preço negociado, comissão, contratos e resultados.
- **Pessoal:** dados de clientes, colaboradores e leads.
- **Sensível:** somente quando necessário e legalmente autorizado.

## Controles
- RBAC por domínio, estado, loja e função.
- Row-level security para gestores regionais e lojas.
- Tokenização de CPF, e-mail, telefone e chassi.
- Consentimento e finalidade registrados.
- Retenção e descarte por política.
- Logs de acesso e trilha de auditoria.
- Criptografia em trânsito e repouso.
- Segregação entre desenvolvimento, homologação e produção.

## Qualidade
- Unicidade de venda, lead, ordem e veículo.
- Integridade entre venda, loja, modelo e cliente.
- Receita e custo não negativos.
- Margem dentro de limites plausíveis.
- Datas sem futuro indevido.
- SLA de atualização por domínio.
- Reconciliação diária com ERP/DMS.
