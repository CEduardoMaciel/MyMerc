# Skill: Padrão de Estrutura de Página

**Objetivo:** Manter a mesma experiência de navegação e layout em todas as telas.

### Anatomia de uma Página no MyMerc:
1. **Topo:** Telas de lista usam `CompactTopBar` (fixo, com ícones à direita e, se preciso, "✕" à esquerda) e `LargeTitle` como cabeçalho da lista. O modo compras usa o próprio topo com a barra de progresso.
2. **Container:** Uso obrigatório de `View` com `styles.container` e `KeyboardAvoidingView` em telas de formulário.
3. **Listas:** Listas agrupadas usam `SectionList` com `stickySectionHeadersEnabled` (o nome do grupo gruda no topo). Listas simples usam `FlatList`. O `keyExtractor` é sempre único (geralmente `item.id`).
4. **Avisos:** Confirmações de ação aparecem no `Snackbar` do rodapé (com Desfazer quando a ação perde dados), não em overlays nem em `Alert`.
5. **Rodapé:** Fixo na base, com o `Snackbar`, os chips de sugestão e a barra de entrada (`EntryBar`). A ação principal da tela é o `Fab`, na mesma linha da barra de entrada (prop `trailing`), escondido com o teclado aberto. Nada flutua sobre a lista.
6. **Teclado:** A tela inteira fica num `KeyboardAvoidingView` (`padding` no iOS, `height` no Android), para o rodapé subir junto com o teclado.

### Tematização:
- Sempre iniciar o componente obtendo o tema via `useAppTheme()` e os estilos via `createStyles(theme)`.