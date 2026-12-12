import { describe, expect, test } from '@jest/globals';
import { parseItemInput } from '../parseItemInput';

describe('parseItemInput — tabela do RF01', () => {
  test.each([
    ['pão', 'Pão', 1, 'un'],
    ['2 leite', 'Leite', 2, 'un'],
    ['leite 2', 'Leite', 2, 'un'],
    ['2x leite', 'Leite', 2, 'un'],
    ['1,5 kg carne moída', 'Carne moída', 1.5, 'kg'],
    ['500g queijo', 'Queijo', 500, 'g'],
    ['3 pct biscoito', 'Biscoito', 3, 'pct'],
    ['arroz 5kg', 'Arroz 5kg', 1, 'un'],
    ['2 arroz 5kg', 'Arroz 5kg', 2, 'un'],
    ['coca 2l', 'Coca 2L', 1, 'un'],
    ['1 dz ovos', 'Ovos', 1, 'dz'],
  ])('"%s" → %s, %d %s', (input, name, quantidade, unidade) => {
    expect(parseItemInput(input)).toEqual({ name, quantidade, unidade });
  });
});

describe('parseItemInput — regras do RF01', () => {
  test('regra 1: aceita vírgula ou ponto como decimal', () => {
    expect(parseItemInput('1,5 carne')).toEqual({ name: 'Carne', quantidade: 1.5, unidade: 'un' });
    expect(parseItemInput('1.5 carne')).toEqual({ name: 'Carne', quantidade: 1.5, unidade: 'un' });
  });

  test('regra 2: número colado na unidade no início', () => {
    expect(parseItemInput('1,5kg carne')).toEqual({ name: 'Carne', quantidade: 1.5, unidade: 'kg' });
  });

  test('regra 4: notação com x no fim', () => {
    expect(parseItemInput('leite x2')).toEqual({ name: 'Leite', quantidade: 2, unidade: 'un' });
    expect(parseItemInput('leite 2x')).toEqual({ name: 'Leite', quantidade: 2, unidade: 'un' });
  });

  test('regra 4: "x" no início de uma palavra não é quantidade', () => {
    expect(parseItemInput('2 xampu')).toEqual({ name: 'Xampu', quantidade: 2, unidade: 'un' });
  });

  test('regra 7: todas as grafias de unidade', () => {
    const casos: [string, string][] = [
      ['un', 'un'], ['und', 'un'], ['unid', 'un'],
      ['kg', 'kg'], ['g', 'g'],
      ['l', 'l'], ['lt', 'l'], ['ml', 'ml'],
      ['pct', 'pct'], ['pacote', 'pct'],
      ['cx', 'cx'], ['caixa', 'cx'],
      ['dz', 'dz'], ['dúzia', 'dz'],
      ['bdj', 'bdj'], ['bandeja', 'bdj'],
    ];
    for (const [grafia, unidade] of casos) {
      expect(parseItemInput(`2 ${grafia} teste`)).toEqual({ name: 'Teste', quantidade: 2, unidade });
    }
  });

  test('regra 7: aceita plural e maiúsculas', () => {
    expect(parseItemInput('2 pacotes biscoito')).toEqual({ name: 'Biscoito', quantidade: 2, unidade: 'pct' });
    expect(parseItemInput('2 KG carne')).toEqual({ name: 'Carne', quantidade: 2, unidade: 'kg' });
    expect(parseItemInput('2 Dúzias ovos')).toEqual({ name: 'Ovos', quantidade: 2, unidade: 'dz' });
  });

  test('regra 8: remove espaços extras e limita o nome a 60 caracteres', () => {
    expect(parseItemInput('   2    leite   integral  ')).toEqual({ name: 'Leite integral', quantidade: 2, unidade: 'un' });
    const longo = parseItemInput('a'.repeat(80));
    expect(longo?.name).toHaveLength(60);
  });

  test('regra 9: quantidade zero ou negativa vira 1', () => {
    expect(parseItemInput('0 leite')).toEqual({ name: 'Leite', quantidade: 1, unidade: 'un' });
    expect(parseItemInput('-3 leite')).toEqual({ name: 'Leite', quantidade: 1, unidade: 'un' });
  });

  test('regra 10: campo vazio ou só com número não gera item', () => {
    expect(parseItemInput('')).toBeNull();
    expect(parseItemInput('   ')).toBeNull();
    expect(parseItemInput('2')).toBeNull();
    expect(parseItemInput('1,5')).toBeNull();
    expect(parseItemInput('2x')).toBeNull();
    expect(parseItemInput('2 kg')).toBeNull();
  });
});
