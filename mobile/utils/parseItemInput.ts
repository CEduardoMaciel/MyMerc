import type { Unidade } from '../constants/constants';

/** Resultado da interpretação do texto digitado na barra de entrada (RF01). */
export interface ParsedItemInput {
  name: string;
  quantidade: number;
  unidade: Unidade;
}

const MAX_NAME_LENGTH = 60;

/** Grafias aceitas para cada unidade, já sem acento e em minúsculas. */
const UNIT_ALIASES: Record<string, Unidade> = {
  un: 'un', und: 'un', unid: 'un', unidade: 'un',
  kg: 'kg', g: 'g',
  l: 'l', lt: 'l', ml: 'ml',
  pct: 'pct', pacote: 'pct',
  cx: 'cx', caixa: 'cx',
  dz: 'dz', duzia: 'dz',
  bdj: 'bdj', bandeja: 'bdj',
};

const NUM = '(-?\\d+(?:[.,]\\d+)?)';
const WORD = '([a-zA-ZÀ-ÿ]+)';

const ONLY_NUMBER = new RegExp(`^${NUM}\\s*x?$`, 'i');                // "2", "2x"
const LEADING_X = new RegExp(`^${NUM}\\s*x\\s+(.+)$`, 'i');           // "2x leite"
const LEADING_UNIT = new RegExp(`^${NUM}\\s*${WORD}(?:\\s+(.+))?$`, 'i'); // "1,5 kg carne", "500g queijo"
const LEADING_NUM = new RegExp(`^${NUM}(?:\\s+(.+))?$`);                // "2 leite", "2"
const TRAILING_X_BEFORE = new RegExp(`^(.+?)\\s+x\\s*${NUM}$`, 'i');    // "leite x2"
const TRAILING_X_AFTER = new RegExp(`^(.+?)\\s+${NUM}\\s*x$`, 'i');     // "leite 2x"
const TRAILING_NUM = new RegExp(`^(.+?)\\s+${NUM}$`);                   // "leite 2"

const stripAccents = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Converte a grafia digitada em unidade, aceitando plural e maiúsculas ("Pacotes" → pct). */
const toUnit = (word: string): Unidade | null => {
  const key = stripAccents(word).toLowerCase();
  return UNIT_ALIASES[key] ?? (key.endsWith('s') ? UNIT_ALIASES[key.slice(0, -1)] ?? null : null);
};

/** Quantidade zero, negativa ou inválida vira 1. */
const toQuantity = (text: string) => {
  const value = parseFloat(text.replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? value : 1;
};

/** Primeira letra maiúscula, espaços extras removidos, litro escrito como "L" ("coca 2l" → "Coca 2L"). */
const formatName = (raw: string) => {
  const clean = raw.trim().replace(/\s+/g, ' ').replace(/(\d)l\b/gi, '$1L');
  return (clean.charAt(0).toUpperCase() + clean.slice(1)).slice(0, MAX_NAME_LENGTH).trim();
};

const build = (rawName: string | undefined, quantidade: number, unidade: Unidade): ParsedItemInput | null => {
  const name = formatName(rawName ?? '');
  return name ? { name, quantidade, unidade } : null;
};

/**
 * Separa nome, quantidade e unidade do texto digitado (regras do RF01).
 * Número no início é quantidade; número com unidade no fim faz parte do nome ("arroz 5kg").
 * Retorna `null` quando não há nome (campo vazio ou só com número).
 */
export const parseItemInput = (input: string): ParsedItemInput | null => {
  const text = input.trim().replace(/\s+/g, ' ');
  if (!text || ONLY_NUMBER.test(text)) return null;

  let m = text.match(LEADING_X);
  if (m) return build(m[2], toQuantity(m[1]), 'un');

  m = text.match(LEADING_UNIT);
  if (m) {
    const unidade = toUnit(m[2]);
    if (unidade) return build(m[3], toQuantity(m[1]), unidade);
  }

  m = text.match(LEADING_NUM);
  if (m) return build(m[2], toQuantity(m[1]), 'un');

  m = text.match(TRAILING_X_BEFORE) ?? text.match(TRAILING_X_AFTER) ?? text.match(TRAILING_NUM);
  if (m) return build(m[1], toQuantity(m[2]), 'un');

  return build(text, 1, 'un');
};
