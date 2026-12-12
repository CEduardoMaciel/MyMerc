# Skill: Regras de Tratamento de Erros

**Objetivo:** Padronizar a captura, log e exibição de falhas, garantindo que o usuário nunca fique sem feedback e que o desenvolvedor tenha rastreabilidade.

### Regras:
- Nunca deixar blocos `catch` vazios.
- Usar o utilitário `handleError` para processar falhas inesperadas.
- Logs de erro devem conter o contexto (nome da função/fluxo) para facilitar o debug.
- Erros de persistência (`storageService`) ou lógica de negócio crítica devem ser exibidos via `Alert`.
- Gravações automáticas em segundo plano (lista ativa, histórico, progresso da compra) só registram o erro com contexto no `console.error`, para não interromper a pessoa a cada mudança.

### Padrão de Uso:
```typescript
try {
  await service.action();
} catch (error) {
  handleError(error, 'NomeDoFluxo', APP_STRINGS.errors.persistence);
}
```