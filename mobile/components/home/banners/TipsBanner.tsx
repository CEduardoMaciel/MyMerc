import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useAppTheme } from '../../../constants/ThemeContext';
import { APP_STRINGS } from '../../../constants/strings';
import type { Tip } from '../../../utils/banners';
import { BannerCard } from './BannerCard';

/** Tempo de cada dica no banner: dá para ler com calma. */
export const TIP_MS = 10000;
/** Com a dica na tela, ela só troca depois que a faixa teria passado: assim não muda bem na hora de sair. */
const SWAP_MS = TIP_MS + 700;
/** Espera a faixa terminar de passar para deixar a próxima dica pronta, fora da vista. */
const LEAVE_MS = 500;
const HOUR_MS = 60 * 60 * 1000;

/**
 * `active`: é o banner à mostra na faixa.
 * Banner de dicas: fica sempre na faixa e não pode ser dispensado. As dicas se revezam sozinhas;
 * tocar passa para a próxima. A dica de partida muda a cada hora, para não começar sempre pela mesma.
 */
export const TipsBanner: React.FC<{ tips: Tip[]; width: number; active: boolean }> = ({ tips, width, active }) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const count = tips.length;
  const [index, setIndex] = useState(() => Math.floor(Date.now() / HOUR_MS) % Math.max(1, count));

  useEffect(() => {
    if (count < 2 || !active) return;
    const timer = setTimeout(() => setIndex(i => (i + 1) % count), SWAP_MS);
    return () => clearTimeout(timer);
  }, [count, active, index]);

  // Saiu da vista: na próxima volta, já é outra dica.
  useEffect(() => {
    if (active || count < 2) return;
    const timer = setTimeout(() => setIndex(i => (i + 1) % count), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [active, count]);

  if (count === 0) return null;
  const current = index % count;
  const tip = tips[current];
  const market = tip.about === 'market';
  const title = market ? APP_STRINGS.banners.marketTipTitle : APP_STRINGS.banners.tipTitle;

  return (
    <BannerCard
      width={width} color={market ? theme.orange : theme.logo}
      icon={market ? 'storefront' : 'lightbulb-outline'} decoration={market ? 'storefront' : 'tips-and-updates'}
      title={title}
      accessibilityLabel={`${title}: ${tip.text}. ${APP_STRINGS.banners.tipNext}`}
      onPress={() => setIndex(i => (i + 1) % count)}
    >
      <View style={{ flex: 1, justifyContent: 'center', paddingRight: 24 }}>
        <Animated.Text
          key={tip.id}
          entering={reduceMotion ? undefined : FadeIn.duration(350)}
          style={{ fontSize: 15, lineHeight: 20, color: theme.text }}
          numberOfLines={3}
          // O cartão tem altura fixa: além disso a terceira linha seria cortada.
          maxFontSizeMultiplier={1.15}
        >
          {tip.text}
        </Animated.Text>
      </View>
    </BannerCard>
  );
};
