import { describe, it, expect } from '@jest/globals';
import { greetingFor } from '../greeting';

describe('greetingFor', () => {
  it('muda com a hora do dia', () => {
    expect(greetingFor(5)).toBe('Bom dia ☀️');
    expect(greetingFor(11)).toBe('Bom dia ☀️');
    expect(greetingFor(12)).toBe('Boa tarde 🌤️');
    expect(greetingFor(18)).toBe('Boa noite 🌙');
    expect(greetingFor(2)).toBe('Boa noite 🌙');
  });
});
