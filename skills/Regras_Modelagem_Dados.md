# Regras de Modelagem de Dados - MyMerc

## Convenções de Nomenclatura
- Tabelas e campos devem usar `snake_case` (ex: `preco_unitario`).
- Nomes de tabelas devem estar no plural (ex: `produtos`, `vendedores`).

## Campos Obrigatórios
Todas as entidades principais devem conter:
- `id`: UUID ou Serial.
- `criado_em`: Timestamp da criação.
- `atualizado_em`: Timestamp da última modificação.

## Relacionamentos
- Sempre utilize chaves estrangeiras (Foreign Keys) para garantir a integridade referencial.
- Evite deleções físicas; utilize uma coluna `deletado_em` (Soft Delete) para histórico.
