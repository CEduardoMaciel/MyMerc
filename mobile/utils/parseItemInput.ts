import type { Unidade } from '../constants/constants';
import { normalizeKey, stripAccents } from './text';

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

/** Partes do texto: o nome bruto e, se foram digitadas, a quantidade e a unidade. */
interface SplitInput {
  rawName: string;
  quantidade?: number;
  unidade?: Unidade;
}

const split = (input: string): SplitInput => {
  const text = input.trim().replace(/\s+/g, ' ');

  let m = text.match(ONLY_NUMBER);
  if (m) return { rawName: '', quantidade: toQuantity(m[1]) };

  m = text.match(LEADING_X);
  if (m) return { rawName: m[2], quantidade: toQuantity(m[1]) };

  m = text.match(LEADING_UNIT);
  if (m) {
    const unidade = toUnit(m[2]);
    if (unidade) return { rawName: m[3] ?? '', quantidade: toQuantity(m[1]), unidade };
  }

  m = text.match(LEADING_NUM);
  if (m) return { rawName: m[2] ?? '', quantidade: toQuantity(m[1]) };

  m = text.match(TRAILING_X_BEFORE) ?? text.match(TRAILING_X_AFTER) ?? text.match(TRAILING_NUM);
  if (m) return { rawName: m[1], quantidade: toQuantity(m[2]) };

  return { rawName: text };
};

/**
 * Separa nome, quantidade e unidade do texto digitado (regras do RF01).
 * Número no início é quantidade; número com unidade no fim faz parte do nome ("arroz 5kg").
 * Retorna `null` quando não há nome (campo vazio ou só com número).
 */
export const parseItemInput = (input: string): ParsedItemInput | null => {
  const { rawName, quantidade = 1, unidade = 'un' } = split(input);
  const name = formatName(rawName);
  return name ? { name, quantidade, unidade } : null;
};

/** Texto de busca das sugestões (RF02): o nome normalizado e a quantidade/unidade, só se foram digitadas ("3 ban" → "ban", 3). */
export interface ItemQuery {
  query: string;
  quantidade?: number;
  unidade?: Unidade;
}

export const parseItemQuery = (input: string): ItemQuery => {
  const { rawName, quantidade, unidade } = split(input);
  return { query: normalizeKey(rawName), quantidade, unidade };
};
