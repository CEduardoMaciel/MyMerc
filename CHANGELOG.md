# Histórico de versões do MyMerc

O número da versão segue o formato **MAIOR.MENOR.CORREÇÃO** (versionamento semântico):

- **MAIOR** (2.0.0 → 3.0.0): mudança grande no jeito de usar o app, como telas redesenhadas ou um fluxo que funciona diferente.
- **MENOR** (2.0.1 → 2.1.0): funcionalidade nova que não muda o que já existia.
- **CORREÇÃO** (2.0.1 → 2.0.2): correção de erro ou ajuste pequeno.

A versão fica em `mobile/app.json` (`expo.version`) e em `mobile/package.json`, e aparece no rodapé da tela de Configurações. O número interno de build do Android é controlado pelo EAS (`appVersionSource: remote` em `mobile/eas.json`). Cada versão publicada ganha uma tag no git (`v2.0.1`), criada no `master` depois do merge.

## Não lançado

### Dicas
- Dicas reescritas com palavras mais simples, e novas dicas que incentivam a ir ao mercado e ajudam a escolher bem os produtos. As duas se alternam.
- Letra maior no banner de dicas, e cada uma fica 10 segundos em vez de 6.

### Comprar depois
- "Não encontrados" agora se chama **Comprar depois**: deslizar o item para a esquerda no modo compras só o separa, sem dizer o motivo. O ícone virou um relógio.
- Ao finalizar, esses itens continuam podendo virar uma listagem rápida, separada da lista.

### Motivo de não ter comprado
- No resumo da compra dá para dizer por que cada item não foi comprado (não encontrei, muito caro, má qualidade e outros). É opcional.
- O resultado compartilhado junta tudo em "Não comprei", com o motivo ao lado do item. Sem motivo, o item vai só como não comprado, e não mais como "Não procurei".

### Colar uma lista
- Se a lista atual já tem itens, o app pergunta o que fazer: **acrescentar** (itens repetidos têm a quantidade somada) ou **substituir** a lista atual. As duas opções têm Desfazer.

### Transição entre telas
- O logo do MyMerc cobre a tela enquanto ela carrega, em todas as telas. Os itens são montados por trás, então a lista já aparece inteira, sem rolar nem surgir aos poucos.

### Toque, abertura e lista temporária
- Um toque simples num item da lista não edita mais nada. Para digitar a quantidade, segure o número; para editar o item, deslize para a direita ou segure o nome (um pouco mais de tempo que antes).
- A linha não vai mais para o lado enquanto você rola: ela só desliza com um movimento claramente horizontal.
- Arrastar o dedo para rolar não marca o item nem recolhe a categoria; só conta como toque se o dedo ficar parado.
- Categoria na última linha da tela: tocar nela rola a lista e mostra os itens, na lista e no modo compras.
- Ao abrir o app com itens da última vez, ele pergunta se você quer mantê-los. Se não, a lista e a compra em andamento são apagadas. A pergunta também aparece ao voltar depois de 1 hora fora do app.
- O botão Entrar saiu: 1 segundo depois da animação de abertura, o app entra sozinho.
- Configurações agora fica no topo da tela da lista; a seta ao lado da saudação saiu.

### Notificações e lembretes
- Avisos automáticos: listagem rápida um dia antes de vencer e muito tempo sem comprar (pelo seu ritmo de compra, ou 14 dias).
- Lembrete por lista salva: diário, semanal ou mensal, escolhido ao salvar ou pelo sino na lista salva. Tocar na notificação abre a lista.
- Lembrete de compra nas Configurações, e um banner que o sugere quando o app percebe o seu ritmo.
- Configurações ganham a seção Notificações (liga/desliga e horário, padrão 9h) e valores padrão: tema claro, 7 dias de validade, avisos ligados. Valores inválidos voltam ao padrão.
- A permissão de notificação só é pedida quando você liga um lembrete. Notificações locais, sem servidor.
- Política de privacidade atualizada (notificações, área de transferência, sem perfis).

### Ícone
- O ícone do app ganhou o nome: "MyMerc" em verde-escuro sobre o carrinho clarinho, como o logo das Configurações. Tudo dentro da área segura do Android, sem cortes.

### Importar lista copiada
- Copiou uma lista do MyMerc (ex.: no WhatsApp) e abriu o app: aparece um banner para importá-la, com a prévia dos itens. O banner some depois de importar.

### Compartilhar o resultado da compra
- Depois de finalizar, a tela de comemoração tem um botão que compartilha o que foi comprado, o que não foi e o que foi levado a mais. Ela espera você concluir, em vez de sumir sozinha. Essa mensagem não é oferecida para importação.

### Sem perfis
- O app não tem mais perfis. A tela de abertura continua, só com a animação.
- "Trocar perfil" saiu do menu ⋮ e a saudação da lista não mostra mais nome.
- As configurações (tema e dias para expirar as listagens rápidas) valem para todas as listas.
- Na primeira abertura depois da atualização, os dados do último perfil usado viram os dados do app. Os dados dos outros perfis ficam guardados, mas não aparecem.

### Lista e modo compras
- Ir às compras e Finalizar ficam na linha da barra de entrada, ao lado do enviar, sem cobrir os itens.
- A saudação subiu para a barra do topo: banners e itens começam mais acima.
- Tocar no nome do item não abre mais a edição (atrapalhava ao rolar). Para editar, deslize para a direita ou segure o nome.
- Marca d'água mais clara.

## 2.0.1 — 12/12/2026

Redesenho da usabilidade no celular. Os requisitos e as decisões estão em [docs/requisitos-usabilidade.md](docs/requisitos-usabilidade.md).

### Lista de compras
- Barra de entrada única: digitar "2 leite" ou "arroz 5kg" já entende a quantidade e a unidade, e a categoria é escolhida sozinha pelo histórico.
- Sugestões em chips enquanto digita.
- Itens com unidade (un, kg, g, l, ml, pct, cx, dz, bdj) e controle − / + na própria linha.
- Grupos por categoria abertos, com cabeçalho que gruda no topo; tocar recolhe o grupo.
- Deslizar o item para a direita edita; para a esquerda exclui. As ações têm Desfazer.
- Lista compacta, para caber o máximo de itens na tela.
- Saudação no lugar do título e a marca d'água do MyMerc ao fundo.
- Colar uma lista do WhatsApp ou do bloco de notas abre uma prévia para escolher o que adicionar.
- Compartilhar a lista atual (botão na linha do resumo, acima dos itens). A mensagem traz todos os itens com quantidade; quem recebe copia e cola no próprio MyMerc, e a lista entra com as categorias.

### Banners
- Faixa de banners que passa sozinha: compra em andamento, itens que estão na hora de comprar, itens que você sempre leva, itens do dia da semana, ritmo de compras, lista do mês, convite para salvar a lista e dicas.
- Um banner "Suas listas salvas" abre o painel para escolher, ver, usar, compartilhar ou excluir uma lista.
- Os banners aprendem: os mais usados aparecem antes e os dispensados somem por alguns dias.
- Quando há banners dispensados, um botão pequeno e animado à direita da saudação, com o número deles, traz todos de volta.
- Banner de dicas sempre presente, que não pode ser fechado, com 30 dicas que se revezam sozinhas (tocar passa para a próxima).

### Modo compras
- Tocar na linha marca o item no carrinho, com barra de progresso.
- A compra em andamento é guardada; sair e voltar continua de onde parou.
- Comemoração ao terminar a compra e histórico de compras para aprender os padrões de consumo.

### Correções da revisão
- Desfazer reverte só a ação desfeita; mudanças feitas depois (como +/− em outro item) não se perdem.
- Toque duplo em finalizar, salvar ou gerar listagem rápida não grava duas vezes.
- O resumo do modo compras reativa salvar e gerar listagem rápida quando os itens mudam.
- Item extra salvo numa lista deixa de ser extra, e dá para excluí-lo numa próxima compra.
- No modo compras, digitar um item que já está na lista soma a quantidade nele, em vez de criar um extra repetido.
- Conquistas continuam aparecendo depois de 100 compras.
- Colar "1.5 kg carne" não perde mais o "1.".
- Chips de banner adicionam 1 unidade, sem usar nem apagar o que está digitado.
- Lista excluída não volta mais em aparelhos com dados ainda no armazenamento antigo.

### Geral
- Painéis que sobem de baixo no lugar das janelas no meio da tela.
- Botões só com ícone.
- "Sair" virou "Trocar perfil", no menu ⋮. Configurações fica na tela de perfis.
- Vibrações leves nas ações e animações (item voando para o carrinho, números que rolam).
- Dados guardados no AsyncStorage em vez do SecureStore, que tinha limite de tamanho.
- Remoção da tela de login antiga.
- Identificador do app no Android passa a ser `com.ceduardomaciel.mymerc` (definitivo, para a Google Play). Instala como um app novo: quem tinha um APK anterior precisa desinstalá-lo.
- Ícone do app refeito: o carrinho fica centralizado com margem e não é mais cortado pelo formato do ícone (redondo, quadrado etc.) no Android.
- O app deixa de pedir permissões que não usa (arquivos e sobreposição a outros apps). Ficam só Internet e Vibração.

## 1.0.0

Primeira versão: lista de compras por perfil, modo compras, listas salvas e listagens rápidas de itens não comprados.
