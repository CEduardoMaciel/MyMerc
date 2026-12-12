import { parseItemInput, type ParsedItemInput } from './parseItemInput';

/**
 * Marcadores de lista no começo da linha: "- ", "• ", "1. ", "2) ", "[ ] ", "[x] ", "☐ ".
 * "1." seguido de número é decimal ("1.5 kg carne"), não marcador.
 */
const BULLET = /^\s*(?:[-*•·▪◦–☐☑✓✔]|\d+[.)](?!\d)|\[\s?[xX✓]?\s?\])\s*/;

/** Vírgula decimal ("1,5 kg") não separa itens: troca por um marcador antes de separar e volta depois. */
const DECIMAL_MARK = '\u0001';
const protectDecimals = (text: string) => text.replace(/(\d),(\d)/g, `$1${DECIMAL_MARK}$2`);
const restoreDecimals = (text: string) => text.split(DECIMAL_MARK).join(',');

/** O texto colado tem cara de lista: várias linhas, ou vários itens separados por vírgula ou ponto e vírgula. */
export const looksLikeList = (text: string) => {
  const lines = text.split(/\r?\n/).filter(l => l.trim()).length;
  const separators = (protectDecimals(text).match(/[,;]/g) ?? []).length;
  return lines >= 2 || separators >= 2;
};

/**
 * Separa uma lista colada (WhatsApp, bloco de notas) em itens.
 * Aceita uma linha por item, vírgulas, ponto e vírgula e o "e" final ("arroz, feijão e leite").
 */
export const splitListText = (text: string): string[] =>
  protectDecimals(text)
    .split(/\r?\n|[;,]/)
    .flatMap(part => part.split(/\s+e\s+/i))
    .map(part => restoreDecimals(part).replace(BULLET, '').replace(/[.!]+$/, '').trim())
    .filter(Boolean);

/** Interpreta cada parte com as regras da barra de entrada (RF01). Partes sem nome são ignoradas. */
export const parseListText = (text: string): ParsedItemInput[] =>
  splitListText(text)
    .map(parseItemInput)
    .filter((p): p is ParsedItemInput => p !== null);
