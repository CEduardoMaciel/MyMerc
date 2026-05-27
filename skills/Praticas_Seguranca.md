# Boas Práticas de Segurança - MyMerc

## Autenticação
- Senhas nunca devem ser armazenadas em texto plano. Use hashes (ex: Argon2 ou BCrypt).
- Tokens JWT devem ter tempo de expiração curto (máximo 1 hora).

## Proteção de Dados (LGPD)
- Dados sensíveis (CPF, Endereço) devem ser acessíveis apenas por escopos autorizados.
- Logs de sistema nunca devem registrar números de cartão de crédito ou senhas.
