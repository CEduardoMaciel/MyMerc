/** Saudação do topo da lista, conforme a hora do dia. O nome do perfil "Admin" (perfil técnico) não aparece. */
export const greetingFor = (hour: number, name: string): string => {
  const who = name && name.toLowerCase() !== 'admin' ? `, ${name}` : '';
  if (hour >= 5 && hour < 12) return `Bom dia${who} ☀️`;
  if (hour >= 12 && hour < 18) return `Boa tarde${who} 🌤️`;
  return `Boa noite${who} 🌙`;
};
