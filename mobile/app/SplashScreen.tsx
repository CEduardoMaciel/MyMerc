import React, { useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { useSplashAnimations } from '../useSplashAnimations';
import { useAppTheme } from '../constants/ThemeContext';
import { localStyles } from './SplashScreen.styles';

/** Pausa entre o fim da animação e a entrada no app. */
const ENTER_DELAY_MS = 1000;

/** Abertura do app: a animação roda e, 1 segundo depois, o app entra sozinho. */
export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const theme = useAppTheme();
  const {
    cartScale, cartMove, cartShake, roadOpacity, logoOpacity, logoScale, logoTranslateY,
    handAnimY, handOpacity, productAnimY, productOpacity,
    particles, particlesOpacity,
    startEntranceSequence, startExitSequence
  } = useSplashAnimations();

  useEffect(() => {
    // A tela pode sair antes do fim (notificação tocada): aí nada mais dispara.
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    startEntranceSequence(() => {
      if (!active) return;
      timer = setTimeout(() => startExitSequence(() => { if (active) onFinish(); }), ENTER_DELAY_MS);
    });
    return () => { active = false; clearTimeout(timer); };
    // A animação roda uma vez só, ao montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={[localStyles.container, { backgroundColor: theme.background }]}>
      <Animated.View style={[localStyles.roadContainer, { opacity: roadOpacity }]}>
        <View style={[localStyles.roadLineLeft, { backgroundColor: theme.road }]} />
        <View style={[localStyles.roadLineRight, { backgroundColor: theme.road }]} />
      </Animated.View>

      <Animated.View style={[localStyles.contentGroup, { transform: [{ translateY: logoTranslateY }] }]}>
        <Animated.View style={{
          position: 'absolute',
          top: 0,
          opacity: productOpacity,
          transform: [{ translateY: productAnimY }],
          zIndex: 5
        }}>
          <MaterialIcons name="archive" size={24} color={theme.accent} />
        </Animated.View>
        
        <Animated.View style={{
          position: 'absolute',
          top: 0,
          opacity: handOpacity,
          transform: [{ translateY: handAnimY }],
          zIndex: 6
        }}>{/* Corrigido: A cor da mão deve ser definida no ThemeContext se for variável */}
          <MaterialIcons name="pan-tool" size={40} color={theme.orange} />
        </Animated.View>

        <Animated.View style={{
          transform: [
            { translateY: cartMove }, 
            { scale: cartScale },
            { translateX: cartShake }
          ],
          zIndex: 1
        }}>
          <MaterialIcons name="shopping-cart" size={40} color={theme.accent} />
        </Animated.View>

        <Animated.View style={{ 
          opacity: logoOpacity, 
          transform: [{ scale: logoScale }],
          position: 'absolute',
          alignItems: 'center',
          zIndex: 10 // Garante que fica por cima
        }}>
          <Text style={[localStyles.logoText, { color: theme.logo }]}>MyMerc</Text>
          <Text style={[localStyles.tagline, { color: theme.subtitle }]}>Suas compras em ordem</Text>
        </Animated.View>
      </Animated.View>

      <Animated.View style={[localStyles.particlesContainer, { opacity: particlesOpacity }]}>
        {particles.map((p, i) => (
          <Animated.View 
            key={i} 
            style={[localStyles.particle, { transform: [{ translateX: p.x }, { translateY: p.y }] }]} 
          />
        ))}
      </Animated.View>
    </View>
  );
}
