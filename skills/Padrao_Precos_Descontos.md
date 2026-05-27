# Lógica de Preços e Descontos - MyMerc

## Cálculos Financeiros
- Sempre utilize tipos de dados decimais fixos (evite `float` para dinheiro).
- O arredondamento deve seguir a regra padrão de duas casas decimais.

## Hierarquia de Descontos
1. Desconto de Cupom (aplicado sobre o subtotal).
2. Desconto de Quantidade (aplicado por item).
3. Desconto de Método de Pagamento (ex: 5% no PIX).
