import React, { useEffect, useState } from 'react';
import { View, type StyleProp, type TextStyle } from 'react-native';
import Animated, { FadeInDown, FadeInUp, FadeOutDown, FadeOutUp, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

interface RollingNumberProps {
  value: number;
  /** Texto exibido (padrão: o próprio número). Ex.: "1,5". */
  text?: string;
  style?: StyleProp<TextStyle>;
  /** Dá um pulinho a cada mudança (ex.: quantidade do item). */
  bounce?: boolean;
}

/**
 * Número que rola ao mudar, como um contador: o novo entra por baixo quando aumenta e por cima quando diminui.
 * Na primeira exibição não anima.
 */
export const RollingNumber: React.FC<RollingNumberProps> = ({ value, text, style, bounce = false }) => {
  const [shown, setShown] = useState({ value, up: true, changed: false });
  if (shown.value !== value) setShown({ value, up: value > shown.value, changed: true });

  const scale = useSharedValue(1);
  useEffect(() => {
    if (!bounce || !shown.changed) return;
    scale.set(withSequence(withTiming(1.25, { duration: 90 }), withSpring(1, { damping: 8, stiffness: 260 })));
  }, [shown, bounce, scale]);

  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const label = text ?? String(value);

  return (
    <View style={{ overflow: 'hidden' }}>
      <Animated.View style={bounceStyle}>
        <Animated.Text
          key={label}
          style={style}
          entering={shown.changed ? (shown.up ? FadeInDown : FadeInUp).duration(180) : undefined}
          exiting={(shown.up ? FadeOutUp : FadeOutDown).duration(140)}
        >
          {label}
        </Animated.Text>
      </Animated.View>
    </View>
  );
};
