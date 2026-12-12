# Padrões de Testes - MyMerc

## Tipos de Testes
1. **Unitários:** Devem cobrir a lógica de negócio pura (ex: cálculos de desconto).
2. **Integração:** Devem validar a comunicação com o banco de dados e APIs externas.

## Ferramentas
- `jest` com o preset `jest-expo`. Rodar com `npx jest` dentro de `mobile/`.
- Importar `describe`, `it`, `expect` e `jest` de `@jest/globals` (o TypeScript 6 não carrega os tipos globais do Jest).
- Arquivos em `__tests__/` ao lado do código testado, com o nome `<arquivo>.test.ts`.
- Antes de entregar, rodar também `npx tsc --noEmit`.

## Regras
- Cada nova funcionalidade deve vir acompanhada de ao menos um teste unitário.
- Lógica de regra (interpretar texto, somar itens, sugestões, sessão de compra) fica em funções puras em `utils/` para ser testada sem tela.
- Use Mocks para armazenamento (AsyncStorage, SecureStore) e chamadas de rede externas, para os testes serem rápidos e independentes.
