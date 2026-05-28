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
  errors: {
    title: 'Erro',
    generic: 'Ocorreu um problema inesperado. Tente novamente.',
    persistence: 'Não foi possível salvar os dados no dispositivo.',
    load: 'Falha ao carregar as informações.',
  }
};