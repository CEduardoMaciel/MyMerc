import React from 'react';
import type { Grupo } from '../../constants/constants';
import { APP_STRINGS } from '../../constants/strings';
import { BottomSheet } from '../common/BottomSheet';
import { CategoryGrid } from './CategoryGrid';

interface CategoryPickerSheetProps {
  visible: boolean;
  selected?: Grupo;
  onSelect: (grupo: Grupo) => void;
  onClose: () => void;
}

/** Painel "Escolher categoria" (RF03): só abre quando a pessoa toca em Mudar. Um toque escolhe e fecha. */
export const CategoryPickerSheet: React.FC<CategoryPickerSheetProps> = ({ visible, selected, onSelect, onClose }) => (
  <BottomSheet visible={visible} onClose={onClose} title={APP_STRINGS.sheets.chooseCategory}>
    <CategoryGrid selected={selected} onSelect={onSelect} />
  </BottomSheet>
);
