# Skill: Padrão de Componentes UI

**Objetivo:** Garantir consistência visual e reuso de estilos baseados no tema.

### Identidade Visual dos Botões: "Só Ícones"

Botões com texto **não são permitidos**, nem grandes e coloridos ocupando a largura da tela, nem pílulas com ícone + nome. Todo botão do MyMerc é um **ícone redondo**, e o texto da ação existe só no `accessibilityLabel` (lido por leitores de tela).

Use sempre os componentes de `components/common/`. Não crie um `TouchableOpacity` estilizado como botão direto na tela.

| Componente | Quando usar | Aparência |
|---|---|---|
| `IconButton` `variant="filled"` `size="lg"` | **A ação principal** da tela ou do modal (Confirmar, Salvar, Finalizar, Adicionar) | Círculo de 52px, fundo `theme.accent`, ícone branco |
| `IconButton` (padrão `tonal`) | Ações secundárias, de navegação e de barra (salvar lista, ordenar, configurações) | Círculo com fundo suave (tom claro da cor) |
| `ModalHeader` | Título de todo modal + botão de fechar | Título à esquerda, "✕" (ou "←") à direita |
| `ActionButton` | Ações rápidas em linhas de lista | Círculo de 36x36 com fundo tonal |

#### Regras
1. **Sem texto em botões.** Escolha um ícone do `MaterialIcons` que represente a ação sem ambiguidade: `check` salvar/confirmar, `add` adicionar, `bookmark-add` gravar lista, `shopping-cart-checkout` ir às compras, `done-all` finalizar, `close` fechar, `arrow-back` voltar, `logout` sair.
2. **Uma ação principal (`filled`) por tela ou modal.** As demais ações são `tonal` ou `ghost`.
3. **Cancelar não é botão no rodapé.** Em modais, cancelar/fechar é o "✕" do `ModalHeader`. Use `closeIcon="arrow-back"` quando a ação for voltar para uma etapa anterior. Em telas, use um `IconButton` `close` ou `arrow-back` (variante `ghost`, cor `theme.subtitle`).
4. **Ação principal à direita** (`alignSelf: 'flex-end'` ou no fim de uma linha `space-between`). Nunca `width: '100%'` nem `flex: 1` em botões.
5. **Variantes do `IconButton`:**
   - `tonal` (padrão): fundo com 14% da cor e ícone na cor cheia. Para ações secundárias.
   - `ghost`: sem fundo. Para fechar, voltar, sair e ações de baixa ênfase.
   - `filled`: fundo cheio e ícone branco. Só para a ação principal.
6. **Vermelho (`theme.cancelBtn`) só para ações destrutivas** (excluir, limpar lista), e nunca como fundo cheio. Cancelar usa `theme.subtitle`.
7. **Desabilitado:** passe `disabled`. O componente aplica opacidade 0.35. Não troque a cor para cinza manualmente.
8. **Contadores** ficam no selo do próprio ícone (`badge={n}`), não em `View` montada à mão.
9. **Acessibilidade:** todo `IconButton` exige `accessibilityLabel`, com o texto vindo de `APP_STRINGS.buttons` (ver Regras de Padronização Textual).
10. **Tamanhos:** `sm` (36) dentro de modais e linhas, `md` (44, padrão) em barras e cabeçalhos, `lg` (52) para a ação principal e ao lado de campos de texto.

#### Exemplo
```tsx
import { IconButton, ModalHeader } from '../components/common';
import { APP_STRINGS } from '../constants/strings';

<ModalHeader title="Editar Item" onClose={onCancel} />
{/* ...conteúdo... */}
<IconButton icon="check" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.save} onPress={onSave} style={{ alignSelf: 'flex-end' }} />

{/* Rodapé de tela: secundária tonal à esquerda + principal filled à direita */}
<View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16 + insets.bottom }}>
  <IconButton icon="bookmark-add" color={theme.orange} accessibilityLabel={APP_STRINGS.buttons.saveList} onPress={onSaveList} />
  <IconButton icon="shopping-cart-checkout" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.confirm} onPress={onConfirm} />
</View>
```

### Área Segura (barra de navegação e status do celular)
O app é desenhado de ponta a ponta (edge-to-edge, padrão no Android desde o SDK 54), então a barra de navegação do sistema fica **por cima** do conteúdo.
- Toda tela com botões ou conteúdo no rodapé deve somar `useSafeAreaInsets().bottom` ao `paddingBottom` do container (ex.: `paddingBottom: 16 + insets.bottom`).
- Elementos fixos no topo somam `insets.top`. Elementos com `position: 'absolute'` encostados em uma borda também somam o inset dessa borda.
- Chame `useSafeAreaInsets()` antes de qualquer `return` antecipado do componente.

### Cores
- **Ação principal:** `theme.accent`.
- **Destrutiva:** `theme.cancelBtn` (só em ícone/tonal).
- **Informativa/Navegação:** `theme.buttonBlue` ou `theme.logo`.
- **Baixa ênfase (fechar, voltar, sair):** `theme.subtitle`.
- **Ícones:** utilizar `MaterialIcons` com cores vindas do `ThemeContext` (ex: `color={theme.logo}`).
- O fundo tonal é gerado por `withAlpha(cor, 0.14)` (`utils/color.ts`). Não fixe cores hexadecimais nos componentes.

### Padrões de Input:
- Todos os campos de texto devem seguir o estilo `styles.input`.
- O `placeholderTextColor` deve ser condicional: `isDark ? '#858585' : '#999'`.
