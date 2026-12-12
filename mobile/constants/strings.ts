/**
 * Centralização de todas as strings do MyMerc.
 * Facilita a manutenção ortográfica e futura tradução.
 */
export const APP_STRINGS = {
  confirmation: {
    loading: 'Organizando Carrinho...',
    restarting: 'Reiniciando',
    alerts: {
      saveItemsTitle: 'Salvar Itens?',
      saveItemsMsg: 'Deseja salvar apenas os itens comprados?',
      noItemsTitle: 'Atenção',
      noItemsMsg: 'Nenhum item marcado como comprado. Finalizar?',
      finishTitle: 'Finalizar',
      finishMsg: 'Deseja realmente finalizar?',
      errorSaveTitle: 'Erro',
      errorEmptyName: 'Dê um nome para esta compra',
      errorNameExists: 'Nome já existe',
      limitReached: 'Limite atingido',
      limitSavedPurchases: 'Máximo de 5 compras salvas.',
      limitQuickLists: 'Máximo de 3 listagens rápidas.',
      errorSavePurchase: 'Não foi possível salvar',
      quickListTitle: 'Gerar Listagem Rápida',
      quickListMsg: 'Deseja criar uma listagem rápida com os itens que não foram encontrados?',
      quickListSuccess: 'Listagem rápida gerada!',
      quickListError: 'Falha ao gerar listagem',
      cancelTitle: 'Cancelar Operação',
      cancelMsg: 'Alterações serão perdidas. Deseja continuar?',
    },
    buttons: {
      no: 'Não',
      yesSave: 'Sim, Salvar',
      cancel: 'Cancelar',
      confirm: 'Sim',
      yesGenerate: 'Sim, Gerar',
    }
  },
  /** Rótulos de botões. Ícones sem texto usam estes valores como accessibilityLabel. */
  buttons: {
    close: 'Fechar',
    back: 'Voltar',
    add: 'Adicionar',
    save: 'Salvar',
    confirm: 'Confirmar',
    finish: 'Finalizar',
    useList: 'Usar lista',
    restart: 'Reiniciar',
    createProfile: 'Criar perfil',
    logout: 'Sair do perfil',
    saveList: 'Salvar lista',
    savedLists: 'Listas salvas',
    quickLists: 'Listagens rápidas',
    settings: 'Configurações',
    sort: 'Ordenar',
    clearList: 'Limpar lista',
    notPurchased: 'Itens não comprados',
    viewItems: 'Ver itens',
    generateQuickList: 'Gerar listagem rápida',
    undo: 'Desfazer',
    sendItem: 'Adicionar item',
    changeCategory: 'Mudar categoria',
  },
  /** Tela da lista e entrada de itens (RF01 a RF04). */
  home: {
    entryPlaceholder: 'Adicionar item… ex.: 2 leite',
    entryLabel: 'Item a adicionar',
    suggestionsLabel: 'Sugestões',
    suggestionInList: (name: string) => `${name}, já está na lista`,
    itemAdded: (name: string, grupo: string) => `${name} adicionado em ${grupo}`,
    itemMerged: (name: string, before: string, after: string) => `${name}: ${before} → ${after}`,
    itemMoved: (name: string, grupo: string) => `${name} movido para ${grupo}`,
  },
  /** Títulos dos painéis inferiores (RF05). */
  sheets: {
    chooseCategory: 'Escolher categoria',
  },
  errors: {
    title: 'Erro',
    generic: 'Ocorreu um problema inesperado. Tente novamente.',
    persistence: 'Não foi possível salvar os dados no dispositivo.',
    load: 'Falha ao carregar as informações.',
  }
};