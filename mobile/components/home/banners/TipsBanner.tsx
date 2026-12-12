import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useAppTheme } from '../../../constants/ThemeContext';
import { APP_STRINGS } from '../../../constants/strings';
import type { Tip } from '../../../utils/banners';
import { BannerCard } from './BannerCard';

/** Tempo de cada dica no banner. */
export const TIP_MS = 6000;
const HOUR_MS = 60 * 60 * 1000;

/**
 * Banner de dicas: fica sempre na faixa e não pode ser dispensado. As dicas se revezam sozinhas;
 * tocar passa para a próxima. A dica de partida muda a cada hora, para não começar sempre pela mesma.
 */
export const TipsBanner: React.FC<{ tips: Tip[]; width: number }> = ({ tips, width }) => {
  const theme = useAppTheme();
  const reduceMotion = useReducedMotion();
  const count = tips.length;
  const [index, setIndex] = useState(() => Math.floor(Date.now() / HOUR_MS) % Math.max(1, count));

  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % count), TIP_MS);
    return () => clearInterval(timer);
  }, [count]);

  if (count === 0) return null;
  const current = index % count;
  const tip = tips[current];

  return (
    <BannerCard
      width={width} color={theme.logo} icon="lightbulb-outline" decoration="tips-and-updates"
      title={APP_STRINGS.banners.tipTitle}
      accessibilityLabel={`${APP_STRINGS.banners.tipTitle}: ${tip.text}. ${APP_STRINGS.banners.tipNext}`}
      onPress={() => setIndex(i => (i + 1) % count)}
    >
      <View style={{ flex: 1, justifyContent: 'center', paddingRight: 24 }}>
        <Animated.Text
          key={tip.id}
          entering={reduceMotion ? undefined : FadeIn.duration(350)}
          style={{ fontSize: 13, lineHeight: 17, color: theme.text }}
          numberOfLines={3}
        >
          {tip.text}
        </Animated.Text>
      </View>
    </BannerCard>
  );
};
