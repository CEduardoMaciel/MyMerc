# Skill: Padrão de Regras de Negócio

**Objetivo:** Desacoplar a lógica de manipulação de dados da interface (UI).

### Regras:
1. **Hooks Customizados:** Toda manipulação de estado complexa, chamadas ao `storageService` ou cálculos (como o resumo de compras) deve estar em um Hook (ex: `useConfirmationLogic.ts`).
2. **Funções de Manipulação:** A página `.tsx` apenas "chama" funções (ex: `onSave`, `onDelete`). A implementação da lógica de filtro ou salvamento fica dentro do Hook.
3. **Persistência:** Toda alteração permanente deve ser orquestrada pelo `storageService`, garantindo que o `SecureStore` seja atualizado de forma consistente.
4. **Memoização:** Usar `useMemo` para cálculos que dependem de listas grandes (ex: filtrar itens confirmados) para evitar re-renderizações desnecessárias.