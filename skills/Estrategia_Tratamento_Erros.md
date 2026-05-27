# Estratégia de Tratamento de Erros - MyMerc

## Diretrizes Gerais
- Nunca retorne erros crus da stack (stack traces) para o cliente.
- Use códigos HTTP apropriados (400 para erros do cliente, 500 para erros do servidor).

## Padrão de Resposta
Todas as respostas de erro devem seguir este formato JSON:
{
  "codigo": "NOME_DO_ERRO",
  "mensagem": "Descrição amigável para o usuário.",
  "detalhes": {} 
}

## Logs
- Erros de nível 500 devem ser registrados no log com o contexto completo da requisição para depuração.
