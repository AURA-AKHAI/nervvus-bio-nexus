import { describe, test, expect } from 'bun:test';
import { referrerSite } from '../lib/attribution';
import { employeeOptions, nr1LeadSchema } from '../lib/nr1';

describe('origem do lead', () => {
  test('identifica as redes principais', () => {
    expect(referrerSite('https://www.linkedin.com/feed/', 'www.nervvus.com')).toBe('linkedin');
    expect(referrerSite('https://lnkd.in/abc', 'www.nervvus.com')).toBe('linkedin');
    expect(referrerSite('https://www.google.com.br/', 'nervvus.com')).toBe('google');
    expect(referrerSite('https://l.instagram.com/?u=x', 'nervvus.com')).toBe('instagram/facebook');
  });
  test('ignora o próprio site e referências vazias ou inválidas', () => {
    expect(referrerSite('https://nervvus.com/nr-1', 'www.nervvus.com')).toBe('');
    expect(referrerSite('', 'nervvus.com')).toBe('');
    expect(referrerSite('lixo', 'nervvus.com')).toBe('');
  });
  test('outros sites aparecem pelo domínio', () => {
    expect(referrerSite('https://blog.exemplo.com.br/post', 'nervvus.com')).toBe('blog.exemplo.com.br');
  });
});

describe('filtro de porte NR-1', () => {
  const base = { nome: 'Pessoa Teste', cargo: 'RH', empresa: 'Empresa', email: 'a@b.com', telefone: '(61) 99999-9999', faturamento: '', trilha: 'NR1', custom_fields: { estagio: 'Ainda não começamos', checkup: '' } };
  test('separa micro (até 19) de pequena (20 a 50)', () => {
    expect(employeeOptions.slice(0, 2)).toEqual(['Até 19', '20 a 50']);
  });
  test('faixa antiga "Até 50" deixa de ser aceita', () => {
    expect(nr1LeadSchema.safeParse({ ...base, custom_fields: { ...base.custom_fields, funcionarios: 'Até 50' } }).success).toBe(false);
    expect(nr1LeadSchema.safeParse({ ...base, custom_fields: { ...base.custom_fields, funcionarios: 'Até 19' } }).success).toBe(true);
  });
  test('campos de origem passam pela validação do lead', () => {
    const withOrigin = { ...base, custom_fields: { ...base.custom_fields, funcionarios: '20 a 50', origem_canal: 'linkedin', origem_botao: 'Pedir o diagnóstico NR-1 →' } };
    expect(nr1LeadSchema.safeParse(withOrigin).success).toBe(true);
  });
});
