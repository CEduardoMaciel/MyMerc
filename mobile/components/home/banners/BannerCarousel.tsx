import React, { useEffect, useRef, useState } from 'react';
import { View, Text, useWindowDimensions, type NativeSyntheticEvent, type NativeScrollEvent, type ScrollViewInstance } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useFocusEffect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { ScrollView } from 'react-native-gesture-handler';
import { groupColors, groupIcons, GRUPOS, type Grupo, type QuickList } from '../../../constants/constants';
import { useAppTheme } from '../../../constants/ThemeContext';
import { APP_STRINGS } from '../../../constants/strings';
import type { Banner, SavedListLike } from '../../../utils/banners';
import type { SharedList } from '../../../utils/shareList';
import { describeReminder, type Reminder } from '../../../utils/reminders';
import { WEEKDAYS } from '../../../utils/purchaseHistory';
import type { Suggestion } from '../../../utils/itemHistory';
import { withAlpha } from '../../../utils/color';
import { Chip } from '../../common/Chip';
import { IconButton } from '../../common/IconButton';
import { BannerCard } from './BannerCard';
import { TIP_MS, TipsBanner } from './TipsBanner';

type SuggestionKind = 'due' | 'forgotten' | 'weekday';

const MAX_GROUP_ICONS = 4;
const GAP = 10;
const SIDE_PADDING = 16;
/** Quanto do próximo banner aparece na borda, para mostrar que a faixa continua. */
const PEEK = 28;
const MAX_CARD_WIDTH = 420;
/** Tempo de cada banner na passagem automática. */
export const AUTOPLAY_MS = 5000;
/** Depois de um toque ou arraste, a passagem automática espera este tempo parada antes de voltar. */
const RESUME_AFTER_MS = 6000;

export interface BannerHandlers {
  onResume: () => void;
  /** Lista do MyMerc copiada: abre a prévia para importar. */
  onImportCopied: (id: string, list: SharedList) => void;
  onOpenQuickList: (list: QuickList) => void;
  /** Toque num chip de sugestão; `kind` diz de qual banner veio. */
  onAddSuggestion: (s: Suggestion, kind: SuggestionKind) => void;
  onAddAll: (list: Suggestion[], kind: SuggestionKind) => void;
  onSaveCurrent: () => void;
  /** Ritmo de compra: leva até a barra de entrada para montar a lista. */
  onStartList: () => void;
  /** Lista do mês montada pelo app: abre a prévia direto. */
  onOpenSavedList: (list: SavedListLike) => void;
  /** Sugestão de lembrete: cria o lembrete de compra. */
  onCreateReminder: (reminder: Reminder) => void;
  /** Banner das listas salvas: abre o painel para escolher uma. */
  onOpenSavedLists: () => void;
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

/**
 * Chips de itens sugeridos, com ✓ nos que já entraram na lista, e o botão de adicionar todos.
 * Sempre numa linha só: o banner tem altura fixa, e uma segunda linha cortava o texto. Nome longo encurta com "…".
 */
const SuggestionRow = ({ items, listKeys, color, onAdd, onAddAll }: {
  items: Suggestion[]; listKeys: Set<string>; color: string;
  onAdd: (s: Suggestion) => void; onAddAll: (list: Suggestion[]) => void;
}) => {
  const theme = useAppTheme();
  const missing = items.filter(s => !listKeys.has(s.key));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
      <View style={{ flex: 1, flexDirection: 'row', gap: 6, overflow: 'hidden' }}>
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
              style={{ height: 30, paddingHorizontal: 10, flexShrink: 1, backgroundColor: inList ? withAlpha(theme.accent, 0.2) : withAlpha(color, 0.16) }}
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
      {groups.slice(0, MAX_GROUP_ICONS).map(g => <MaterialIcons key={g} name={groupIcons[g]} size={16} color={groupColors[g]} />)}
      {groups.length > MAX_GROUP_ICONS && <Text style={{ fontSize: 12, fontWeight: '700', color }}>+{groups.length - MAX_GROUP_ICONS}</Text>}
    </View>
  );
};

/**
 * Faixa de banners da tela inicial: compra em andamento, itens que faltam, listagens rápidas,
 * listas salvas, convite para salvar e dicas. Rola para o lado; cada cartão tem uma ação de um toque.
 */
/** Bolinha de posição. A ativa vira uma pílula que enche durante o tempo do banner. */
const Dot = ({ active, progress, color, track }: { active: boolean; progress: SharedValue<number>; color: string; track: string }) => {
  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));
  return (
    <View style={{ width: active ? 22 : 6, height: 6, borderRadius: 3, backgroundColor: active ? track : withAlpha(track, 0.35), overflow: 'hidden' }}>
      {active && <Animated.View style={[{ height: '100%', backgroundColor: color }, fillStyle]} />}
    </View>
  );
};

export const BannerCarousel: React.FC<BannerCarouselProps> = ({ banners, listKeys, ...h }) => {
  const theme = useAppTheme();
  const { width: screenWidth } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const cardWidth = Math.min(screenWidth - SIDE_PADDING - PEEK - GAP, MAX_CARD_WIDTH);
  const interval = cardWidth + GAP;
  const count = banners.length;

  const scrollRef = useRef<ScrollViewInstance>(null);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(true);
  const progress = useSharedValue(0);

  // Banners mudaram (dispensado, lista limpa, item adicionado): continua no mesmo cartão se ele ainda existe;
  // senão, no mais próximo. Sem isso o índice podia ficar além do fim e a faixa parava num espaço vazio.
  const ids = banners.map(b => b.id).join('|');
  const [shownIds, setShownIds] = useState(ids);
  if (ids !== shownIds) {
    const current = shownIds.split('|')[index];
    const found = banners.findIndex(b => b.id === current);
    setShownIds(ids);
    setIndex(found >= 0 ? found : Math.max(0, Math.min(index, count - 1)));
  }

  // ...e leva a rolagem até esse cartão, sem animação.
  useEffect(() => {
    scrollRef.current?.scrollTo({ x: index * interval, animated: false });
    // Só quando os banners mudam: o índice também muda ao arrastar, e aí a rolagem já está certa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  // Fora da tela (ex.: no modo compras), a faixa não passa sozinha.
  useFocusEffect(React.useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));

  // Dica tem mais texto: fica mais tempo à mostra.
  const duration = banners[index]?.kind === 'tip' ? TIP_MS : AUTOPLAY_MS;
  const autoplay = count > 1 && !paused && focused && !reduceMotion;

  // A pílula ativa enche durante o tempo do banner; ao terminar, a faixa passa para o próximo.
  useEffect(() => {
    cancelAnimation(progress);
    progress.set(0);
    if (!autoplay) return;
    progress.set(withTiming(1, { duration, easing: Easing.linear }));
    const timer = setTimeout(() => {
      const next = (index + 1) % count;
      scrollRef.current?.scrollTo({ x: next * interval, animated: true });
      setIndex(next);
    }, duration);
    return () => clearTimeout(timer);
  }, [autoplay, duration, index, count, interval, progress]);

  useEffect(() => () => { if (resumeTimer.current) clearTimeout(resumeTimer.current); }, []);

  /** Toque ou arraste: para a passagem automática enquanto a pessoa mexe. */
  const pause = () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = null;
    setPaused(true);
  };

  /** Mão fora da faixa: volta a passar sozinha depois de um tempo parada. */
  const scheduleResume = () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), RESUME_AFTER_MS);
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    // O último banner não chega a alinhar no início: no fim da rolagem, ele é o atual.
    const atEnd = contentOffset.x >= contentSize.width - layoutMeasurement.width - 2;
    const current = atEnd ? count - 1 : Math.round(contentOffset.x / interval);
    setIndex(Math.max(0, Math.min(count - 1, current)));
    scheduleResume();
  };

  if (count === 0) return null;

  // Listas salvas alternam cores do tema para se diferenciar.

  const render = (b: Banner) => {
    switch (b.kind) {
      case 'resume':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.accent} icon="shopping-cart" decoration="shopping-cart-checkout"
            title={APP_STRINGS.banners.resumeTitle} subtitle={APP_STRINGS.banners.resumeSubtitle(b.inCart, b.total)}
            accessibilityLabel={APP_STRINGS.banners.resumeLabel} onPress={h.onResume} onDismiss={() => h.onDismiss(b)}
          >
            <View style={{ height: 6, borderRadius: 3, backgroundColor: withAlpha(theme.accent, 0.2), overflow: 'hidden' }}>
              <View style={{ width: `${b.total ? (b.inCart / b.total) * 100 : 0}%`, height: '100%', backgroundColor: theme.accent }} />
            </View>
          </BannerCard>
        );
      case 'clipboard':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.accent} icon="content-paste" decoration="move-to-inbox"
            title={APP_STRINGS.banners.clipboardTitle} subtitle={APP_STRINGS.banners.clipboardSubtitle(b.list.title, b.list.drafts.map(d => d.name))}
            accessibilityLabel={APP_STRINGS.banners.clipboardLabel(b.list.title, b.list.drafts.length)}
            onPress={() => h.onImportCopied(b.id, b.list)} onDismiss={() => h.onDismiss(b)}
          >
            <GroupIcons items={b.list.drafts} color={theme.accent} />
          </BannerCard>
        );
      case 'quickList':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.orange} icon="flash-on" decoration="watch-later"
            title={APP_STRINGS.banners.quickListTitle} subtitle={APP_STRINGS.banners.quickListSubtitle(b.list.items.length, b.list.date)}
            onPress={() => h.onOpenQuickList(b.list)} onDismiss={() => h.onDismiss(b)}
          >
            <GroupIcons items={b.list.items} color={theme.orange} />
          </BannerCard>
        );
      case 'due':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.orange} icon="schedule"
            title={APP_STRINGS.banners.dueTitle} subtitle={APP_STRINGS.banners.dueSubtitle(b.items[0].name, b.items[0].days)}
            onDismiss={() => h.onDismiss(b)}
          >
            <SuggestionRow items={b.items} listKeys={listKeys} color={theme.orange} onAdd={s => h.onAddSuggestion(s, 'due')} onAddAll={l => h.onAddAll(l, 'due')} />
          </BannerCard>
        );
      case 'forgotten':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.buttonBlue} icon="favorite"
            title={APP_STRINGS.banners.forgottenTitle} subtitle={APP_STRINGS.banners.forgottenSubtitle}
            onDismiss={() => h.onDismiss(b)}
          >
            <SuggestionRow items={b.items} listKeys={listKeys} color={theme.buttonBlue} onAdd={s => h.onAddSuggestion(s, 'forgotten')} onAddAll={l => h.onAddAll(l, 'forgotten')} />
          </BannerCard>
        );
      case 'weekday':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.accent} icon="event-repeat"
            title={APP_STRINGS.banners.weekdayTitle(WEEKDAYS[b.weekday])} subtitle={APP_STRINGS.banners.weekdaySubtitle}
            onDismiss={() => h.onDismiss(b)}
          >
            <SuggestionRow items={b.items} listKeys={listKeys} color={theme.accent} onAdd={s => h.onAddSuggestion(s, 'weekday')} onAddAll={l => h.onAddAll(l, 'weekday')} />
          </BannerCard>
        );
      case 'rhythm':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.buttonBlue} icon="event" decoration="calendar-month"
            title={APP_STRINGS.banners.rhythmTitle(b.daysUntil)} subtitle={APP_STRINGS.banners.rhythmSubtitle(b.everyDays, WEEKDAYS[b.nextWeekday])}
            accessibilityLabel={`${APP_STRINGS.banners.rhythmTitle(b.daysUntil)} ${APP_STRINGS.banners.rhythmLabel}`}
            onPress={h.onStartList} onDismiss={() => h.onDismiss(b)}
          />
        );
      case 'reminder':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.orange} icon="notifications-active" decoration="alarm"
            title={APP_STRINGS.banners.reminderTitle} subtitle={APP_STRINGS.banners.reminderSubtitle(describeReminder(b.reminder), b.everyDays)}
            accessibilityLabel={APP_STRINGS.banners.reminderLabel(describeReminder(b.reminder))}
            onPress={() => h.onCreateReminder(b.reminder)} onDismiss={() => h.onDismiss(b)}
          />
        );
      case 'monthly':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.logo} icon="auto-awesome" decoration="calendar-month"
            title={APP_STRINGS.banners.monthlyTitle} subtitle={APP_STRINGS.banners.monthlySubtitle(b.list.items.length)}
            onPress={() => h.onOpenSavedList(b.list)} onDismiss={() => h.onDismiss(b)}
          >
            <GroupIcons items={b.list.items} color={theme.logo} />
          </BannerCard>
        );
      case 'saveCurrent':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.logo} icon="bookmark-add" decoration="bookmarks"
            title={APP_STRINGS.banners.saveCurrentTitle} subtitle={APP_STRINGS.banners.saveCurrentSubtitle(b.itemCount)}
            onPress={h.onSaveCurrent} onDismiss={() => h.onDismiss(b)}
          />
        );
      case 'savedList':
        return (
          <BannerCard
            key={b.id} width={cardWidth} color={theme.buttonBlue} icon="receipt-long" decoration="bookmarks"
            title={APP_STRINGS.savedLists.bannersTitle} subtitle={b.lists.map(l => l.name).join(' · ')}
            accessibilityLabel={APP_STRINGS.savedLists.bannerLabel(b.lists.length)}
            onPress={h.onOpenSavedLists}
          />
        );
      case 'tip':
        return <TipsBanner key={b.id} tips={b.tips} width={cardWidth} active={banners[index]?.id === b.id} />;
    }
  };

  const activeColor = (() => {
    const b = banners[Math.min(index, count - 1)];
    if (b.kind === 'resume' || b.kind === 'clipboard') return theme.accent;
    if (b.kind === 'quickList' || b.kind === 'due' || b.kind === 'reminder') return theme.orange;
    if (b.kind === 'forgotten' || b.kind === 'rhythm' || b.kind === 'savedList') return theme.buttonBlue;
    if (b.kind === 'weekday') return theme.accent;
    return theme.logo;
  })();

  return (
    <View style={{ paddingTop: 4, paddingBottom: 8 }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={interval}
        disableIntervalMomentum
        onTouchStart={pause}
        onTouchEnd={scheduleResume}
        onScrollBeginDrag={pause}
        onMomentumScrollEnd={handleMomentumEnd}
        contentContainerStyle={{ paddingHorizontal: SIDE_PADDING, gap: GAP }}
      >
        {banners.map(render)}
      </ScrollView>
      {count > 1 && (
        <View
          style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5, marginTop: 6 }}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {banners.map((b, i) => (
            <Dot key={b.id} active={i === index} progress={progress} color={activeColor} track={withAlpha(theme.subtitle, 0.35)} />
          ))}
        </View>
      )}
    </View>
  );
};
