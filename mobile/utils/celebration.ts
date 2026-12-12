/** Cartão de conquista mostrado ao finalizar a compra, com o confete. */
export interface Celebration {
  title: string;
  lines: string[];
}

export interface CelebrationInput {
  bought: number;
  notFound: number;
  /** Itens que ficaram sem marcar. */
  pending: number;
  startedAt?: number;
  finishedAt: number;
  /** Linhas extras (sequências, marcos), já em texto. */
  extraLines?: string[];
}

/** Duração da compra em minutos, arredondada, ou null se não há início ou passou de 4 horas (provavelmente a compra ficou aberta). */
export const shoppingMinutes = (startedAt: number | undefined, finishedAt: number): number | null => {
  if (!startedAt || finishedAt <= startedAt) return null;
  const minutes = Math.round((finishedAt - startedAt) / 60000);
  return minutes > 240 ? null : Math.max(1, minutes);
};

export const buildCelebration = ({ bought, notFound, pending, startedAt, finishedAt, extraLines = [] }: CelebrationInput): Celebration => {
  const perfect = bought > 0 && notFound === 0 && pending === 0;
  const lines: string[] = [];
  lines.push(`${bought} ${bought === 1 ? 'item' : 'itens'} no carrinho`);
  const minutes = shoppingMinutes(startedAt, finishedAt);
  if (minutes !== null) lines.push(`Em ${minutes} min de mercado ⏱️`);
  if (perfect) lines.push('Nada esquecido 👏');
  else if (notFound > 0) lines.push(`${notFound} ${notFound === 1 ? 'ficou' : 'ficaram'} para a próxima`);
  return { title: perfect ? 'Compra perfeita! 🎯' : 'Compra concluída! 🎉', lines: [...lines, ...extraLines] };
};
