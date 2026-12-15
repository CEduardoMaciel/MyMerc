import React, { useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { groupColors, groupIcons, type Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { countRepeated, type ItemDraft } from '../../utils/listOps';
import type { PasteMode } from '../../hooks/useItemEntry';
import { formatQuantityWithUnit } from '../../utils/text';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';

interface ChoiceProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  title: string;
  description: string;
  onPress: () => void;
}

/** Opção da pergunta. Tem texto, como as linhas do menu: só o ícone não explicaria a diferença. */
const Choice: React.FC<ChoiceProps> = ({ icon, color, title, description, onPress }) => {
  const theme = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, marginTop: 12, borderRadius: 14,
        borderWidth: 1, borderColor: theme.border, backgroundColor: pressed ? theme.border : theme.card,
      })}
    >
      <MaterialIcons name={icon} size={28} color={color} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text }}>{title}</Text>
        <Text style={{ fontSize: 14, color: theme.subtitle, marginTop: 2 }}>{description}</Text>
      </View>
    </Pressable>
  );
};

interface PasteListSheetProps {
  /** Itens lidos do texto colado. Null fecha o painel. */
  drafts: ItemDraft[] | null;
  /** Texto acima da lista; o padrão é o da lista colada. */
  description?: string;
  onConfirm: (drafts: ItemDraft[], mode: PasteMode) => void;
  /**
   * Itens que já estão na lista. Se houver, pergunta se é para acrescentar ou substituir.
   * O modo compras não passa: lá os itens colados entram sempre como extras.
   */
  currentItems?: Item[];
  onClose: () => void;
  /** Só para a lista copiada: descarta de vez (não volta no banner nem abre de novo). */
  onDiscard?: () => void;
}

/**
 * Prévia de uma lista colada na barra de entrada (ex.: do WhatsApp).
 * Todos os itens vêm marcados; tocar desmarca. O botão adiciona os marcados de uma vez, com Desfazer.
 * Se a lista atual já tem itens, antes pergunta se é para acrescentar a ela ou substituí-la.
 */
export const PasteListSheet: React.FC<PasteListSheetProps> = ({ drafts, description = APP_STRINGS.paste.description, onConfirm, currentItems = [], onClose, onDiscard }) => {
  const theme = useAppTheme();
  const [shown, setShown] = useState<ItemDraft[] | null>(drafts);
  const [skipped, setSkipped] = useState<ReadonlySet<number>>(new Set());
  /** Segundo passo: acrescentar ou substituir. */
  const [asking, setAsking] = useState(false);
  // Nova lista colada: mostra e marca tudo de novo.
  if (drafts && drafts !== shown) {
    setShown(drafts);
    setSkipped(new Set());
    setAsking(false);
  }

  const toggle = (index: number) => setSkipped(prev => {
    const next = new Set(prev);
    if (next.has(index)) next.delete(index); else next.add(index);
    return next;
  });

  const selected = (shown ?? []).filter((_, i) => !skipped.has(i));

  return (
    <BottomSheet
      visible={drafts !== null}
      onClose={onClose}
      expandable
      title={asking ? APP_STRINGS.paste.askTitle : APP_STRINGS.paste.title(shown?.length ?? 0)}
      headerIcon={asking ? 'arrow-back' : 'close'}
      onHeaderIconPress={asking ? () => setAsking(false) : undefined}
      onBackPress={asking ? () => setAsking(false) : undefined}
    >
      {asking ? (
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.subtitle }}>{APP_STRINGS.paste.askDescription(currentItems.length)}</Text>
          <Choice
            icon="playlist-add"
            color={theme.accent}
            title={APP_STRINGS.paste.addTitle}
            description={APP_STRINGS.paste.addDescription(countRepeated(currentItems, selected))}
            onPress={() => onConfirm(selected, 'add')}
          />
          <Choice
            icon="swap-horiz"
            color={theme.orange}
            title={APP_STRINGS.paste.replaceTitle}
            description={APP_STRINGS.paste.replaceDescription}
            onPress={() => onConfirm(selected, 'replace')}
          />
        </View>
      ) : (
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
            onPress={() => { if (currentItems.length > 0) setAsking(true); else onConfirm(selected, 'add'); }}
          />
        </View>
      </View>
      )}
    </BottomSheet>
  );
};
