import { describe, it, expect } from '@jest/globals';
import type { Item } from '../../constants/constants';
import type { ItemHistory } from '../itemHistory';
import { normalizeKey } from '../text';
import {
  DAY_MS, MAX_DYNAMIC_BANNERS, buildBanners, countDismissedBanners, dismissBanner, isDismissible, restoreDismissedBanners, emptyBannerState, findDueItems, findForgottenItems,
  isSameList, markCopiedSeen, pruneBannerState, recordBannerUse, type BuildBannersInput,
} from '../banners';

const NOW = 1_000 * DAY_MS;

const item = (name: string, id = name): Item => ({ id, name, quantidade: 1, unidade: 'un', grupo: 'Alimentício' });

const entry = (name: string, count: number, daysAgo: number) => ({
  name, grupo: 'Alimentício' as const, unidade: 'un' as const, count, lastUsed: NOW - daysAgo * DAY_MS,
});

const history: ItemHistory = {
  cafe: entry('Café', 6, 15),
  pao: entry('Pão', 9, 2),
  leite: entry('Leite', 5, 1),
  azeite: entry('Azeite', 1, 30),
  sal: entry('Sal', 4, 200),
};

const base = (overrides: Partial<BuildBannersInput> = {}): BuildBannersInput => ({
  items: [],
  history: {},
  savedLists: [],
  quickLists: [],
  shopping: null,
  state: emptyBannerState(),
  tips: [],
  maxSavedLists: 5,
  now: NOW,
  ...overrides,
});

describe('findDueItems', () => {
  it('lembra itens frequentes fora da lista há 10 a 90 dias', () => {
    const due = findDueItems(history, new Set(), NOW);
    expect(due.map(d => d.name)).toEqual(['Café']);
    expect(due[0].days).toBe(15);
  });

  it('ignora itens que já estão na lista', () => {
    expect(findDueItems(history, new Set(['cafe']), NOW)).toEqual([]);
  });
});

describe('findForgottenItems', () => {
  it('traz os mais usados fora da lista, sem os excluídos', () => {
    const forgotten = findForgottenItems(history, new Set(['leite']), new Set(['cafe']));
    expect(forgotten.map(f => f.name)).toEqual(['Pão', 'Sal']);
  });
});

describe('isSameList', () => {
  it('compara pelos nomes, sem acento e sem ordem', () => {
    expect(isSameList([item('Café'), item('pão')], { name: 'x', items: [item('Pao'), item('cafe')] })).toBe(true);
    expect(isSameList([item('Café')], { name: 'x', items: [item('Café'), item('Pão')] })).toBe(false);
  });
});

describe('buildBanners', () => {
  it('põe a compra em andamento primeiro e as listas salvas depois das sugestões', () => {
    const banners = buildBanners(base({
      items: [item('Leite')],
      history,
      shopping: { inCart: 2, total: 5 },
      savedLists: [{ name: 'Mês', items: [item('Arroz')] }],
    }));
    expect(banners.map(b => b.kind)).toEqual(['resume', 'due', 'forgotten', 'savedList']);
  });

  it('não mostra a compra em andamento com a lista vazia', () => {
    expect(buildBanners(base({ shopping: { inCart: 1, total: 3 } }))).toEqual([]);
  });

  it('convida a salvar uma lista grande que ainda não foi salva', () => {
    const items = ['A', 'B', 'C', 'D', 'E'].map(n => item(n));
    expect(buildBanners(base({ items })).map(b => b.kind)).toEqual(['saveCurrent']);
    expect(buildBanners(base({ items, savedLists: [{ name: 'Igual', items }] })).map(b => b.kind)).toEqual(['savedList']);
    const full = Array.from({ length: 5 }, (_, i) => ({ name: `L${i}`, items: [item('Z')] }));
    expect(buildBanners(base({ items, savedLists: full })).some(b => b.kind === 'saveCurrent')).toBe(false);
  });

  it('o banner de dicas fica sempre: um só, com todas as dicas, e não pode ser dispensado', () => {
    const tips = [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }];
    const [tipBanner] = buildBanners(base({ tips }));
    expect(tipBanner).toEqual({ id: 'tips', kind: 'tip', tips });
    expect(isDismissible(tipBanner)).toBe(false);
    // Nem um estado antigo com a dica dispensada esconde o banner.
    const state = { ...emptyBannerState(), dismissed: { tips: NOW + DAY_MS } };
    expect(buildBanners(base({ tips, state })).map(b => b.id)).toEqual(['tips']);
    // Não conta no limite de banners dinâmicos.
    const quickLists = Array.from({ length: 6 }, (_, i) => ({ id: `${i}`, date: '', timestamp: 0, items: [] }));
    const many = buildBanners(base({ tips, quickLists }));
    expect(many.filter(b => b.kind === 'quickList')).toHaveLength(MAX_DYNAMIC_BANNERS);
    expect(many[many.length - 1].kind).toBe('tip');
  });

  it('esconde o banner dispensado só por alguns dias', () => {
    const input = base({ history });
    const due = buildBanners(input).find(b => b.kind === 'due')!;
    const state = dismissBanner(emptyBannerState(), due, NOW);
    expect(buildBanners({ ...input, state }).some(b => b.kind === 'due')).toBe(false);
    expect(buildBanners({ ...input, state, now: NOW + 4 * DAY_MS }).some(b => b.kind === 'due')).toBe(true);
  });

  it('limita os banners dinâmicos, mas sempre mostra o banner das listas salvas', () => {
    const quickLists = Array.from({ length: 6 }, (_, i) => ({ id: `${i}`, date: '', timestamp: 0, items: [] }));
    const savedLists = Array.from({ length: 5 }, (_, i) => ({ name: `L${i}`, items: [item('Z')] }));
    const banners = buildBanners(base({ quickLists, savedLists }));
    expect(banners.filter(b => b.kind !== 'savedList')).toHaveLength(MAX_DYNAMIC_BANNERS);
    const saved = banners.filter(b => b.kind === 'savedList');
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ id: 'saved-lists', lists: savedLists });
  });

  it('aprende: tipo muito dispensado desce na ordem', () => {
    let state = emptyBannerState();
    for (let i = 0; i < 4; i++) state = { ...state, stats: dismissBanner(state, { id: 'due', kind: 'due', items: [] }, NOW).stats };
    const kinds = buildBanners(base({ history, state, savedLists: [{ name: 'Mês', items: [item('Arroz')] }] })).map(b => b.kind);
    expect(kinds).toEqual(['forgotten', 'due', 'savedList']);
  });

  it('aprende: tipo usado sobe na ordem', () => {
    let state = emptyBannerState();
    for (let i = 0; i < 3; i++) state = recordBannerUse(state, 'forgotten');
    expect(buildBanners(base({ history, state })).map(b => b.kind)).toEqual(['forgotten', 'due']);
  });
});

describe('buildBanners com a lista de quando a tela ganhou foco', () => {
  it('mantém a sugestão no banner depois de o item entrar na lista', () => {
    const banners = buildBanners(base({ history, items: [item('Pão')], suggestionItems: [] }));
    const forgotten = banners.find(b => b.kind === 'forgotten');
    expect(forgotten && forgotten.kind === 'forgotten' && forgotten.items.map(i => i.name)).toContain('Pão');
  });
});

describe('buildBanners com histórico de compras', () => {
  const rec = (daysAgo: number, names: string[]) => ({
    id: String(daysAgo), finishedAt: NOW - daysAgo * DAY_MS, notFound: [],
    items: names.map(n => ({ key: normalizeKey(n), name: n, grupo: 'Alimentício' as const, unidade: 'un' as const, quantidade: 1 })),
  });

  it('mostra o padrão do dia, o ritmo perto do dia previsto, a sugestão de lembrete e a lista do mês', () => {
    const purchases = [rec(28, ['Arroz', 'Carvão']), rec(21, ['Arroz']), rec(14, ['Arroz', 'Carvão']), rec(7, ['Arroz', 'Carvão'])];
    const kinds = buildBanners(base({ purchases })).map(b => b.kind);
    expect(kinds).toEqual(['weekday', 'rhythm', 'reminder', 'monthly']);
  });

  it('não repete no "sempre leva" o que já está no padrão do dia', () => {
    const purchases = [rec(14, ['Pão']), rec(7, ['Pão'])];
    const banners = buildBanners(base({ purchases, history }));
    const forgotten = banners.find(b => b.kind === 'forgotten');
    expect(forgotten && forgotten.kind === 'forgotten' && forgotten.items.map(i => i.key)).not.toContain('pao');
  });
});

describe('pruneBannerState', () => {
  it('apaga marcas de dispensa vencidas', () => {
    const state = { dismissed: { a: NOW - 1, b: NOW + 1 }, stats: {} };
    expect(pruneBannerState(state, NOW).dismissed).toEqual({ b: NOW + 1 });
  });
});

describe('mostrar avisos dispensados', () => {
  it('conta só os banners que voltariam, e restaurar traz de volta mantendo o uso aprendido', () => {
    const input = base({ history, tips: [{ id: 'a', text: 'A' }] });
    const due = buildBanners(input).find(b => b.kind === 'due')!;
    // Uma dica dispensada numa versão antiga não conta: o banner de dicas agora é fixo.
    const dismissed = { ...recordBannerUse(dismissBanner(emptyBannerState(), due, NOW), 'forgotten') };
    dismissed.dismissed = { ...dismissed.dismissed, 'tip-a': NOW + 100 * DAY_MS };
    expect(countDismissedBanners({ ...input, state: dismissed })).toBe(1);
    expect(countDismissedBanners({ ...input, state: dismissed, now: NOW + 4 * DAY_MS })).toBe(0);

    const restored = restoreDismissedBanners(dismissed);
    expect(countDismissedBanners({ ...input, state: restored })).toBe(0);
    expect(restored.stats).toEqual({ due: { used: 0, dismissed: 0 }, forgotten: { used: 1, dismissed: 0 } });
    expect(buildBanners({ ...input, state: restored }).some(b => b.kind === 'due')).toBe(true);
  });
});

describe('banner da lista copiada', () => {
  const clipboard = {
    id: 'clipboard-abc',
    list: { title: 'Churrasco', drafts: [
      { name: 'Carvão', quantidade: 1, unidade: 'un' as const, grupo: 'Outros' as const },
      { name: 'Picanha', quantidade: 2, unidade: 'kg' as const, grupo: 'Alimentício' as const },
    ] },
  };

  it('aparece à frente dos outros avisos', () => {
    const banners = buildBanners(base({ clipboard, quickLists: [{ id: 'q', date: '', timestamp: NOW, items: [item('Sal')] }] }));
    expect(banners[0]).toEqual({ id: 'clipboard-abc', kind: 'clipboard', list: clipboard.list });
  });

  it('some quando todos os itens já estão na lista', () => {
    expect(buildBanners(base({ clipboard, items: [item('carvao'), item('Picanha')] }))).toEqual([]);
    expect(buildBanners(base({ clipboard, items: [item('Picanha')] })).map(b => b.kind)).toEqual(['clipboard']);
  });

  it('não volta depois de usada ou descartada, mesmo continuando copiada', () => {
    const state = markCopiedSeen(emptyBannerState(), clipboard.id);
    expect(buildBanners(base({ clipboard, state }))).toEqual([]);
    expect(countDismissedBanners(base({ clipboard, state }))).toBe(0);
    expect(buildBanners(base({ clipboard: { ...clipboard, id: 'clipboard-outra' }, state })).map(b => b.kind)).toEqual(['clipboard']);
  });

  it('pode ser dispensado', () => {
    const [banner] = buildBanners(base({ clipboard }));
    expect(isDismissible(banner)).toBe(true);
    const state = dismissBanner(emptyBannerState(), banner, NOW);
    expect(buildBanners(base({ clipboard, state }))).toEqual([]);
  });
});

describe('banner de sugestão de lembrete', () => {
  const purchases = [1, 2, 3, 4].map(i => ({ id: String(i), finishedAt: NOW - (2 + (4 - i) * 7) * DAY_MS, items: [], notFound: [] }));

  it('aparece quando há ritmo de compra e nenhum lembrete', () => {
    const banner = buildBanners(base({ purchases })).find(b => b.kind === 'reminder');
    expect(banner).toMatchObject({ id: 'reminder', everyDays: 7, reminder: { frequency: 'weekly' } });
  });

  it('não aparece se já existe um lembrete', () => {
    expect(buildBanners(base({ purchases, hasReminders: true })).some(b => b.kind === 'reminder')).toBe(false);
  });
});
