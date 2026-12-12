# Skill: Padrão de Fluxo e Navegação

**Objetivo:** Definir como o usuário se move entre os estados do app.

### Regras de Fluxo:
1. **Navegação de Retorno:** Usar `router.back()` para voltar, com `router.replace('/')` como reserva quando não houver tela anterior (`router.canGoBack()`).
2. **Parâmetros:** Passar estados simples via `useLocalSearchParams` (ex: tipo de ordenação).
3. **Proteção de Tela:** Usar `useKeepAwake` em telas onde o usuário precisa consultar o app constantemente (ex: `confirmacao.tsx`).
4. **Sair sem perguntar:** Não há alerta de saída. O que a pessoa fez fica salvo na hora (ex.: o progresso do modo compras é gravado a cada mudança e volta ao reabrir a tela). Ações que perdem dados usam Desfazer (ver Padrão de Componentes UI).
5. **Feedback de Carregamento:** Exibir `ActivityIndicator` centralizado, na cor `theme.accent`, enquanto os dados da tela carregam.
6. **Perfis:** A tela de perfis aparece só no primeiro uso ou pelo **Trocar perfil** do menu ⋯. O perfil escolhido vira o padrão, e as próximas aberturas vão direto para a lista dele. Não existe "Sair".
7. **Diálogos:** Escolhas e formulários abrem em painéis inferiores (`BottomSheet`), não em telas novas nem em `Alert`.