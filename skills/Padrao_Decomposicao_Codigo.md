# Skill: Decomposição de Código e Legibilidade

**Objetivo:** Evitar arquivos extensos e facilitar o entendimento rápido do fluxo.

### Regras:
1. **Limite de Linhas:** Arquivos `.tsx` de páginas não devem ultrapassar 200 linhas de código efetivo.
2. **Extração de Painéis:** Todo painel inferior fica em um arquivo próprio em `components/sheets/` (ex: `SaveListSheet.tsx`), montado sobre o `BottomSheet`.
3. **Componentização de Itens de Lista:** A lógica do `renderItem` de uma lista deve ser extraída para um componente próprio (ex: `ItemRow.tsx`, `ShoppingRow.tsx`).
4. **Separação de Estilos:** Estilos locais complexos devem ser movidos para um arquivo `.styles.ts` ou centralizados no `style.ts` global através do `createStyles`.
5. **Interfaces Centralizadas:** Tipagens de dados (como `Item` ou `SummaryData`) devem ser importadas de `constants.ts` ou arquivos de tipos específicos, nunca definidas dentro da página.