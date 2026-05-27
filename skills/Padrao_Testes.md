# Padrões de Testes - MyMerc

## Tipos de Testes
1. **Unitários:** Devem cobrir a lógica de negócio pura (ex: cálculos de desconto).
2. **Integração:** Devem validar a comunicação com o banco de dados e APIs externas.

## Regras
- Cada nova funcionalidade na pasta `skills` deve vir acompanhada de ao menos um teste unitário.
- Use Mocks para chamadas de rede externas para garantir que os testes sejam rápidos e independentes.
