import { describe, test, expect } from 'bun:test';
import { mapLinkedInLead, handleLinkedInLead, safeEqual, cleanPhone, SECRET_HEADER } from '../lib/linkedin-leads';

const SECRET = 'segredo-de-teste-com-mais-de-24-caracteres';
const payload = { firstName: 'Ana', lastName: 'Souza', email: 'Ana@Empresa.com.br', phone: '+55 (61) 99999-0000', company: 'Empresa X', jobTitle: 'Diretora de RH', employees: '20 a 50', campaign: 'nr1-decisores', ad: '2B', form: 'Diagnóstico NR-1', leadId: 'urn:li:lead:123' };
const req = (body, secret = SECRET) => new Request('https://x/api/leads/linkedin', { method: 'POST', headers: { [SECRET_HEADER]: secret, 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const deps = (over = {}) => { const calls = { saved: [], alerted: [] }; return { calls, d: { secret: SECRET, save: async (l) => { calls.saved.push(l); return true; }, alert: async (l) => { calls.alerted.push(l); }, ...over } }; };

describe('mapLinkedInLead', () => {
  test('converte o lead do LinkedIn no formato do painel', () => {
    const r = mapLinkedInLead(payload);
    expect(r.ok).toBe(true);
    expect(r.lead.nome).toBe('Ana Souza');
    expect(r.lead.email).toBe('ana@empresa.com.br');
    expect(r.lead.trilha).toBe('NR1');
    expect(r.lead.custom_fields).toMatchObject({ funcionarios: '20 a 50', origem_canal: 'linkedin', origem_midia: 'lead-gen-form', origem_campanha: 'nr1-decisores', origem_anuncio: '2B', linkedin_lead_id: 'urn:li:lead:123' });
  });
  test('aceita nomes de campo em português', () => {
    const r = mapLinkedInLead({ nome_completo: 'Bruno Lima', email: 'b@x.com', telefone: '61 98888-7777', empresa: 'Empresa Y', cargo: 'Sócio' });
    expect(r.ok).toBe(true);
    expect(r.lead.nome).toBe('Bruno Lima');
  });
  test('recusa lead sem telefone ou e-mail válido', () => {
    expect(mapLinkedInLead({ ...payload, phone: '' }).ok).toBe(false);
    expect(mapLinkedInLead({ ...payload, email: 'sem-arroba' }).ok).toBe(false);
  });
  test('ignora trilha desconhecida e limpa telefone', () => {
    expect(mapLinkedInLead({ ...payload, trilha: 'XYZ' }).lead.trilha).toBe('NR1');
    expect(cleanPhone('+55 (61) 9.9999-0000 ext')).toBe('+55 (61) 99999-0000');
  });
});

describe('handleLinkedInLead', () => {
  test('grava e avisa com o segredo certo', async () => {
    const { calls, d } = deps();
    const res = await handleLinkedInLead(req(payload), d);
    expect(res.status).toBe(201);
    expect(calls.saved.length).toBe(1);
    expect(calls.alerted.length).toBe(1);
  });
  test('recusa segredo errado ou ausente sem gravar', async () => {
    const { calls, d } = deps();
    expect((await handleLinkedInLead(req(payload, 'errado'), d)).status).toBe(401);
    expect((await handleLinkedInLead(req(payload, ''), d)).status).toBe(401);
    expect(calls.saved.length).toBe(0);
  });
  test('fica desligado (503) sem segredo configurado no servidor', async () => {
    const { d } = deps({ secret: undefined });
    expect((await handleLinkedInLead(req(payload), d)).status).toBe(503);
    const { d: d2 } = deps({ secret: 'curto' });
    expect((await handleLinkedInLead(req(payload), d2)).status).toBe(503);
  });
  test('JSON inválido e lead incompleto não são gravados', async () => {
    const { calls, d } = deps();
    expect((await handleLinkedInLead(req('{quebrado'), d)).status).toBe(400);
    expect((await handleLinkedInLead(req([1, 2]), d)).status).toBe(400);
    expect((await handleLinkedInLead(req({ ...payload, phone: '' }), d)).status).toBe(422);
    expect(calls.saved.length).toBe(0);
  });
  test('falha no banco devolve 502 e não envia alerta', async () => {
    const { calls, d } = deps({ save: async () => false });
    expect((await handleLinkedInLead(req(payload), d)).status).toBe(502);
    expect(calls.alerted.length).toBe(0);
  });
  test('falha no alerta não derruba o lead gravado', async () => {
    const { d } = deps({ alert: async () => { throw new Error('mail fora'); } });
    expect((await handleLinkedInLead(req(payload), d)).status).toBe(201);
  });
  test('safeEqual', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('', '')).toBe(false);
  });
});
