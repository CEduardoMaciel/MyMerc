# MyMerc — Requisitos de usabilidade mobile

12/12/2026 · Versão editável: https://claude.ai/artifact/7U88gURTnEmSJDojD3FZis

## Visão geral

O MyMerc vai trocar a usabilidade de formulário de desktop por padrões de app móvel atuais: digitar menos, tocar e deslizar mais, e manter as ações ao alcance do polegar. As mudanças são feitas na branch `melhorias-usabilidade`, criada a partir de `correcoes-reinicio-atividade-app` (que já traz os botões só com ícones e a área segura do Android).

**Para quem é este documento:** para o dono do produto acompanhar, tela por tela, como o app vai se comportar depois das mudanças, e para servir de base de requisitos na implementação.

**Como ler:**

- Cada requisito tem um código (RF01, RF02…), o **comportamento esperado** descrito do ponto de vista de quem usa, **regras** numeradas e **critérios de aceite** em forma de checklist.
- Os critérios de aceite são o que deve ser testado no celular para considerar o requisito pronto.
- Termos de mobile que podem ser novos para quem vem do desktop aparecem explicados na primeira vez que surgem.

**Escopo:** tela inicial (lista de compras), entrada de itens, modais, modo compras (tela de confirmação) e alguns detalhes gerais. Backend, sincronização entre aparelhos e preços ficam fora (ver a última seção).

## Como o app funciona hoje

Hoje adicionar um item exige 4 toques e 2 campos, e a lista se comporta como uma árvore de pastas. A tabela resume os pontos que motivam as mudanças.

| Área | Como é hoje | Por que incomoda no celular |
| --- | --- | --- |
| Entrada de item | Campo "Nome do item" no topo, campo "Quantidade" ao lado e botão "+". Sugestões numa lista suspensa embaixo do campo. | Dois campos para um item. O topo da tela fica longe do polegar. A lista suspensa cobre a lista de compras. |
| Item sem categoria | Abre o modal "Selecione o Grupo" e trava a digitação até escolher. | Interrompe o fluxo justamente quando a pessoa está anotando vários itens seguidos. |
| Cabeçalho da lista | Texto "Sua lista (N)" com ícones de ordenar e limpar ao lado. | Informação pouco útil ocupando espaço nobre. |
| Grupos | Categorias começam fechadas e abrem com toque, como pastas. | Exige toques extras para ver a própria lista. Rolar é o gesto natural no celular. |
| Linha do item | Ícones de editar e excluir; editar abre um modal para trocar a quantidade. | Mudar de 1 para 2 leva 3 toques e uma digitação. |
| Confirmações | Alertas "Tem certeza?" para limpar a lista e excluir. | Padrão de desktop. No celular o padrão é agir na hora e oferecer "Desfazer". |
| Modais | Caixas no meio da tela com fundo escuro. | Ficam longe do polegar e não fecham com gesto. |
| Modo compras | Cada item tem 3 ou 4 botões (comprado, editar, não comprado, excluir). | No mercado, com uma mão no carrinho, botões pequenos e repetidos geram toques errados. |
| Entrada no app | Tela de perfis toda vez que o app abre sem sessão. | Quase sempre é o mesmo perfil. |

## Princípios de usabilidade

Toda decisão deste documento segue estes seis princípios. Quando surgir uma dúvida na implementação, eles desempatam.

1. **Zona do polegar.** A parte de baixo da tela é a mais fácil de alcançar com uma mão. Ações frequentes (adicionar item, confirmar) ficam embaixo. O topo fica para informação e ações raras.
2. **Digitar o mínimo.** O app deduz o que puder: quantidade, unidade e categoria saem do próprio texto ou do histórico. Tocar numa sugestão vale mais que digitar.
3. **Não interromper.** Nada abre um modal no meio de uma sequência de ações. Se o app não sabe algo (ex.: a categoria), ele escolhe um padrão e deixa corrigir depois.
4. **Agir e permitir desfazer.** Em vez de perguntar "Tem certeza?", a ação acontece na hora e um aviso no rodapé (*snackbar*: uma faixa temporária com uma mensagem e um botão) oferece **Desfazer** por 5 segundos.
5. **Gestos para ações da linha.** Deslizar e tocar e segurar substituem os botões repetidos em cada linha. Todo gesto tem um caminho alternativo visível, para quem não conhece o gesto.
6. **Painéis que sobem de baixo.** Edições e listas auxiliares abrem num *bottom sheet* (painel que sobe da borda inferior e fecha arrastando para baixo), e não numa caixa no meio da tela.

O padrão visual já definido continua valendo: botões só com ícone, uma ação principal por tela e respeito à área segura do Android (ver `skills/Padrao_Componentes_UI.md`).

## RF01 — Barra de entrada única

Um único campo, preso na parte de baixo da tela, substitui os campos "Nome do item" e "Quantidade" e o botão "+". A pessoa escreve o item do jeito que falaria ("2 leite") e o app separa nome, quantidade e unidade.

### Comportamento esperado

1. Na tela inicial, a barra fica sempre visível no rodapé, com o texto de exemplo "Adicionar item… ex.: 2 leite".
2. Ao tocar nela, o teclado abre e a barra sobe junto, ficando colada em cima do teclado (como a caixa de mensagem de um app de conversa).
3. Enquanto a pessoa digita, aparecem chips de sugestão logo acima da barra (ver RF02).
4. Ao tocar no botão de enviar (ícone de seta para cima, à direita da barra) ou na tecla Enter do teclado, o item entra na lista.
5. O campo limpa e **o teclado continua aberto**, pronto para o próximo item.
6. O item novo aparece na lista com uma animação curta, o celular vibra de leve e um aviso no rodapé confirma: "Leite adicionado em Alimentício · Mudar" (o "Mudar" é do RF03).
7. Para fechar o teclado, a pessoa toca fora da barra ou arrasta a lista para baixo.

### Regras de interpretação do texto

A regra central: **um número no início é quantidade; um número com unidade no fim descreve o produto.** "Arroz 5kg" é um pacote de arroz de 5 kg, e não 5 kg de arroz.

1. **Número no início = quantidade.** "2 leite" → 2 Leite. Aceita vírgula ou ponto como decimal: "1,5 carne" e "1.5 carne" dão 1,5.
2. **Número com unidade no início = quantidade + unidade.** "1,5 kg carne" ou "1,5kg carne" → 1,5 kg de Carne.
3. **Número sozinho no fim = quantidade.** "leite 2" → 2 Leite.
4. **Notação com x = quantidade**, no início ou no fim: "2x leite", "leite x2", "leite 2x" → 2 Leite.
5. **Número com unidade no fim fica no nome.** "arroz 5kg" → 1 Arroz 5kg. "coca 2l" → 1 Coca 2L.
6. **Sem número de quantidade = 1 unidade.** "pão" → 1 Pão.
7. **Unidades reconhecidas:** un, und, unid; kg, g; l, lt, ml; pct, pacote; cx, caixa; dz, dúzia; bdj, bandeja. Plural e maiúsculas são aceitos ("2 pacotes", "2 KG").
8. **Nome:** o que sobra depois de tirar a quantidade, com espaços extras removidos e a primeira letra maiúscula. Máximo de 60 caracteres.
9. **Quantidade zero ou negativa** é ignorada e vira 1.
10. **Campo vazio ou só com número:** o botão de enviar fica desabilitado.

| O que a pessoa digita | Nome | Quantidade | Unidade |
| --- | --- | --- | --- |
| pão | Pão | 1 | un |
| 2 leite | Leite | 2 | un |
| leite 2 | Leite | 2 | un |
| 2x leite | Leite | 2 | un |
| 1,5 kg carne moída | Carne moída | 1,5 | kg |
| 500g queijo | Queijo | 500 | g |
| 3 pct biscoito | Biscoito | 3 | pct |
| arroz 5kg | Arroz 5kg | 1 | un |
| 2 arroz 5kg | Arroz 5kg | 2 | un |
| coca 2l | Coca 2L | 1 | un |
| 1 dz ovos | Ovos | 1 | dz |

### Item que já está na lista

Hoje o app abre um alerta perguntando se quer editar. Passa a ser assim:

1. Se o nome já existe na lista (ignorando maiúsculas e acentos) **e a unidade é a mesma**, a quantidade é **somada**: Leite 2 + "1 leite" = Leite 3.
2. O aviso no rodapé mostra a mudança: "Leite: 2 → 3 · Desfazer".
3. Se a unidade for diferente (Carne 1 kg e "500g carne"), entra como um item separado.

### Critérios de aceite

- [ ] A barra fica no rodapé, acima da barra de navegação do Android, e sobe junto com o teclado.
- [ ] Todos os exemplos da tabela geram exatamente o nome, a quantidade e a unidade mostrados.
- [ ] Depois de adicionar, o campo fica vazio e o teclado continua aberto.
- [ ] Enter no teclado adiciona o item, igual ao botão.
- [ ] Um item repetido soma a quantidade e oferece Desfazer.
- [ ] Os campos antigos de nome e quantidade e o botão "+" não existem mais na tela inicial.

## RF02 — Sugestões em chips

As sugestões deixam de ser uma lista suspensa e viram **chips**: pequenas etiquetas tocáveis, lado a lado numa faixa que rola para o lado, logo acima da barra de entrada. Um toque num chip adiciona o item direto, sem confirmar.

### De onde vêm as sugestões

1. **Histórico do perfil:** todo item adicionado à lista é registrado com o número de vezes que foi usado, a data do último uso, a categoria e a unidade. Cada perfil tem o seu histórico.
2. **Catálogo fixo:** a lista de produtos que o app já tem hoje (`sugestoes.ts`), organizada por categoria.

### O que aparece e em que ordem

1. **Campo vazio e com foco:** até 8 chips com os itens **mais frequentes** do histórico que ainda não estão na lista. Perfil novo, sem histórico: a faixa não aparece.
2. **Enquanto digita:** até 8 chips que combinam com o texto digitado, ignorando maiúsculas, acentos e a quantidade digitada ("2 lei" busca por "lei").
3. **Ordem dos resultados:** primeiro os nomes que **começam** com o texto, depois os que o **contêm**. Em cada grupo, os mais usados primeiro; empate, ordem alfabética. Itens do histórico vêm antes dos itens só do catálogo.
4. **Item que já está na lista:** aparece com um pequeno ✓ no chip. Tocar nele soma a quantidade (mesma regra do RF01).
5. **Nada combina:** a faixa some e vale o que estiver digitado.

### Tocar num chip

1. O item entra com o nome do chip, a categoria e a unidade do histórico (ou do catálogo).
2. Se a pessoa já tinha digitado uma quantidade, ela é mantida: "3 ban" + chip "Banana" → 3 Banana.
3. Sem quantidade digitada: 1 unidade.
4. Depois do toque, o campo limpa e o teclado continua aberto, como no RF01.

### Critérios de aceite

- [ ] Com o campo vazio, aparecem os itens mais usados do perfil, sem os que já estão na lista.
- [ ] Digitar "acu" sugere "Açúcar" (sem acento) e "2 acu" também.
- [ ] Um toque no chip adiciona o item sem abrir nada e mantém a quantidade digitada.
- [ ] A faixa rola para o lado e não cobre a lista.
- [ ] Um item usado em várias compras sobe na ordem das sugestões.

## RF03 — Categoria automática sem interrupção

O modal "Selecione o Grupo" deixa de abrir durante a digitação. O app sempre escolhe uma categoria na hora e deixa a pessoa corrigir depois, com um toque, sem parar o que está fazendo.

### Como a categoria é escolhida

O app tenta nesta ordem e para na primeira que encontrar:

1. **Histórico do perfil:** a categoria usada da última vez para esse nome. Isso inclui correções feitas pela pessoa.
2. **Catálogo fixo:** a categoria do produto em `sugestoes.ts`, comparando sem acentos e sem maiúsculas.
3. **Catálogo por palavra:** se o nome tem mais de uma palavra, procura a primeira palavra no catálogo ("Queijo prato fatiado" → "Queijo" → Frios).
4. **Nenhuma:** vai para **Outros**.

### Como a pessoa corrige

1. O aviso que aparece depois de adicionar mostra a categoria escolhida e um botão: "Kombucha adicionado em Outros · **Mudar**".
2. Tocar em **Mudar** abre um painel inferior com as 10 categorias em grade (ícone + nome). Um toque move o item e fecha o painel.
3. A correção também fica disponível depois, pelo painel de detalhes do item (RF04).
4. **Aprendizado:** a categoria corrigida é gravada no histórico do perfil. Da próxima vez que o mesmo nome for adicionado, ele já entra na categoria certa.

### Critérios de aceite

- [ ] Adicionar um item fora do catálogo não abre nenhum modal e o item entra em Outros.
- [ ] O aviso mostra a categoria escolhida e o botão Mudar.
- [ ] Depois de mudar "Kombucha" para Bebidas, adicionar "kombucha" de novo já entra em Bebidas.
- [ ] "Queijo prato fatiado" entra em Frios sem precisar de correção.

## RF04 — Tela da lista

A tela inicial passa a ter três faixas: um cabeçalho enxuto no topo, a lista rolável no meio e a barra de entrada no rodapé. O texto "Sua lista (N)" sai, os grupos ficam sempre abertos e as ações de cada item viram controle de quantidade e gestos.

> **Esboço da nova tela:** o desenho com todas as partes anotadas está na versão editável do documento (link no topo). De cima para baixo: ícones de listas salvas, listagens rápidas e menu ⋯; título grande "Compras" com o resumo "12 itens · 4 categorias"; grupos abertos ("Alimentício · 2") com linhas que têm o controle "− 1 un +"; uma linha deslizada para a esquerda mostrando a lixeira vermelha; o aviso "Leite: 2 → 3 · Desfazer"; o botão flutuante verde de carrinho; a faixa de chips (Leite ✓, Pão, Café, Ovos); e a barra "Adicionar item… ex.: 2 leite" com o botão de enviar.

O esboço mostra a tela com o teclado fechado. Com o teclado aberto, o botão Ir às compras some e a barra de entrada e os chips sobem colados ao teclado.

### Cabeçalho

1. **Título grande** "Compras" e, embaixo, um subtítulo discreto com o resumo: "12 itens · 4 categorias". Lista vazia: só o título.
2. **Título que encolhe:** ao rolar a lista para cima, o título grande diminui e vira uma barra compacta fixa no topo. Ao voltar ao início, ele cresce de novo. É o padrão *large title* do iOS e do Android atual.
3. **Ícones à direita:** listas salvas (com contador), listagens rápidas (com contador, só quando existem) e o menu **⋯** (três pontos).
4. O nome do perfil sai do cabeçalho e vai para o menu ⋯.
5. Decidido (12/12/2026): o menu ⋯ e o botão de compartilhar a lista ficam na linha do resumo, logo acima dos itens, e não no topo. No topo eles pareciam ações do app, não da lista. O compartilhar só aparece com a lista não vazia. O topo fica só com as listagens rápidas.
6. Decidido (12/12/2026): a lista precisa mostrar o máximo de itens, porque lista de compras costuma ser longa. Na tela da lista, a linha do item tem 48 pt (antes 56) e o cabeçalho de grupo é mais baixo. Menos que 48 pt aumentaria os toques errados no − e no +. O modo compras mantém as linhas de 56 pt, porque ali a pessoa está andando com o carrinho. A saudação fica acima dos banners; o resumo da lista, com compartilhar e ⋯, fica abaixo deles, colado nos itens.

### Menu ⋯

Abre um painel inferior com as ações menos frequentes, cada uma com ícone e nome (aqui o texto é necessário, porque é um menu):

| Ação | O que faz |
| --- | --- |
| Ordenar: por categoria / A a Z | Alterna a ordem dos itens dentro de cada grupo. A opção ativa aparece marcada. |
| Salvar lista | Abre o painel de salvar com nome (hoje é o ícone de marcador no rodapé). |
| Limpar lista | Apaga todos os itens na hora e mostra "Lista limpa · Desfazer". Sem alerta de confirmação. |
| Trocar perfil (nome do perfil atual) | Sai do perfil atual e volta para a tela de perfis. |

Decidido (12/12/2026): Configurações saiu do menu ⋯. Ela fica só na tela de perfis, que já tem o botão de engrenagem.

### Grupos (categorias)

1. Todos os grupos aparecem **abertos**. A lista é uma rolagem contínua.
2. O cabeçalho de cada grupo (ícone + nome + quantidade de itens, ex.: "Frios · 3") **gruda no topo** enquanto os itens daquele grupo passam por baixo (*sticky header*).
3. Visual leve: sem caixa colorida e sem borda grossa. Só ícone e texto em destaque.
4. Tocar no cabeçalho recolhe ou abre o grupo, para quem quiser esconder um grupo já conferido. Ao abrir o app, tudo volta aberto.
5. Grupos vazios não aparecem.

### Linha do item

1. **À esquerda:** o nome do item.
2. **À direita:** o controle de quantidade **− 2 un +** (*stepper*: um número entre dois botões de diminuir e aumentar).
3. **+ e −** mudam a quantidade em 1, em qualquer unidade. Cada toque vibra de leve.
4. Quando a quantidade está no mínimo, o **−** vira uma **lixeira**. Tocar nela remove o item, com Desfazer.
5. **Segurar o número** (no painel de detalhes, tocar) transforma ele num campo com teclado numérico, para digitar valores como 1,5 ou 12. Enter ou tocar fora confirma.
6. **Segurar o nome** abre o painel de detalhes do item (RF05): nome, quantidade, unidade e categoria, todos editáveis.

### Gestos

| Gesto | Resultado | Caminho alternativo visível |
| --- | --- | --- |
| Deslizar a linha para a esquerda | Aparece um fundo vermelho com lixeira. Soltar depois da metade exclui o item, com Desfazer. | Lixeira no lugar do −, ou Excluir no painel de detalhes |
| Deslizar a linha para a direita | Aparece um fundo azul com lápis. Soltar depois da metade abre o painel de detalhes. | Segurar o nome |
| Arrastar a lista para baixo | Fecha o teclado, se estiver aberto. | Tocar fora da barra de entrada |

### Desfazer

1. Valem com Desfazer: excluir um item, limpar a lista, somar um item repetido (RF01) e mudar a categoria (RF03).
2. O aviso aparece no rodapé, acima da barra de entrada, por **5 segundos**.
3. Só um aviso por vez. Um novo aviso substitui o anterior, e a ação anterior fica definitiva.
4. Tocar em **Desfazer** devolve a lista exatamente ao estado anterior, incluindo a posição do item.

### Botão "Ir às compras"

1. A ação principal da tela (hoje o botão de carrinho no rodapé) vira um **botão flutuante** (*FAB*: círculo verde que flutua sobre a lista), no canto inferior direito, logo acima da barra de entrada.
2. Ele some enquanto o teclado está aberto, para não competir com o botão de enviar.
3. Desabilitado quando a lista está vazia.

### Critérios de aceite

- [ ] O texto "Sua lista (N)" não existe mais. O resumo aparece no subtítulo e o título encolhe ao rolar.
- [ ] Ordenar, salvar lista, limpar lista e trocar perfil estão no menu ⋯, na linha do resumo, ao lado do compartilhar. Configurações fica na barra do topo.
- [ ] Os grupos abrem por padrão e o nome do grupo gruda no topo ao rolar.
- [ ] \+ e − mudam a quantidade sem abrir nada. Com quantidade mínima, o − vira lixeira.
- [ ] Segurar o número permite digitar 1,5. Um toque simples no item não edita nada.
- [ ] Deslizar para a esquerda exclui, deslizar para a direita abre os detalhes.
- [ ] Limpar a lista e excluir item não mostram alerta. Desfazer restaura tudo.
- [ ] O botão Ir às compras some com o teclado aberto e fica desabilitado com a lista vazia.

## RF05 — Painéis inferiores no lugar de modais

Todos os modais centralizados viram *bottom sheets*: painéis que sobem da borda de baixo, ficam ao alcance do polegar e fecham com um gesto. Os alertas do sistema ficam só para erros.

### Comportamento comum a todos os painéis

1. Sobem de baixo com animação e escurecem o resto da tela.
2. Têm uma alça (tracinho cinza) no topo, que indica que podem ser arrastados.
3. **Fecham** de três jeitos: arrastando para baixo, tocando na área escurecida ou com o botão voltar do Android.
4. Quando um campo de texto do painel recebe foco, o painel sobe junto com o teclado, sem esconder o campo.
5. Painéis com lista longa (listas salvas, não comprados) abrem até a metade da tela e podem ser arrastados para cima até quase a tela toda.
6. A ação principal fica no canto inferior direito, como ícone, seguindo o padrão visual atual.
7. Alterar dados dentro de um painel e fechar sem confirmar **descarta** a alteração, exceto o controle de quantidade, que salva na hora.

### De modal para painel

| Modal de hoje | Painel novo | O que muda |
| --- | --- | --- |
| Editar Item | Detalhes do item | Passa a editar nome, quantidade (stepper), unidade (chips) e categoria (grade), com um botão Excluir. |
| Selecione o Grupo | Escolher categoria | Só abre quando a pessoa toca em Mudar (RF03), nunca sozinho. |
| Salvar Lista Atual | Salvar lista | Mesmo conteúdo, aberto pelo menu ⋯. |
| Listas Salvas + prévia | Listas salvas | A prévia abre dentro do mesmo painel, com seta de voltar, em vez de um segundo modal. |

Decidido (12/12/2026): quando há banners dispensados escondidos, aparece à direita da saudação um botão pequeno com o ícone de restaurar e o número deles. Ele balança de tempos em tempos (parado se o celular pede menos animação). Tocar traz os banners de volta, com Desfazer, e o app esquece que eles foram dispensados.

Decidido (12/12/2026): o banner de dicas fica sempre na faixa e não pode ser dispensado (sem ✕ e sem arrastar). Ele reveza umas 30 dicas sozinho, uma a cada 6 segundos, e tocar passa para a próxima. Ele não conta no limite de banners dinâmicos.

Decidido (12/12/2026): as listas salvas aparecem num banner só, "Suas listas salvas", com os nomes delas, e não mais um banner por lista. Tocar no banner abre o painel Listas salvas; escolher uma lista mostra os itens no mesmo painel, com seta de voltar, e as ações usar, compartilhar e excluir.
| Listagens Rápidas | Listagens rápidas | Mesmo conteúdo. Substituir a lista atual passa a usar Desfazer em vez de alerta. |
| Editar Quantidade, Item Extra, Salvar Itens Comprados, Não Comprados, Resumo (modo compras) | Painéis equivalentes | Mesmo conteúdo e mesmas regras deste requisito. |

### Alertas que continuam

O alerta do sistema só permanece para erros e limites, por exemplo "Máximo de 5 compras salvas" e "Não foi possível salvar". Perguntas de confirmação viram ação + Desfazer.

### Critérios de aceite

- [ ] Nenhum modal centralizado sobra no app, exceto alertas de erro.
- [ ] Todo painel fecha arrastando para baixo, tocando fora e com o voltar do Android.
- [ ] O campo de nome do painel Salvar lista fica visível acima do teclado.
- [ ] A prévia de uma lista salva abre e volta dentro do mesmo painel.

## RF06 — Modo compras

No mercado, a pessoa marca um item tocando em qualquer ponto da linha, e não mais num botão pequeno. Os 3 ou 4 botões por item somem, uma barra de progresso mostra quanto falta e o progresso fica salvo se a pessoa sair da tela.

### Topo da tela

1. Barra de progresso fina com o texto "8 de 20 no carrinho". Itens deixados para comprar depois contam como resolvidos na barra, mas não no texto.
2. À direita: o ícone de relógio laranja com o contador de Comprar depois e o menu ⋯.
3. À esquerda: ✕ para voltar à lista.

### Linha do item

1. **À esquerda:** um círculo vazio. **No meio:** o nome, maior que na lista (17 pt). **À direita:** a quantidade e a unidade, só para leitura.
2. A linha inteira tem pelo menos 56 pt de altura, para acertar o toque andando com o carrinho.
3. Itens extras (adicionados durante a compra) mostram uma estrela antes do nome, como hoje.

### Marcar e desmarcar

1. **Tocar em qualquer ponto da linha** marca o item como comprado: o círculo fica verde com ✓, o nome fica riscado e o celular vibra.
2. Meio segundo depois, a linha desce para a seção **No carrinho**, no fim da lista, com aparência esmaecida. Esse atraso deixa a pessoa ver o que marcou.
3. Tocar de novo num item do carrinho desmarca e ele volta ao seu grupo.
4. Os grupos funcionam como na lista (RF04): abertos, com o nome grudando no topo. Um grupo com tudo resolvido se recolhe sozinho.

### Gestos

| Gesto | Resultado | Caminho alternativo visível |
| --- | --- | --- |
| Deslizar para a esquerda | Fundo laranja com um relógio. O item vai para Comprar depois, com Desfazer. Em item extra, o fundo é vermelho e o item é excluído. | Painel de detalhes do item |
| Deslizar para a direita | Fundo azul com lápis. Abre o painel de detalhes para mudar a quantidade. | Tocar e segurar a linha |
| Tocar e segurar | Abre o painel de detalhes. | — |

### Adicionar item extra

A mesma barra de entrada do RF01 fica no rodapé, com as mesmas regras de quantidade e sugestões. O item entra como extra (com estrela), sem afetar a lista original, como hoje.

### Finalizar

1. O botão de finalizar (ícone ✓✓) é um botão flutuante no canto inferior direito, e some com o teclado aberto.
2. Quando todos os itens estão resolvidos, o celular vibra, a barra de progresso fica completa e o botão pulsa uma vez para chamar atenção.
3. Tocar em finalizar segue o fluxo atual (salvar itens comprados, resumo, gerar listagem rápida), agora em painéis inferiores (RF05).

### Sair no meio da compra

1. O ✕ volta para a lista **sem perguntar e sem perder nada**: o progresso da compra fica salvo no aparelho.
2. Ao entrar de novo no modo compras, tudo continua de onde parou.
3. **Recomeçar compra**, no menu ⋯, desmarca todos os itens e remove os extras, com Desfazer.

### Critérios de aceite

- [ ] Um toque em qualquer ponto da linha marca o item, com vibração, e ele desce para No carrinho.
- [ ] Tocar num item do carrinho devolve ele ao grupo.
- [ ] Deslizar para a esquerda manda para Comprar depois e o contador do relógio aumenta.
- [ ] A barra de progresso e o texto "X de Y no carrinho" se atualizam a cada marcação.
- [ ] Sair pelo ✕ e voltar mantém todas as marcações e itens extras.
- [ ] As linhas têm pelo menos 56 pt de altura e nenhum botão por item.

## RF07 — Detalhes gerais

Três ajustes menores completam a experiência: trocar perfil em vez de sair, uma tela vazia que ajuda a começar e vibração consistente.

### Trocar perfil em vez de sair

1. **Hoje:** o app já entra direto na lista quando a pessoa não tocou em Sair. Depois de Sair, a tela de perfis aparece a cada abertura.
2. **Passa a ser:** o botão Sair deixa de existir. No lugar dele, **Trocar perfil** (menu ⋯) leva à tela de perfis, e o perfil escolhido ali vira o novo padrão.
3. A tela de perfis aparece só no primeiro uso ou pelo Trocar perfil. A animação de abertura continua, mas termina na lista.

### Tela vazia

Com a lista vazia, o meio da tela mostra:

1. Um ícone grande de carrinho em tom suave e a frase "Sua lista está vazia".
2. Abaixo, "Comece pelos itens que você mais compra" e até 8 chips com os mais frequentes do histórico (RF02). Um toque adiciona.
3. Perfil sem histórico: a frase vira "Digite o primeiro item lá embaixo, ex.: 2 leite", com uma seta discreta apontando para a barra de entrada.

### Vibração

Toda vibração usa a biblioteca `expo-haptics`, que já está instalada, com três intensidades fixas:

| Intensidade | Quando |
| --- | --- |
| Leve | Adicionar item, tocar em + e −, marcar item no carrinho |
| Média | Excluir item, mandar para Comprar depois, desfazer |
| Sucesso | Todos os itens resolvidos no modo compras, compra finalizada |

### Critérios de aceite

- [ ] Fechar e abrir o app leva direto à lista do último perfil.
- [ ] Trocar perfil pelo menu ⋯ leva à tela de perfis.
- [ ] A lista vazia mostra os chips de frequentes, e um toque adiciona o item.
- [ ] As vibrações seguem a tabela de intensidades.

## Impacto técnico

A maior parte usa bibliotecas que o projeto já tem. A mudança de maior risco é o armazenamento: histórico e progresso da compra não cabem bem no `expo-secure-store`.

### Bibliotecas

| Necessidade | Biblioteca | Situação |
| --- | --- | --- |
| Gestos de deslizar na linha | `react-native-gesture-handler` (componente `ReanimatedSwipeable`) | Já instalada |
| Animações (título que encolhe, entrada de item) | `react-native-reanimated` | Já instalada |
| Vibração | `expo-haptics` | Já instalada |
| Cabeçalho de grupo que gruda no topo | `SectionList` do React Native | Nativo, sem instalar nada |
| Painéis inferiores | `@gorhom/bottom-sheet` | Nova. Confirmar compatibilidade com Reanimated 4 e SDK 58 antes de adotar; alternativa é um painel próprio sobre `Modal` + Reanimated |
| Barra presa acima do teclado | `react-native-keyboard-controller` ou `KeyboardAvoidingView` | Confirmar se a primeira roda no Expo Go; se não, usar a segunda, que é nativa |
| Armazenamento de histórico e progresso | `@react-native-async-storage/async-storage` | Nova, disponível no Expo Go |

Toda biblioteca nova precisa funcionar no **Expo Go**, que é como o app é testado hoje.

### Armazenamento

Hoje listas, listas salvas e listagens rápidas ficam no `expo-secure-store`, que é feito para senhas e tokens e tem limite de cerca de 2 KB por valor. Uma lista grande já pode passar desse limite, e o histórico de itens passaria com certeza.

- Dados que não são sensíveis (lista, histórico, progresso da compra, configurações) vão para o AsyncStorage.
- Na primeira abertura depois da atualização, o app copia o que estiver no SecureStore para o AsyncStorage e apaga a cópia antiga. Nenhum dado do usuário se perde.
- Todo acesso continua passando pelo `services/storageService.ts`.

### Modelo de dados

| Dado | Mudança |
| --- | --- |
| `Item.quantidade` | Passa de texto para número. Itens antigos salvos como texto são convertidos ao carregar. |
| `Item.unidade` | Novo campo: `un`, `kg`, `g`, `l`, `ml`, `pct`, `cx`, `dz`, `bdj`. Padrão `un`. |
| Histórico do perfil | Novo: por nome normalizado, guarda nome exibido, categoria, unidade, vezes usado e data do último uso. |
| Sessão de compra | Novo: estado de cada item no modo compras e itens extras, salvo a cada mudança. |

### Organização do código

Segue o `skills/Padrao_Organizacao_Projeto.md`:

- `utils/parseItemInput.ts`: a interpretação do texto do RF01, como função pura (entra texto, sai nome, quantidade e unidade). É a parte mais fácil de testar e a que mais tem regra.
- `hooks/`: `useItemHistory` (histórico e sugestões), `useUndo` (aviso com Desfazer), `useShoppingSession` (progresso do modo compras).
- `components/common/`: `BottomSheet`, `Snackbar`, `Chip`, `QuantityStepper`, `SwipeableRow`, `Fab`, `LargeTitleHeader`.
- `components/home/`: `EntryBar`, `SuggestionChips`, `EmptyState`.
- `useShoppingList.ts` e `useSavedLists.ts`, que hoje estão soltos na raiz do `mobile/`, vão para `hooks/`.

### Testes

O projeto ainda não tem testes automatizados. A proposta é configurar o `jest-expo` e começar pelo `parseItemInput`, com um caso de teste para cada linha da tabela do RF01, como pede o `skills/Padrao_Testes.md`.

## Plano de entrega

O trabalho é dividido em 6 etapas, cada uma testável no Expo Go e com seu próprio commit na branch `melhorias-usabilidade`. Cada etapa só começa depois que a anterior foi testada no celular e aprovada.

1. **Base técnica.** Migração do armazenamento para o AsyncStorage, campos `unidade` e `quantidade` numérica, mudança dos hooks soltos para `hooks/`, configuração do `jest-expo` e o `parseItemInput` com testes.
    - Pronto quando: o app abre com as listas antigas intactas e todos os casos da tabela do RF01 passam nos testes.
    - Nada muda visualmente nesta etapa.
2. **Entrada de itens (RF01, RF02, RF03).** Barra de entrada no rodapé, chips de sugestão, histórico do perfil, categoria automática e o aviso com Desfazer e Mudar.
    - Pronto quando: os critérios de aceite do RF01, RF02 e RF03 passam.
3. **Tela da lista (RF04 e tela vazia do RF07).** Título grande, menu ⋯, grupos abertos com cabeçalho fixo, controle de quantidade, gestos de deslizar, botão flutuante Ir às compras e tela vazia.
    - Pronto quando: os critérios do RF04 passam.
4. **Painéis inferiores (RF05).** Componente de painel e troca de todos os modais da lista e do modo compras.
    - Pronto quando: os critérios do RF05 passam.
5. **Modo compras (RF06).** Toque para marcar, seção No carrinho, gestos, barra de progresso e sessão salva.
    - Pronto quando: os critérios do RF06 passam.
6. **Acabamento (RF07).** Trocar perfil no lugar de Sair, tabela de vibrações aplicada em todo o app e atualização dos documentos em `skills/` com os padrões novos (gestos, painéis, Desfazer).
    - Pronto quando: os critérios do RF07 passam e os documentos de `skills/` descrevem os padrões novos.

Ao fim da etapa 6, a branch é revisada como um todo e segue para um pull request para o `master`.

## Fora do escopo e decisões em aberto

### Fora do escopo desta branch

- **Entrada por voz** ("arroz, feijão e dois leites"). O ditado do teclado do celular já funciona com as regras do RF01 quando os números vêm como algarismos.
- **Números por extenso** ("dois leites").
- **Leitura de código de barras** pela câmera.
- **Preços e comparação entre mercados**, que o backend já esboça na rota `/produtos`.
- **Sincronização entre aparelhos** e listas compartilhadas.

### Decisões em aberto

Marque cada uma quando estiver decidida e anote a decisão embaixo dela.

- [x] **Número com unidade no fim fica no nome?** A proposta trata "arroz 5kg" como 1 pacote de Arroz 5kg. A alternativa trataria como 5 kg de arroz.
    - Decidido (12/12/2026): fica no nome, como na proposta. Para pesar, digita-se a quantidade no início ("5 kg arroz").
- [x] **Título da tela inicial:** "Compras", "Minha lista" ou o nome do perfil?
    - Decidido (12/12/2026): sem título. No início da lista fica só o resumo ("12 itens · 4 categorias"), e a marca d'água do MyMerc identifica o app. O nome do perfil aparece no menu ⋯ (Trocar perfil).
- [x] **Passo do + e − para kg e L:** 0,5 é bom, ou prefere 1?
    - Decidido (12/12/2026): passo 1 em todas as unidades. A lista é anotada em unidades ("1 arroz, 3 feijões"); valores quebrados continuam possíveis tocando no número.
- [x] **Sair do modo compras sem perguntar:** confirmar que o progresso salvo e o Recomeçar com Desfazer substituem o alerta de hoje.
    - Decidido (12/12/2026): sai sem perguntar, como na proposta. A compra fica salva no aparelho até ser finalizada.
- [x] **Ordem dos grupos:** manter a ordem fixa atual das categorias, ou permitir arrastar para ficar na ordem dos corredores do mercado (seria um requisito novo)?
    - Decidido (12/12/2026): mantida a ordem fixa. Arrastar fica para um requisito futuro.
- [x] **Painel inferior:** usar a biblioteca `@gorhom/bottom-sheet` ou um componente próprio. Decidir depois do teste de compatibilidade com o SDK 58 na etapa 1.
    - Decidido (12/12/2026): componente próprio (`components/common/BottomSheet.tsx`), sobre `Modal` e Reanimated, sem biblioteca nova.
