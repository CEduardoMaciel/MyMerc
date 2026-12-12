/** Remove acentos ("Açúcar" → "Acucar"). */
export const stripAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Chave de comparação de nomes: sem acentos, minúscula e com espaços simples ("  Açúcar  Refinado" → "acucar refinado"). */
export const normalizeKey = (s: string) => stripAccents(s).toLowerCase().trim().replace(/\s+/g, ' ');

/** Quantidade no formato brasileiro, sem zeros desnecessários (1.5 → "1,5"; 2 → "2"). */
export const formatQuantity = (q: number) => String(Math.round(q * 100) / 100).replace('.', ',');

/** Quantidade com unidade, omitindo "un" ("2", "1,5 kg"). */
export const formatQuantityWithUnit = (q: number, unidade: string) =>
  unidade === 'un' ? formatQuantity(q) : `${formatQuantity(q)} ${unidade}`;
