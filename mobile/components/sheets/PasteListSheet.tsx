import React, { useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { groupColors, groupIcons } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { ItemDraft } from '../../utils/listOps';
import { formatQuantityWithUnit } from '../../utils/text';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';

interface PasteListSheetProps {
  /** Itens lidos do texto colado. Null fecha o painel. */
  drafts: ItemDraft[] | null;
  /** Texto acima da lista; o padrão é o da lista colada. */
  description?: string;
  onConfirm: (drafts: ItemDraft[]) => void;
  onClose: () => void;
  /** Só para a lista copiada: descarta de vez (não volta no banner nem abre de novo). */
  onDiscard?: () => void;
}

/**
 * Prévia de uma lista colada na barra de entrada (ex.: do WhatsApp).
 * Todos os itens vêm marcados; tocar desmarca. O botão adiciona os marcados de uma vez, com Desfazer.
 */
export const PasteListSheet: React.FC<PasteListSheetProps> = ({ drafts, description = APP_STRINGS.paste.description, onConfirm, onClose, onDiscard }) => {
  const theme = useAppTheme();
  const [shown, setShown] = useState<ItemDraft[] | null>(drafts);
  const [skipped, setSkipped] = useState<ReadonlySet<number>>(new Set());
  // Nova lista colada: mostra e marca tudo de novo.
  if (drafts && drafts !== shown) {
    setShown(drafts);
    setSkipped(new Set());
  }

  const toggle = (index: number) => setSkipped(prev => {
    const next = new Set(prev);
    if (next.has(index)) next.delete(index); else next.add(index);
    return next;
  });

  const selected = (shown ?? []).filter((_, i) => !skipped.has(i));

  return (
    <BottomSheet visible={drafts !== null} onClose={onClose} expandable title={APP_STRINGS.paste.title(shown?.length ?? 0)}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.subtitle, marginBottom: 8 }}>{description}</Text>
        <FlatList
          data={shown ?? []}
          keyExtractor={(_, i) => String(i)}
          style={{ flex: 1 }}
          renderItem={({ item, index }) => {
            const on = !skipped.has(index);
            return (
              <Pressable
                onPress={() => toggle(index)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={item.name}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderBottomWidth: 1, borderBottomColor: theme.border }}
              >
                <MaterialIcons name={on ? 'check-box' : 'check-box-outline-blank'} size={24} color={on ? theme.accent : theme.subtitle} />
                <MaterialIcons name={groupIcons[item.grupo]} size={18} color={groupColors[item.grupo]} />
                <Text style={{ flex: 1, fontSize: 16, color: theme.text, opacity: on ? 1 : 0.5 }} numberOfLines={1}>{item.name}</Text>
                <Text style={{ fontSize: 14, color: theme.subtitle }}>{formatQuantityWithUnit(item.quantidade, item.unidade)}</Text>
              </Pressable>
            );
          }}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: onDiscard ? 'space-between' : 'flex-end', marginTop: 12 }}>
          {onDiscard && (
            <IconButton
              icon="delete-outline"
              variant="tonal"
              size="lg"
              color={theme.subtitle}
              accessibilityLabel={APP_STRINGS.paste.discardCopied}
              onPress={onDiscard}
            />
          )}
          <IconButton
            icon="playlist-add"
            variant="filled"
            size="lg"
            accessibilityLabel={APP_STRINGS.paste.confirm(selected.length)}
            disabled={selected.length === 0}
            onPress={() => onConfirm(selected)}
          />
        </View>
      </View>
    </BottomSheet>
  );
};
