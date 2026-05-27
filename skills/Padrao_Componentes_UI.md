# Skill: Padrão de Componentes UI

**Objetivo:** Garantir consistência visual e reuso de estilos baseados no tema.

### Padrões de Botões:
- **Ação Principal (Confirmar/Salvar):** Deve usar `theme.accent` como fundo e `theme.addBtnText` para o texto.
- **Ação de Cancelamento:** Deve usar `theme.cancelBtn`.
- **Ação Informativa/Navegação:** Deve usar `theme.buttonBlue`.
- **Ícones:** Utilizar `MaterialIcons` com cores vindas do `ThemeContext` (ex: `color={theme.logo}`).

### Padrões de Input:
- Todos os campos de texto devem seguir o estilo `styles.input`.
- O `placeholderTextColor` deve ser condicional: `isDark ? '#858585' : '#999'`.

### Componentes de Acoplamento:
- Usar o componente `ActionButton` para ações rápidas em listas para manter o padrão de tamanho (36x36) e raio (18).