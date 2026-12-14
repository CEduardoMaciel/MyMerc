/** Saudação do topo da lista, conforme a hora do dia. */
export const greetingFor = (hour: number): string => {
  if (hour >= 5 && hour < 12) return 'Bom dia ☀️';
  if (hour >= 12 && hour < 18) return 'Boa tarde 🌤️';
  return 'Boa noite 🌙';
};
