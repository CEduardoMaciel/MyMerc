import React from 'react';
import { ScrollView } from 'react-native';
import { APP_STRINGS } from '../../constants/strings';
import type { Suggestion } from '../../utils/itemHistory';
import { Chip } from '../common/Chip';

interface SuggestionChipsProps {
  suggestions: Suggestion[];
  onSelect: (suggestion: Suggestion) => void;
}

/**
 * Faixa de chips de sugestão que rola para o lado (RF02).
 * Tocar num chip não fecha o teclado (keyboardShouldPersistTaps).
 */
export const SuggestionChips: React.FC<SuggestionChipsProps> = ({ suggestions, onSelect }) => {
  if (suggestions.length === 0) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="always"
      accessibilityLabel={APP_STRINGS.home.suggestionsLabel}
      contentContainerStyle={{ gap: 8, paddingVertical: 6 }}
      style={{ flexGrow: 0 }}
    >
      {suggestions.map(s => (
        <Chip
          key={s.key}
          label={s.name}
          checked={s.inList}
          accessibilityLabel={s.inList ? APP_STRINGS.home.suggestionInList(s.name) : s.name}
          onPress={() => onSelect(s)}
        />
      ))}
    </ScrollView>
  );
};
