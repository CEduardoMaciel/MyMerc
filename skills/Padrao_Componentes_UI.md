# Skill: Padrão de Componentes UI

**Objetivo:** Garantir consistência visual e reuso de estilos baseados no tema.

### Identidade Visual dos Botões: "Só Ícones"

Botões com texto **não são permitidos**, nem grandes e coloridos ocupando a largura da tela, nem pílulas com ícone + nome. Todo botão do MyMerc é um **ícone redondo**, e o texto da ação existe só no `accessibilityLabel` (lido por leitores de tela).

Use sempre os componentes de `components/common/`. Não crie um `TouchableOpacity` estilizado como botão direto na tela.

| Componente | Quando usar | Aparência |
|---|---|---|
| `IconButton` `variant="filled"` `size="lg"` | **A ação principal** do painel (Salvar, Finalizar, Adicionar) | Círculo de 52px, fundo `theme.accent`, ícone branco |
| `IconButton` (padrão `tonal`) | Ações secundárias, de navegação e de barra (listagens rápidas, menu ⋯, configurações) | Círculo com fundo suave (tom claro da cor) |
| `Fab` | **A ação principal da tela** (ir às compras, finalizar). Some com o teclado aberto | Círculo verde de 52px no fim da barra de entrada, ao lado do enviar (prop `trailing` da `EntryBar`). Não flutua sobre a lista |
| `BottomSheet` | Todo painel: detalhes, salvar, listas, resumo, menu ⋯ (ver "Painéis inferiores") | Painel que sobe da base, com alça, título e "✕" (ou "←") |
| `ModalHeader` | Uso interno do `BottomSheet`. Não usar direto nas telas | Título à esquerda, "✕" (ou "←") à direita |
| `Snackbar` | Aviso no rodapé com uma ação (Desfazer, Mudar). Ver "Agir e permitir desfazer" | Faixa escura com texto e uma ação só com ícone |
| `BannerCarousel` + `BannerCard` | Faixa de banners no início da tela inicial (compra em andamento, itens que faltam, listagens rápidas, listas salvas, convite para salvar, dicas). A regra de quais aparecem e em que ordem fica em `utils/banners.ts` | Cartões coloridos que rolam para o lado; cada um tem uma ação de um toque, e os dispensáveis têm ✕ e o gesto de arrastar para cima |
| `Chip` | Sugestões tocáveis (itens frequentes, autocompletar) | Pílula com texto: é uma sugestão de conteúdo, não um botão de ação |
| `QuantityStepper` | Quantidade do item (− número +). No mínimo, o − vira lixeira | Botões `sm` e o número tocável para digitar |
| `SwipeableRow` | Linha de lista com gestos (ver "Gestos") | Fundo colorido com ícone ao deslizar |
| `CompactTopBar` + `LargeTitle` | Topo das telas de lista: título grande que rola e título compacto fixo | Ver `components/common/LargeTitleHeader.tsx` |

#### Regras
1. **Sem texto em botões.** Escolha um ícone do `MaterialIcons` que represente a ação sem ambiguidade: `check` salvar/confirmar, `add` adicionar, `bookmark-add` gravar lista, `shopping-cart-checkout` ir às compras, `done-all` finalizar, `close` fechar, `arrow-back` voltar, `login` entrar, `undo` desfazer, `more-vert` menu ⋯.
2. **Uma ação principal (`filled`) por tela ou painel.** Na tela ela é o `Fab`. As demais ações são `tonal` ou `ghost`.
3. **Cancelar não é botão no rodapé.** Em painéis, cancelar/fechar é o "✕" do cabeçalho do `BottomSheet`. Use `headerIcon="arrow-back"` quando a ação for voltar para uma etapa anterior. Em telas, use um `IconButton` `close` ou `arrow-back` (variante `ghost`, cor `theme.subtitle`).
4. **Ação principal à direita** (`alignSelf: 'flex-end'` ou no fim de uma linha `space-between`). Nunca `width: '100%'` nem `flex: 1` em botões.
5. **Variantes do `IconButton`:**
   - `tonal` (padrão): fundo com 14% da cor e ícone na cor cheia. Para ações secundárias.
   - `ghost`: sem fundo. Para fechar, voltar, sair e ações de baixa ênfase.
   - `filled`: fundo cheio e ícone branco. Só para a ação principal.
6. **Vermelho (`theme.cancelBtn`) só para ações destrutivas** (excluir, limpar lista), e nunca como fundo cheio. Cancelar usa `theme.subtitle`.
7. **Desabilitado:** passe `disabled`. O componente aplica opacidade 0.35. Não troque a cor para cinza manualmente.
8. **Contadores** ficam no selo do próprio ícone (`badge={n}`), não em `View` montada à mão.
9. **Acessibilidade:** todo `IconButton` exige `accessibilityLabel`, com o texto vindo de `APP_STRINGS.buttons` (ver Regras de Padronização Textual).
10. **Tamanhos:** `sm` (36) dentro de painéis e linhas, `md` (44, padrão) em barras e cabeçalhos, `lg` (52) para a ação principal e ao lado de campos de texto.

#### Exemplo
```tsx
import { BottomSheet, IconButton, Fab } from '../components/common';
import { APP_STRINGS } from '../constants/strings';

{/* Painel: título e "✕" no cabeçalho, ação principal à direita */}
<BottomSheet visible={visible} onClose={onClose} title={APP_STRINGS.sheets.saveList}>
  {/* ...conteúdo... */}
  <IconButton icon="bookmark-add" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.save} onPress={onSave} style={{ alignSelf: 'flex-end' }} />
</BottomSheet>

{/* Ação principal da tela: no fim da barra de entrada, sem cobrir a lista */}
<EntryBar {...entryProps} trailing={<Fab icon="shopping-cart-checkout" accessibilityLabel={APP_STRINGS.buttons.goShopping} onPress={onGoShopping} visible={!keyboardVisible} />} />
```

### Painéis inferiores (no lugar de modais)
Todo diálogo do app é um painel que sobe da base (`components/common/BottomSheet.tsx`, componente próprio sobre `Modal` + Reanimated). Não crie `Modal` centralizado nem `Alert` para escolhas do dia a dia.
- Fecha de quatro jeitos: "✕", arrastar para baixo pela alça ou cabeçalho, tocar fora e o voltar do Android.
- Fechar nunca conclui uma ação. Se fechar tem efeito, ele é só "voltar" (ex.: fechar o resumo volta para a compra; só o `done-all` encerra).
- Use `expandable` para conteúdo longo (listas); sem ele, o painel tem a altura do conteúdo.
- Etapas dentro do mesmo painel (ex.: ver os itens de uma lista salva) trocam o conteúdo e usam `headerIcon="arrow-back"` e `onBackPress`.
- Painéis ficam em `components/sheets/`, um por arquivo.
- O campo de texto do painel fica visível acima do teclado (o `BottomSheet` já cuida disso).

### Agir e permitir desfazer
Ações que perdem dados (excluir item, limpar lista, substituir ou excluir lista salva, Recomeçar compra) **agem na hora** e mostram o `Snackbar` com Desfazer por 5 segundos, em vez de perguntar antes.
- Use `useUndo()` na tela: `undo.showUndo(mensagem, restaurar)`. O `restaurar` volta um retrato do estado tirado antes da ação.
- Só existe um aviso por vez: um novo substitui o anterior, e a ação anterior fica definitiva.
- A ação do aviso também é **só ícone** (`undo` para Desfazer, `drive-file-move` para Mudar a categoria), com `accessibilityLabel`.
- `Alert` fica para erros e limites (nome repetido, máximo de listas).

### Gestos
Todo gesto precisa de um caminho alternativo visível na tela.

| Onde | Gesto | Resultado | Caminho visível |
|---|---|---|---|
| Lista | Deslizar para a esquerda | Fundo vermelho, exclui com Desfazer | − no mínimo vira lixeira; painel de detalhes |
| Lista | Deslizar para a direita ou tocar e segurar o nome | Abre os detalhes (deslizando: fundo azul com lápis). Um toque simples no nome não faz nada, para rolar a lista sem abrir a edição. | — |
| Modo compras | Tocar na linha | Marca ou desmarca | — (a linha inteira é o alvo) |
| Modo compras | Deslizar para a esquerda | Fundo laranja, vai para não encontrados (extra: vermelho, exclui), com Desfazer | Painel de detalhes |
| Modo compras | Deslizar para a direita ou tocar e segurar | Abre os detalhes | — |
| Painéis | Arrastar para baixo | Fecha | "✕" |
| Banners | Arrastar para cima | Dispensa por 3 dias (dica: de vez), com Desfazer | "✕" no canto do banner |

- Use `SwipeableRow` com `onSwipeLeft` e `onSwipeRight`. A ação só dispara quando a linha é solta depois da metade.
- Linhas tocáveis têm pelo menos 56 de altura.

### Vibração
Toda vibração passa por `services/haptics.ts`, com três intensidades fixas:

| Intensidade | Quando |
|---|---|
| `haptics.light()` | Adicionar item, tocar em + e −, marcar item no carrinho |
| `haptics.medium()` | Excluir item ou lista, mandar para não encontrados, desfazer |
| `haptics.success()` | Todos os itens resolvidos no modo compras, compra finalizada |

Não chame `expo-haptics` direto e não vibre em navegação comum (abrir painel, rolar).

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
