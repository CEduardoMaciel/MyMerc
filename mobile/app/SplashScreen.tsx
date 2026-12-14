import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

import { useSplashAnimations } from '../useSplashAnimations';
import { useAppTheme } from '../constants/ThemeContext';
import { localStyles } from './SplashScreen.styles';
import { IconButton } from '../components/common';
import { APP_STRINGS } from '../constants/strings';

const { height } = Dimensions.get('window');

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  // Um toque só: a animação de saída não começa duas vezes.
  const entering = useRef(false);
  const {
    cartScale, cartMove, cartShake, roadOpacity, logoOpacity, logoScale, logoTranslateY,
    handAnimY, handOpacity, productAnimY, productOpacity,
    loginOpacity, loginTranslateY, particles, particlesOpacity,
    startEntranceSequence, startExitSequence
  } = useSplashAnimations();

  useEffect(() => { startEntranceSequence(); }, []);

  const handleEnter = () => {
    if (entering.current) return;
    entering.current = true;
    startExitSequence(onFinish);
  };

  return (
    <View style={[localStyles.container, { backgroundColor: theme.background }]}>
      <IconButton
        icon="settings"
        accessibilityLabel={APP_STRINGS.buttons.settings}
        onPress={() => router.push('/configuracao')}
        style={{ position: 'absolute', top: 12 + insets.top, right: 20, zIndex: 100 }}
      />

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

      <Animated.View style={{
        opacity: loginOpacity,
        transform: [{ translateY: loginTranslateY }],
        position: 'absolute',
        bottom: height * 0.12 + insets.bottom,
        alignItems: 'center',
        zIndex: 20
      }}>
        <IconButton
          icon="login"
          variant="filled"
          size="lg"
          accessibilityLabel={APP_STRINGS.buttons.enter}
          onPress={handleEnter}
        />
      </Animated.View>
    </View>
  );
}
