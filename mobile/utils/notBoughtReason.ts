/** Motivos para um item não ter sido comprado, na ordem em que aparecem no resumo da compra. */
export const NOT_BOUGHT_REASONS = [
  { id: 'not_found', label: 'Não encontrei' },
  { id: 'not_searched', label: 'Não procurei' },
  { id: 'expensive', label: 'Muito caro' },
  { id: 'bad_quality', label: 'Má qualidade' },
  { id: 'expiry', label: 'Perto de vencer' },
  { id: 'other_brand', label: 'Não tinha a marca' },
  { id: 'other_size', label: 'Não tinha o tamanho' },
  { id: 'over_budget', label: 'Passou do orçamento' },
  { id: 'have_at_home', label: 'Já tenho em casa' },
  { id: 'forgot', label: 'Esqueci' },
  { id: 'changed_mind', label: 'Desisti' },
] as const;

export type NotBoughtReason = (typeof NOT_BOUGHT_REASONS)[number]['id'];

export const reasonLabel = (reason: NotBoughtReason | undefined): string | undefined =>
  NOT_BOUGHT_REASONS.find(r => r.id === reason)?.label;
