import { useCallback, useRef } from 'react';
import { View, type SectionList } from 'react-native';
import { groupTapAction } from '../utils/groupReveal';

/** Por quanto tempo a rolagem acompanha a lista crescendo: os itens do grupo entram em partes. */
const FOLLOW_MS = 600;

/**
 * Toque no cabeçalho de um grupo: abre ou recolhe e, se os itens ficariam abaixo da tela
 * (cabeçalho na última linha), rola a lista até o grupo aparecer.
 */
export const useGroupReveal = <ItemT, SectionT>() => {
  const listRef = useRef<SectionList<ItemT, SectionT>>(null);
  const areaRef = useRef<React.ComponentRef<typeof View>>(null);
  const pending = useRef<{ sectionIndex: number; until: number } | null>(null);

  const scrollToSection = (sectionIndex: number) =>
    listRef.current?.scrollToLocation({ sectionIndex, itemIndex: 0, viewPosition: 0, animated: true });

  const pressGroup = useCallback((sectionIndex: number, collapsed: boolean, toggle: () => void, tapY?: number) => {
    const apply = (listTop: number, listHeight: number) => {
      const action = groupTapAction({ tapY, listTop, listHeight, collapsed });
      pending.current = action.reveal && action.toggle ? { sectionIndex, until: Date.now() + FOLLOW_MS } : null;
      if (action.toggle) toggle();
      // Grupo que já estava aberto: a lista não muda de tamanho, então rola na hora.
      else if (action.reveal) scrollToSection(sectionIndex);
    };
    const area = areaRef.current;
    if (!area) { apply(0, 0); return; }
    area.measure((_x, _y, _width, height, _pageX, pageY) => apply(pageY, height));
  }, []);

  /** Só dá para rolar depois que os itens do grupo aberto ocupam espaço na lista. */
  const onContentSizeChange = useCallback(() => {
    const target = pending.current;
    if (!target) return;
    if (Date.now() > target.until) { pending.current = null; return; }
    scrollToSection(target.sectionIndex);
  }, []);

  const cancel = useCallback(() => { pending.current = null; }, []);

  return {
    areaRef,
    pressGroup,
    /** Propriedades para a SectionList. */
    listProps: {
      ref: listRef,
      onContentSizeChange,
      onScrollBeginDrag: cancel, // A pessoa começou a rolar: não disputa com o dedo.
      onScrollToIndexFailed: cancel,
    },
  };
};
