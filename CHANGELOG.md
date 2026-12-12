# Histórico de versões do MyMerc

O número da versão segue o formato **MAIOR.MENOR.CORREÇÃO** (versionamento semântico):

- **MAIOR** (2.0.0 → 3.0.0): mudança grande no jeito de usar o app, como telas redesenhadas ou um fluxo que funciona diferente.
- **MENOR** (2.0.1 → 2.1.0): funcionalidade nova que não muda o que já existia.
- **CORREÇÃO** (2.0.1 → 2.0.2): correção de erro ou ajuste pequeno.

A versão fica em `mobile/app.json` (`expo.version`) e em `mobile/package.json`, e aparece no rodapé da tela de Configurações. O número interno de build do Android é controlado pelo EAS (`appVersionSource: remote` em `mobile/eas.json`). Cada versão publicada ganha uma tag no git (`v2.0.1`), criada no `master` depois do merge.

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

### Modo compras
- Tocar na linha marca o item no carrinho, com barra de progresso.
- A compra em andamento é guardada; sair e voltar continua de onde parou.
- Comemoração ao terminar a compra e histórico de compras para aprender os padrões de consumo.

### Geral
- Painéis que sobem de baixo no lugar das janelas no meio da tela.
- Botões só com ícone.
- "Sair" virou "Trocar perfil", no menu ⋮. Configurações fica na tela de perfis.
- Vibrações leves nas ações e animações (item voando para o carrinho, números que rolam).
- Dados guardados no AsyncStorage em vez do SecureStore, que tinha limite de tamanho.
- Remoção da tela de login antiga.

## 1.0.0

Primeira versão: lista de compras por perfil, modo compras, listas salvas e listagens rápidas de itens não comprados.
