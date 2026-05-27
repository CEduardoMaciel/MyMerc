# Skill: Padrão de Fluxo e Navegação

**Objetivo:** Definir como o usuário se move entre os estados do app.

### Regras de Fluxo:
1. **Navegação de Retorno:** Usar `router.back()` para cancelamentos e `router.replace('/')` para finalizações de fluxo (como após fechar o resumo de compra).
2. **Parâmetros:** Passar estados simples via `useLocalSearchParams` (ex: tipo de ordenação).
3. **Proteção de Tela:** Usar `useKeepAwake` em telas onde o usuário precisa consultar o app constantemente (ex: `confirmacao.tsx`).
4. **Alertas de Saída:** Se houver alterações não salvas (itens temporários ou edições), disparar `Alert` antes de permitir o `router.back()`.
5. **Feedback de Carregamento:** Exibir `ActivityIndicator` com a logo enquanto `loading` for verdadeiro, seguindo o padrão da tela de confirmação.