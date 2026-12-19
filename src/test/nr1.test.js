import { describe, test, expect } from 'bun:test';
import { checkupResult, nr1LeadSchema, nr1WhatsAppUrl } from '../lib/nr1';
import { leadSchema } from '../lib/leads.schema';
import { buildLeadAlert } from '../lib/lead-alert.server';
const data = { nome: 'Pessoa Teste', cargo: 'Diretor', empresa: 'Empresa Teste', email: 'teste@example.com', telefone: '(61) 99999-9999', faturamento: '', trilha: 'NR1', custom_fields: { funcionarios: '20 a 50', estagio: 'Ainda não começamos', checkup: '' } };
describe('NR-1', () => {
  test('0 a 2: gestão ainda não comprovada', () => { for (const score of [0, 1, 2]) expect(checkupResult(score).title).toBe('Gestão ainda não comprovada'); });
  test('3 a 5: ciclo incompleto', () => { for (const score of [3, 4, 5]) expect(checkupResult(score).title).toBe('Ciclo incompleto'); });
  test('6: ciclo completo', () => expect(checkupResult(6).title).toBe('Ciclo completo'));
  test('aceita a trilha NR1 no fluxo compartilhado', () => expect(leadSchema.parse(data).trilha).toBe('NR1'));
  test('exige número de funcionários e estágio', () => {
    expect(nr1LeadSchema.safeParse(data).success).toBe(true);
    for (const key of ['funcionarios', 'estagio']) expect(nr1LeadSchema.safeParse({ ...data, custom_fields: { ...data.custom_fields, [key]: '' } }).success).toBe(false);
  });
  test('valida e-mail e WhatsApp antes do envio', () => {
    expect(nr1LeadSchema.safeParse({ ...data, email: 'invalido' }).success).toBe(false);
    expect(nr1LeadSchema.safeParse({ ...data, telefone: 'abc' }).success).toBe(false);
  });
  test('inclui total do check-up e contexto apenas quando existem', () => {
    const message = new URL(nr1WhatsAppUrl(data)).searchParams.get('text');
    expect(message).toContain('• Funcionários: 20 a 50');
    expect(message).not.toContain('• Check-up:');
    expect(message).not.toContain('• Contexto:');
    const complete = new URL(nr1WhatsAppUrl({ ...data, mensagem: 'Contexto real', custom_fields: { ...data.custom_fields, checkup: '4 de 6' } })).searchParams.get('text');
    expect(complete).toContain('• Check-up: 4 de 6');
    expect(complete).toContain('• Contexto: Contexto real');
  });
  test('alerta identifica Programa NR-1 e respostas adicionais', () => {
    const alert = buildLeadAlert(data);
    expect(alert.subject).toContain('Programa NR-1');
    expect(alert.text).toContain('funcionarios: 20 a 50');
  });
});
