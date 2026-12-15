import { useCallback, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import type { Grupo, Item } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { haptics } from '../services/haptics';
import { sugestoes } from '../sugestoes';
import { findInCatalog, getSuggestions, resolveCategory, type Catalog, type Suggestion } from '../utils/itemHistory';
import { addOrMergeItem, changeItemGroup, changeOf, undoAdditions, type AddedChange, type ItemDraft } from '../utils/listOps';
import { parseItemInput, parseItemQuery } from '../utils/parseItemInput';
import { looksLikeList, parseListText } from '../utils/pasteList';
import { parseSharedList, type SharedList } from '../utils/shareList';
import { formatQuantityWithUnit, normalizeKey } from '../utils/text';
import { useItemHistory } from './useItemHistory';
import type { useUndo } from './useUndo';

const catalog = sugestoes as Catalog;

/** O que fazer com a lista colada: acrescentar aos itens atuais (repetidos somam) ou substituí-los. */
export type PasteMode = 'add' | 'replace';

interface UseItemEntryProps {
  items: Item[];
  setItems: Dispatch<SetStateAction<Item[]>>;
  undo: Pick<ReturnType<typeof useUndo>, 'show' | 'showUndo'>;
  /** Campos extras dos itens criados por esta barra (ex.: item extra no modo compras). */
  newItemExtra?: Partial<Item>;
  /** Chamado depois de adicionar ou somar um item. */
  onItemAdded?: (item: Item) => void;
}

/** Item cuja categoria está sendo escolhida no painel (aberto pelo Mudar do aviso). */
interface CategoryTarget {
  id: string;
  name: string;
  grupo: Grupo;
}

/**
 * Entrada de itens (RF01, RF02 e RF03): interpreta o texto, sugere chips, escolhe a categoria
 * sem interromper e avisa com Mudar (item novo) ou Desfazer (quantidade somada).
 */
export const useItemEntry = ({ items, setItems, undo, newItemExtra, onItemAdded }: UseItemEntryProps) => {
  const { history, recordUse, recordGroup } = useItemHistory();
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [categoryTarget, setCategoryTarget] = useState<CategoryTarget | null>(null);

  const parsed = useMemo(() => parseItemInput(input), [input]);

  const listKeys = useMemo(() => new Set(items.map(i => normalizeKey(i.name))), [items]);

  const suggestions = useMemo(() => {
    if (!focused) return [];
    return getSuggestions({ query: parseItemQuery(input).query, history, catalog, listKeys });
  }, [focused, input, listKeys, history]);

  /** Mais usados do histórico que não estão na lista (tela vazia, RF07). */
  const frequent = useMemo(() => getSuggestions({ query: '', history, catalog, listKeys }), [history, listKeys]);

  /** Adiciona um item. `fromEntryBar` limpa a barra; chips de banner e da tela vazia não mexem no que está digitado. */
  const addDraft = useCallback((draft: ItemDraft, fromEntryBar = true) => {
    const result = addOrMergeItem(items, draft, newItemExtra);
    setItems(result.items);
    recordUse(result.item);
    if (fromEntryBar) setInput('');
    haptics.light();
    onItemAdded?.(result.item);

    if (result.kind === 'merged') {
      const { name, quantidade, unidade } = result.item;
      undo.showUndo(
        APP_STRINGS.home.itemMerged(name, formatQuantityWithUnit(result.before, unidade), formatQuantityWithUnit(quantidade, unidade)),
        () => setItems(prev => undoAdditions(prev, [changeOf(result)])),
      );
    } else {
      const { id, name, grupo } = result.item;
      // A cada 10 vezes que o item entra na lista, o aviso comemora.
      const uses = (history[normalizeKey(name)]?.count ?? 0) + 1;
      const message = uses % 10 === 0 ? APP_STRINGS.home.itemMilestone(name, uses) : APP_STRINGS.home.itemAdded(name, grupo);
      undo.show(message, {
        icon: 'drive-file-move',
        accessibilityLabel: APP_STRINGS.buttons.changeCategory,
        onPress: () => setCategoryTarget({ id, name, grupo }),
      });
    }
  }, [items, setItems, newItemExtra, recordUse, onItemAdded, undo, history]);

  /** Adiciona vários itens de uma vez (banner, lista colada), com um único Desfazer. */
  const addDrafts = useCallback((drafts: ItemDraft[]) => {
    if (drafts.length === 0) return;
    let next = items;
    const added: Item[] = [];
    const changes: AddedChange[] = [];
    for (const draft of drafts) {
      const result = addOrMergeItem(next, draft, newItemExtra);
      next = result.items;
      added.push(result.item);
      changes.push(changeOf(result));
    }
    setItems(next);
    added.forEach(recordUse);
    haptics.light();
    added.forEach(item => onItemAdded?.(item));
    undo.showUndo(APP_STRINGS.home.itemsAdded(added.length), () => setItems(prev => undoAdditions(prev, changes)));
  }, [items, setItems, newItemExtra, recordUse, onItemAdded, undo]);

  /** Lista colada no lugar da atual: os itens de antes saem, com Desfazer. */
  const replaceWithDrafts = useCallback((drafts: ItemDraft[]) => {
    if (drafts.length === 0) return;
    const previous = items;
    // Repetidos dentro da própria lista colada também somam.
    const next = drafts.reduce<Item[]>((list, draft) => addOrMergeItem(list, draft, newItemExtra).items, []);
    setItems(next);
    next.forEach(recordUse);
    haptics.medium();
    next.forEach(item => onItemAdded?.(item));
    undo.showUndo(APP_STRINGS.paste.replaced(next.length), () => setItems(previous));
  }, [items, setItems, newItemExtra, recordUse, onItemAdded, undo]);

  /** Chip de banner ou da tela vazia: 1 unidade da sugestão, sem usar nem apagar o que está digitado na barra. */
  const addSuggestion = useCallback((s: Suggestion) => {
    addDraft({ name: s.name, quantidade: 1, unidade: s.unidade, grupo: s.grupo }, false);
  }, [addDraft]);

  /** "Adicionar todos" de um banner. */
  const addSuggestions = useCallback((list: Suggestion[]) => {
    addDrafts(list.map(s => ({ name: s.name, quantidade: 1, unidade: s.unidade, grupo: s.grupo })));
  }, [addDrafts]);

  /** Lista colada na barra (WhatsApp, bloco de notas): os itens vão para a prévia em vez de virar um item só. */
  const [pasted, setPasted] = useState<ItemDraft[] | null>(null);
  /** Texto do painel: lista colada comum ou lista compartilhada pelo MyMerc (com o título que veio nela). */
  const [pastedDescription, setPastedDescription] = useState<string>(APP_STRINGS.paste.description);

  /** Lista compartilhada pelo MyMerc: os itens chegam com a categoria e a unidade de quem mandou. */
  const importList = useCallback((list: SharedList, description = APP_STRINGS.paste.received(list.title)) => {
    setPastedDescription(description);
    setPasted(list.drafts);
  }, []);

  const toDraft = useCallback((p: { name: string; quantidade: number; unidade: ItemDraft['unidade'] }): ItemDraft => ({
    // Usa a grafia já conhecida (histórico ou catálogo), que traz os acentos: "acucar" → "Açúcar".
    name: history[normalizeKey(p.name)]?.name ?? findInCatalog(p.name, catalog)?.name ?? p.name,
    quantidade: p.quantidade,
    unidade: p.unidade,
    grupo: resolveCategory(p.name, history, catalog),
  }), [history]);

  const changeInput = useCallback((text: string) => {
    // Colar chega de uma vez; digitar vem letra a letra. Só um salto grande com cara de lista abre a prévia.
    if (text.length - input.length >= 3) {
      // Mensagem de lista compartilhada pelo MyMerc: lê no formato dela, com categorias e quantidades.
      const shared = parseSharedList(text);
      if (shared) {
        importList(shared);
        return;
      }
      if (looksLikeList(text)) {
        const drafts = parseListText(text).map(toDraft);
        if (drafts.length > 1) {
          setPastedDescription(APP_STRINGS.paste.description);
          setPasted(drafts);
          return;
        }
      }
    }
    setInput(text);
  }, [input, toDraft, importList]);

  /** Botão de enviar ou Enter: adiciona o que foi digitado. */
  const submit = useCallback(() => {
    if (!parsed) return;
    addDraft(toDraft(parsed));
  }, [parsed, toDraft, addDraft]);

  /** Toque num chip: usa nome, categoria e unidade da sugestão e mantém a quantidade já digitada. */
  const selectSuggestion = useCallback((s: Suggestion) => {
    const typed = parseItemQuery(input);
    addDraft({
      name: s.name,
      quantidade: typed.quantidade ?? 1,
      unidade: typed.unidade ?? s.unidade,
      grupo: s.grupo,
    });
  }, [input, addDraft]);

  /** Escolha no painel de categorias: move o item, aprende a correção e oferece Desfazer. */
  const changeCategory = useCallback((grupo: Grupo) => {
    const target = categoryTarget;
    setCategoryTarget(null);
    if (!target || target.grupo === grupo) return;
    setItems(changeItemGroup(items, target.id, grupo));
    recordGroup(target.name, grupo);
    undo.showUndo(APP_STRINGS.home.itemMoved(target.name, grupo), () => {
      setItems(prev => changeItemGroup(prev, target.id, target.grupo));
      recordGroup(target.name, target.grupo);
    });
  }, [categoryTarget, items, setItems, recordGroup, undo]);

  return {
    input,
    setInput: changeInput,
    canSubmit: parsed !== null,
    focused,
    setFocused,
    suggestions,
    frequent,
    submit,
    selectSuggestion,
    addSuggestion,
    addSuggestions,
    importList,
    pasteSheet: {
      drafts: pasted,
      description: pastedDescription,
      onConfirm: (drafts: ItemDraft[], mode: PasteMode = 'add') => {
        setPasted(null);
        if (mode === 'replace') replaceWithDrafts(drafts); else addDrafts(drafts);
      },
      onClose: () => setPasted(null),
    },
    categorySheet: {
      visible: categoryTarget !== null,
      selected: categoryTarget?.grupo,
      onSelect: changeCategory,
      onClose: () => setCategoryTarget(null),
    },
  };
};
