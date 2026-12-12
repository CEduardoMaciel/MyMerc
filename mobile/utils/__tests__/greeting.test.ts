import { describe, it, expect } from '@jest/globals';
import { greetingFor } from '../greeting';

describe('greetingFor', () => {
  it('muda com a hora do dia', () => {
    expect(greetingFor(5, 'Carlos')).toBe('Bom dia, Carlos ☀️');
    expect(greetingFor(11, 'Carlos')).toBe('Bom dia, Carlos ☀️');
    expect(greetingFor(12, 'Carlos')).toBe('Boa tarde, Carlos 🌤️');
    expect(greetingFor(18, 'Carlos')).toBe('Boa noite, Carlos 🌙');
    expect(greetingFor(2, 'Carlos')).toBe('Boa noite, Carlos 🌙');
  });

  it('não mostra o nome do perfil técnico Admin', () => {
    expect(greetingFor(9, 'Admin')).toBe('Bom dia ☀️');
    expect(greetingFor(9, '')).toBe('Bom dia ☀️');
  });
});
