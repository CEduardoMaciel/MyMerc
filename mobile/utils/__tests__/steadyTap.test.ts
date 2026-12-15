import { describe, expect, test } from '@jest/globals';
import { isSteadyTap } from '../steadyTap';

describe('isSteadyTap', () => {
  test('toque normal, com o dedo quase parado, vale', () => {
    expect(isSteadyTap({ x: 100, y: 200 }, { x: 104, y: 205 })).toBe(true);
  });
  test('arrasto curto em qualquer direção não vale', () => {
    expect(isSteadyTap({ x: 100, y: 200 }, { x: 100, y: 215 })).toBe(false);
    expect(isSteadyTap({ x: 100, y: 200 }, { x: 80, y: 200 })).toBe(false);
  });
  test('toque do leitor de tela, sem posição, vale', () => {
    expect(isSteadyTap(null, { x: undefined, y: undefined })).toBe(true);
  });
});
