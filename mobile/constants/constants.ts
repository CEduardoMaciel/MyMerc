import type { NotBoughtReason } from '../utils/notBoughtReason';
import { MaterialIcons } from '@expo/vector-icons';

/** Unidades de medida aceitas em um item. `un` é o padrão. */
export const UNIDADES = ['un', 'kg', 'g', 'l', 'ml', 'pct', 'cx', 'dz', 'bdj'] as const;
export type Unidade = typeof UNIDADES[number];

/** Categorias do app, na ordem fixa em que aparecem na grade de escolha. */
export const GRUPOS = ['Alimentício', 'Bebidas', 'Escolar', 'Frios', 'Frutas', 'Higiene', 'Outros', 'Padaria', 'PetShop', 'Utilidades'] as const;
export type Grupo = typeof GRUPOS[number];

export interface Item {
  id: string;
  name: string;
  quantidade: number;
  unidade: Unidade;
  grupo: Grupo;
  isTemp?: boolean;
  status?: 'pending' | 'confirmed' | 'not_purchased';
  /** Por que não foi comprado (só durante a compra; opcional). */
  motivo?: NotBoughtReason;
  isConfirming?: boolean;
  isConfirmed?: boolean;
}

export interface SummaryData {
  totalItems: number;
  confirmedItems: number;
  notPurchasedItemsCount: number;
  remainingItems: number;
  notPurchasedItems: Item[];
  allItemsList: Item[];
  confirmedItemsList: Item[];
  remainingItemsList: Item[];
}

export interface QuickList {
  id: string;
  date: string;
  timestamp: number;
  items: Item[];
}

export interface AppTheme {
  background: string;
  title: string;
  text: string;
  subtitle: string;
  accent: string;
  logo: string;
  inputBg: string;
  inputBorder: string;
  card: string;
  cardBorder: string;
  headerBg: string;
  headerBorder: string;
  road: string;
  surface: string;
  cancelBtn: string;
  orange: string;
  buttonBlue: string;
  expiredBg: string;
  expiredText: string;
  notExpiredBg: string;
  notExpiredText: string;
  cardBg: string;
  border: string;
  secondaryText: string;
  addBtnText: string;
}

export const groupIcons: Record<Item['grupo'], keyof typeof MaterialIcons.glyphMap> = {
  Alimentício: 'restaurant',
  Higiene: 'wash',
  Frios: 'ac-unit',
  Frutas: 'eco',
  Padaria: 'bakery-dining',
  Bebidas: 'local-drink',
  PetShop: 'pets',
  Utilidades: 'home-repair-service',
  Escolar: 'school',
  Outros: 'category',
};
/** Cor de cada categoria: tons médios, legíveis no tema claro e no escuro. Usada no ícone e na faixa do grupo. */
export const groupColors: Record<Item['grupo'], string> = {
  Alimentício: '#E07A2E',
  Bebidas: '#2E8BD8',
  Escolar: '#8E5CD9',
  Frios: '#3BA7B5',
  Frutas: '#4CAF50',
  Higiene: '#D45C9E',
  Outros: '#8D8D8D',
  Padaria: '#C08A3E',
  PetShop: '#9C6B4E',
  Utilidades: '#5C7CBA',
};

/** Emoji de cada categoria, usado no texto da lista compartilhada (WhatsApp não mostra os ícones do app). */
export const groupEmojis: Record<Item['grupo'], string> = {
  Alimentício: '🍽️',
  Bebidas: '🥤',
  Escolar: '✏️',
  Frios: '🧀',
  Frutas: '🍎',
  Higiene: '🧴',
  Outros: '📦',
  Padaria: '🥖',
  PetShop: '🐾',
  Utilidades: '🧰',
};
