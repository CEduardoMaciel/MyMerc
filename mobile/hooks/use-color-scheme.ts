import { useColorScheme as useRNColorScheme } from 'react-native';

/**
 * Retorna sempre 'light' ou 'dark'. O React Native pode devolver 'unspecified'
 * ou null quando o sistema não informa o tema; nesses casos usamos 'light'.
 */
export function useColorScheme(): 'light' | 'dark' {
  return useRNColorScheme() === 'dark' ? 'dark' : 'light';
}
