import { describe, test, expect } from 'bun:test';
import { parseCSV, mapHeaders, leadsFromLinkedInCSV, leadKeys } from '../lib/linkedin-csv';

const EN = '\ufeffLead ID,First Name,Last Name,Email Address,Phone Number,Company Name,Job Title,Quantos funcionários a sua empresa tem?,Campaign Name,Ad Name,Form Name,Date (UTC)\n' +
  'urn:li:lead:1,Ana,Souza,Ana@Empresa.com.br,+55 61 99999-0000,"Empresa X, Ltda",Diretora,20 a 50,C2 . DECISORES,2A . CAUSA,NR-1 · Diagnóstico · v1,2026-12-29\n' +
  'urn:li:lead:2,Bruno,Lima,bruno@y.com,,Empresa Y,CEO,51 a 100,C2,2B,NR-1,2026-12-29\n';
const PT = 'Nome;Sobrenome;Endereço de e-mail;Número de telefone;Nome da empresa;Cargo;Quantos funcionários a sua empresa tem?;Nome da campanha\r\n' +
  'Carla;Dias;carla@z.com;61 98888-7777;Empresa "Z";Sócia proprietária;Até 19;C2\r\n';

describe('parseCSV', () => {
  test('aspas, vírgula dentro de aspas, BOM e aspas escapadas', () => {
    const r = parseCSV('\ufeffa,b\n"x, y","diz ""oi"""\n');
    expect(r).toEqual([['a', 'b'], ['x, y', 'diz "oi"']]);
  });
  test('detecta ponto e vírgula e CRLF', () => {
    expect(parseCSV('a;b\r\n1;2\r\n')).toEqual([['a', 'b'], ['1', '2']]);
  });
});

describe('mapHeaders', () => {
  test('"Nome" não confunde com "Nome da empresa"', () => {
    expect(mapHeaders(['Nome da empresa', 'Nome', 'Nome da campanha'])).toEqual(['company', 'firstName', 'campaign']);
  });
});

describe('leadsFromLinkedInCSV', () => {
  test('planilha em inglês: lead válido e lead sem telefone recusado', () => {
    const rows = leadsFromLinkedInCSV(EN);
    expect(rows.length).toBe(2);
    expect(rows[0].ok).toBe(true);
    expect(rows[0].lead).toMatchObject({ nome: 'Ana Souza', email: 'ana@empresa.com.br', empresa: 'Empresa X, Ltda', trilha: 'NR1' });
    expect(rows[0].lead.custom_fields).toMatchObject({ funcionarios: '20 a 50', origem_canal: 'linkedin', origem_campanha: 'C2 . DECISORES', origem_anuncio: '2A . CAUSA', linkedin_lead_id: 'urn:li:lead:1', origem_envio: 'linkedin-planilha' });
    expect(rows[1].ok).toBe(false);
    expect(rows[1].line).toBe(3);
  });
  test('planilha em português com ponto e vírgula', () => {
    const [r] = leadsFromLinkedInCSV(PT);
    expect(r.ok).toBe(true);
    expect(r.lead).toMatchObject({ nome: 'Carla Dias', empresa: 'Empresa "Z"', cargo: 'Sócia proprietária' });
    expect(r.lead.custom_fields.funcionarios).toBe('Até 19');
  });
});

describe('leadKeys', () => {
  test('repete por e-mail+empresa mesmo sem id', () => {
    const a = leadKeys({ email: 'A@x.com', empresa: 'X', custom_fields: { linkedin_lead_id: 'u1' } });
    const b = leadKeys({ email: 'a@x.com ', empresa: 'x', custom_fields: {} });
    expect(a.some((k) => b.includes(k))).toBe(true);
  });
});
