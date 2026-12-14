# Skill: Organização de Arquivos e Arquitetura de Pastas

**Objetivo:** Garantir que o projeto seja escalável, evitando que pastas fiquem sobrecarregadas e facilitando a localização de recursos por responsabilidade.

### Estrutura de Pastas Obrigatória:

1. **`/app` (Rotas e Telas):**
   - Reservada exclusivamente para o sistema de roteamento (Expo Router).
   - Deve conter apenas os arquivos de definição de páginas (ex: `index.tsx`, `confirmacao.tsx`).
   - Estilos específicos de uma página devem ser movidos para um arquivo `.styles.ts` na mesma pasta se excederem o limite de linhas.

2. **`/components` (UI Reutilizável):**
   - Componentes visuais que não possuem lógica de negócio complexa.
   - **Subpastas:** `common/` (botões, painel, aviso, gestos), `sheets/` (painéis inferiores, um por arquivo), e pastas por tela quando o componente só é usado nela (`home/` para a lista, `shopping/` para o modo compras).

3. **`/hooks` (Lógica de Negócio):**
   - Onde reside a "inteligência" do app.
   - **Hooks Globais:** Lógicas compartilhadas (ex: `useAuthAndDataLoading.ts`).
   - **Hooks de Tela/Domínio:** Lógicas extraídas de páginas específicas para reduzir sua complexidade (ex: `useShoppingList.ts` para a lista, `useShoppingMode.ts` para o modo compras, `useItemEntry.ts` para a barra de entrada).
   - Hooks não importam de componentes. Tipos usados pelos dois ficam em `/utils` ou `/constants`.

4. **`/services` (Infraestrutura e Dados):**
   - Arquivos que lidam com persistência local (`storageService.ts`), chamadas de API ou integração com bibliotecas externas (vibração em `haptics.ts`, Push Notifications, etc).
   - Dados do app ficam no AsyncStorage, sob um dono fixo (`LOCAL_USER` em `app/utils.ts`); o SecureStore só tem restos de versões antigas, lidos pelas migrações. Todo acesso passa pelo `storageService.ts`.

5. **`/constants` (Verdades do Projeto):**
   - Arquivos de configuração global, definições de temas (`ThemeContext.tsx`), interfaces TypeScript (`constants.ts`) e dados estáticos (`sugestoes.ts`).

6. **`/utils` (Utilitários Puros):**
   - Funções auxiliares que recebem uma entrada e retornam uma saída sem efeitos colaterais (ex: `parseItemInput`, `listOps`, `shoppingSession`, `formatQuantity`).
   - Testes ficam em `__tests__/` ao lado do arquivo testado (ex: `utils/__tests__/parseItemInput.test.ts`).

7. **`/assets` (Recursos Estáticos):**
   - Imagens, fontes, ícones e arquivos de animação (Lottie/GIFs).

8. **`/skills` (Documentação Técnica):**
   - Arquivos Markdown que definem os padrões de desenvolvimento do projeto (como este arquivo).

### Regras de Ouro:

- **Co-localização:** Se um componente ou estilo é usado em apenas uma tela, ele pode ficar em uma subpasta dentro da pasta daquela tela em `/app`. Se for usado em duas ou mais, deve ir para `/components`.
- **Nomenclatura de Pastas:** Usar `kebab-case` para pastas (ex: `shopping-list`) e `PascalCase` para arquivos de componentes (ex: `ShoppingRow.tsx`).
- **Interfaces:** Nunca definir interfaces dentro de arquivos de componentes ou hooks se elas representarem modelos de dados (ex: `Item`). Estas devem estar em `/constants` ou em um arquivo `.types.ts` dedicado.

### Fluxo de Dependência:
A dependência deve sempre fluir de fora para dentro:
`App -> Hooks -> Services -> Utils/Constants`

*Uma página em `/app` pode importar de `/hooks`, mas um arquivo em `/utils` nunca deve importar nada de uma página ou hook.*