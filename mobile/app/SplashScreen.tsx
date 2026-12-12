import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, TouchableOpacity, Dimensions, TextInput, KeyboardAvoidingView, Platform, FlatList, type TextInputInstance } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

import { useSplashAnimations } from '../useSplashAnimations';
import { useAppTheme } from '../constants/ThemeContext';
import { localStyles } from './SplashScreen.styles';
import { ProfileItemRow } from '../components';
import { useProfileManager } from '../hooks';
import { IconButton } from '../components/common';
import { APP_STRINGS } from '../constants/strings';

const { height, width } = Dimensions.get('window');

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const userInputRef = useRef<TextInputInstance>(null);
  const {
    cartScale, cartMove, cartShake, roadOpacity, logoOpacity, logoScale, logoTranslateY,
    handAnimY, handOpacity, productAnimY, productOpacity,
    loginOpacity, loginTranslateY, particles, particlesOpacity,
    startEntranceSequence, startExitSequence
  } = useSplashAnimations();

  const { 
    profiles, username, setUsername, isCreatingProfile, setIsCreatingProfile, 
    handleCreateProfile, handleDeleteProfile, handleSelectProfile: selectProfile 
  } = useProfileManager();

  useEffect(() => { startEntranceSequence(); }, []);

  const handleSelectProfile = async (selectedUser: string) => {
    // Delega a lógica de persistência e autenticação para o hook
    const success = await selectProfile(selectedUser);
    if (success) {
      startExitSequence(onFinish);
    }
  };
  
  // Centralização de estilos baseada no tema facilitada pelo Hook useAppTheme
  const isDark = theme.background !== '#fff';

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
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
            <TouchableOpacity 
              activeOpacity={1} 
              onLongPress={() => handleSelectProfile('Admin')}
            >
              <Text style={[localStyles.logoText, { color: theme.logo }]}>MyMerc</Text>
            </TouchableOpacity>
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
          width: '85%', 
          position: 'absolute',
          bottom: height * 0.10 + insets.bottom,
          maxHeight: height * 0.4,
          zIndex: 20 
        }}>
          {isCreatingProfile ? (
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 15 }}>
                <IconButton
                  icon="arrow-back"
                  variant="ghost"
                  size="sm"
                  color={theme.subtitle}
                  accessibilityLabel={APP_STRINGS.buttons.back}
                  onPress={() => setIsCreatingProfile(false)}
                />
                <Text style={[localStyles.sectionTitle, { color: theme.logo, marginBottom: 0 }]}>Novo Perfil</Text>
              </View>
              <TextInput
                ref={userInputRef}
                style={[localStyles.input, { backgroundColor: theme.inputBg, borderColor: theme.inputBorder, color: theme.text }]}
                placeholder="Nome do Perfil"
                value={username}
                placeholderTextColor={isDark ? '#888' : '#999'}
                onChangeText={setUsername}
                autoFocus // useProfileManager controla o estado
              />{/* Corrigido: Adicionado backgroundColor do tema */}
              <IconButton
                icon="person-add"
                variant="filled"
                size="lg"
                accessibilityLabel={APP_STRINGS.buttons.createProfile}
                onPress={handleCreateProfile}
                style={{ alignSelf: 'flex-end' }}
              />
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <Text style={[localStyles.sectionTitle, { color: theme.logo }]}>Escolha seu Perfil</Text>
              <FlatList
                data={profiles.filter(p => p.toLowerCase() !== 'admin')}
                renderItem={({ item }) => (
                  <ProfileItemRow 
                    item={item} theme={theme} 
                    onSelect={handleSelectProfile} onDelete={handleDeleteProfile} 
                  />
                )}
                keyExtractor={item => item}
                style={{ marginBottom: 15 }}
              />
            <TouchableOpacity 
                onPress={() => setIsCreatingProfile(true)}
                style={localStyles.addProfileBtn}
            >
                <MaterialIcons name="add-circle-outline" size={20} color={theme.accent} />{/* Corrigido: Cor do ícone */}
                <Text style={[localStyles.addProfileText, { color: theme.accent }]}>Novo Perfil</Text>{/* Corrigido: Cor do texto */}
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}