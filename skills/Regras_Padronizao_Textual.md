# Skill: Regras de Padronização Textual (i18n)

**Objetivo:** Eliminar textos fixos (hardcoded) nos componentes e hooks, centralizando a comunicação com o usuário.

### Regras:
- Toda string visível ao usuário deve ser definida no arquivo `mobile/constants/strings.ts`.
- As strings devem ser organizadas por contexto (ex: `confirmation`, `auth`, `errors`).
- Para mensagens com variáveis, usar chaves ou funções auxiliares se necessário.
- O nome da chave deve ser descritivo o suficiente para entender o contexto sem ler o valor.

### Exemplo de Uso:
```typescript
import { APP_STRINGS } from '../constants/strings';
Alert.alert(APP_STRINGS.confirmation.alerts.errorTitle, APP_STRINGS.confirmation.alerts.errorMsg);
```