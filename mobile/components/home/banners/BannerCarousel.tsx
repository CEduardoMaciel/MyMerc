import React from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScrollView } from 'react-native-gesture-handler';
import { groupIcons, GRUPOS, type Grupo, type QuickList } from '../../../constants/constants';
import { useAppTheme } from '../../../constants/ThemeContext';
import { APP_STRINGS } from '../../../constants/strings';
import type { Banner, SavedListLike } from '../../../utils/banners';
import type { Suggestion } from '../../../utils/itemHistory';
import { withAlpha } from '../../../utils/color';
import { Chip } from '../../common/Chip';
import { IconButton } from '../../common/IconButton';
import { BannerCard, BANNER_WIDTH } from './BannerCard';

type SuggestionKind = 'due' | 'forgotten';

const MAX_GROUP_ICONS = 4;
const GAP = 10;

export interface BannerHandlers {
  onResume: () => void;
  onOpenQuickList: (list: QuickList) => void;
  /** Toque num chip de sugestão; `kind` diz de qual banner veio. */
  onAddSuggestion: (s: Suggestion, kind: SuggestionKind) => void;
  onAddAll: (list: Suggestion[], kind: SuggestionKind) => void;
  onSaveCurrent: () => void;
  onOpenSavedList: (list: SavedListLike) => void;
  onDismiss: (banner: Banner, withUndo?: boolean) => void;
}

interface BannerCarouselProps extends BannerHandlers {
  banners: Banner[];
  /** Nomes normalizados dos itens que estão na lista agora (o chip mostra ✓). */
  listKeys: Set<string>;
}

const listGroups = (items: { grupo: Grupo }[]): Grupo[] => {
  const present = new Set(items.map(i => i.grupo));
  return GRUPOS.filter(g => present.has(g));
};

/** Chips de itens sugeridos, com ✓ nos que já entraram na lista, e o botão de adicionar todos. */
const SuggestionRow = ({ items, listKeys, color, onAdd, onAddAll }: {
  items: Suggestion[]; listKeys: Set<string>; color: string;
  onAdd: (s: Suggestion) => void; onAddAll: (list: Suggestion[]) => void;
}) => {
  const theme = useAppTheme();
  const missing = items.filter(s => !listKeys.has(s.key));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
      <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {items.map(s => {
          const inList = listKeys.has(s.key);
          return (
            <Chip
              key={s.key}
              label={s.name}
              checked={inList}
              selected={inList}
              accessibilityLabel={inList ? APP_STRINGS.home.suggestionInList(s.name) : APP_STRINGS.banners.addItem(s.name)}
              onPress={() => { if (!inList) onAdd(s); }}
              style={{ height: 30, paddingHorizontal: 10, backgroundColor: inList ? withAlpha(theme.accent, 0.2) : withAlpha(color, 0.16) }}
            />
          );
        })}
      </View>
      {missing.length > 1 ? (
        <IconButton icon="playlist-add" size="sm" color={color} accessibilityLabel={APP_STRINGS.banners.addAll} onPress={() => onAddAll(missing)} />
      ) : missing.length === 0 ? (
        <MaterialIcons name="check-circle" size={26} color={theme.accent} accessibilityLabel={APP_STRINGS.banners.allInList} />
      ) : null}
    </View>
  );
};

const GroupIcons = ({ items, color }: { items: { grupo: Grupo }[]; color: string }) => {
  const groups = listGroups(items);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {groups.slice(0, MAX_GROUP_ICONS).map(g => <MaterialIcons key={g} name={groupIcons[g]} size={16} color={color} />)}
      {groups.length > MAX_GROUP_ICONS && <Text style={{ fontSize: 12, fontWeight: '700', color }}>+{groups.length - MAX_GROUP_ICONS}</Text>}
    </View>
  );
};

/**
 * Faixa de banners da tela inicial: compra em andamento, itens que faltam, listagens rápidas,
 * listas salvas, convite para salvar e dicas. Rola para o lado; cada cartão tem uma ação de um toque.
 */
export const BannerCarousel: React.FC<BannerCarouselProps> = ({ banners, listKeys, ...h }) => {
  const theme = useAppTheme();
  if (banners.length === 0) return null;

  // Listas salvas alternam cores do tema para se diferenciar.
  const savedPalette = [theme.buttonBlue, theme.logo, theme.accent];
  let savedIndex = 0;

  const render = (b: Banner) => {
    switch (b.kind) {
      case 'resume':
        return (
          <BannerCard
            key={b.id} color={theme.accent} icon="shopping-cart" decoration="shopping-cart-checkout"
            title={APP_STRINGS.banners.resumeTitle} subtitle={APP_STRINGS.banners.resumeSubtitle(b.inCart, b.total)}
            accessibilityLabel={APP_STRINGS.banners.resumeLabel} onPress={h.onResume} onDismiss={() => h.onDismiss(b)}
          >
            <View style={{ height: 6, borderRadius: 3, backgroundColor: withAlpha(theme.accent, 0.2), overflow: 'hidden' }}>
              <View style={{ width: `${b.total ? (b.inCart / b.total) * 100 : 0}%`, height: '100%', backgroundColor: theme.accent }} />
            </View>
          </BannerCard>
        );
      case 'quickList':
        return (
          <BannerCard
            key={b.id} color={theme.orange} icon="flash-on" decoration="remove-shopping-cart"
            title={APP_STRINGS.banners.quickListTitle} subtitle={APP_STRINGS.banners.quickListSubtitle(b.list.items.length, b.list.date)}
            onPress={() => h.onOpenQuickList(b.list)} onDismiss={() => h.onDismiss(b)}
          >
            <GroupIcons items={b.list.items} color={theme.orange} />
          </BannerCard>
        );
      case 'due':
        return (
          <BannerCard
            key={b.id} color={theme.orange} icon="schedule"
            title={APP_STRINGS.banners.dueTitle} subtitle={APP_STRINGS.banners.dueSubtitle(b.items[0].name, b.items[0].days)}
            onDismiss={() => h.onDismiss(b)}
          >
            <SuggestionRow items={b.items} listKeys={listKeys} color={theme.orange} onAdd={s => h.onAddSuggestion(s, 'due')} onAddAll={l => h.onAddAll(l, 'due')} />
          </BannerCard>
        );
      case 'forgotten':
        return (
          <BannerCard
            key={b.id} color={theme.buttonBlue} icon="favorite"
            title={APP_STRINGS.banners.forgottenTitle} subtitle={APP_STRINGS.banners.forgottenSubtitle}
            onDismiss={() => h.onDismiss(b)}
          >
            <SuggestionRow items={b.items} listKeys={listKeys} color={theme.buttonBlue} onAdd={s => h.onAddSuggestion(s, 'forgotten')} onAddAll={l => h.onAddAll(l, 'forgotten')} />
          </BannerCard>
        );
      case 'saveCurrent':
        return (
          <BannerCard
            key={b.id} color={theme.logo} icon="bookmark-add" decoration="bookmarks"
            title={APP_STRINGS.banners.saveCurrentTitle} subtitle={APP_STRINGS.banners.saveCurrentSubtitle(b.itemCount)}
            onPress={h.onSaveCurrent} onDismiss={() => h.onDismiss(b)}
          />
        );
      case 'savedList': {
        const color = savedPalette[savedIndex++ % savedPalette.length];
        return (
          <BannerCard
            key={b.id} color={color} icon="receipt-long" decoration="receipt-long"
            title={b.list.name} subtitle={APP_STRINGS.savedLists.itemCount(b.list.items.length)}
            accessibilityLabel={`${APP_STRINGS.savedLists.open(b.list.name)}, ${APP_STRINGS.savedLists.itemCount(b.list.items.length)}`}
            onPress={() => h.onOpenSavedList(b.list)}
          >
            <GroupIcons items={b.list.items} color={color} />
          </BannerCard>
        );
      }
      case 'tip':
        return (
          <BannerCard
            key={b.id} color={theme.subtitle} icon="lightbulb-outline"
            title={APP_STRINGS.banners.tipTitle} subtitle={b.tip.text}
            accessibilityLabel={`${APP_STRINGS.banners.tipTitle}: ${b.tip.text}. ${APP_STRINGS.banners.tipGotIt}`}
            onPress={() => h.onDismiss(b, false)} onDismiss={() => h.onDismiss(b)}
          />
        );
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      snapToInterval={BANNER_WIDTH + GAP}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 12, gap: GAP }}
    >
      {banners.map(render)}
    </ScrollView>
  );
};
