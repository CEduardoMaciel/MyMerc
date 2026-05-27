# Skill: Padrão de Estrutura de Página

**Objetivo:** Manter a mesma experiência de navegação e layout em todas as telas.

### Anatomia de uma Página no MyMerc:
1. **Header:** Deve conter o componente `<Logo />` e o título da tela com `styles.title` (fontWeight: '900').
2. **Container:** Uso obrigatório de `View` com `styles.container` e `KeyboardAvoidingView` em telas de formulário.
3. **Listas:** Preferir `FlatList` com `keyExtractor` único (geralmente `item.id`).
4. **Overlays:** Usar `ConfirmationOverlay` para feedbacks visuais de sucesso dentro de itens.
5. **Rodapé:** Botões de ação principais fixados na base, geralmente em uma `View` com `flexDirection: 'row'` e `gap: 10`.

### Tematização:
- Sempre iniciar o componente obtendo o tema via `useAppTheme()` e os estilos via `createStyles(theme)`.