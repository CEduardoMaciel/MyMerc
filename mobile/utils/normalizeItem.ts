import { UNIDADES, type Item, type Unidade } from '../constants/constants';

/** Converte a quantidade antiga (texto "2.00" ou "1,5") em número. Valor inválido vira 0, como no formatDecimal. */
export const toQuantityNumber = (value: unknown): number => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value !== 'string' || !value.trim()) return 0;
  const num = parseFloat(value.replace(',', '.'));
  return Number.isFinite(num) ? num : 0;
};

const isUnidade = (value: unknown): value is Unidade =>
  typeof value === 'string' && (UNIDADES as readonly string[]).includes(value);

/**
 * Ajusta um item lido do armazenamento ao modelo atual:
 * quantidade em texto vira número e itens sem unidade recebem `un`.
 */
export const normalizeItem = (raw: any): Item => ({
  ...raw,
  quantidade: toQuantityNumber(raw?.quantidade),
  unidade: isUnidade(raw?.unidade) ? raw.unidade : 'un',
});

export const normalizeItems = (raw: unknown): Item[] =>
  Array.isArray(raw) ? raw.map(normalizeItem) : [];
