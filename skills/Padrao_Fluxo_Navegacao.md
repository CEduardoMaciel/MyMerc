# Skill: Padrão de Fluxo e Navegação

**Objetivo:** Definir como o usuário se move entre os estados do app.

### Regras de Fluxo:
1. **Navegação de Retorno:** Usar `router.back()` para voltar, com `router.replace('/')` como reserva quando não houver tela anterior (`router.canGoBack()`).
2. **Parâmetros:** Passar estados simples via `useLocalSearchParams` (ex: tipo de ordenação).
3. **Proteção de Tela:** Usar `useKeepAwake` em telas onde o usuário precisa consultar o app constantemente (ex: `confirmacao.tsx`).
4. **Sair sem perguntar:** Não há alerta de saída. O que a pessoa fez fica salvo na hora (ex.: o progresso do modo compras é gravado a cada mudança e volta ao reabrir a tela). Ações que perdem dados usam Desfazer (ver Padrão de Componentes UI).
5. **Feedback de Carregamento:** Exibir `ActivityIndicator` centralizado, na cor `theme.accent`, enquanto os dados da tela carregam.
6. **Abertura:** O app não tem perfis nem login. A tela de abertura (animação) aparece toda vez que o app abre, com só dois botões: **Entrar** (vai para a lista) e Configurações. A seta ao lado da saudação, na lista, volta para a tela de abertura (para abrir as Configurações). Não existe "Sair". Tocar numa notificação entra direto na lista e abre o que ela anuncia.
7. **Diálogos:** Escolhas e formulários abrem em painéis inferiores (`BottomSheet`), não em telas novas nem em `Alert`.