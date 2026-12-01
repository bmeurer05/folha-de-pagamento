import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

const base = process.env.FOLHA_URL;
const password = process.env.ADMIN_PASSWORD;
assert.ok(base && password && process.env.CHROME_BIN, 'Configure FOLHA_URL, ADMIN_PASSWORD e CHROME_BIN para uma instância de teste vazia.');

const profile = await mkdtemp(join(tmpdir(), 'folha-interface-'));
const chrome = spawn(process.env.CHROME_BIN, [
  '--headless', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
const closed = new Promise(resolve => chrome.once('close', resolve));
chrome.on('error', () => {});
let socket;

async function waitFor(check, label) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const value = await check();
    if (value) return value;
    await pause(100);
  }
  throw new Error(label);
}

try {
  const port = await waitFor(async () =>
    (await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split(/\r?\n/)[0], 'Chrome indisponível');
  const tab = await waitFor(async () => {
    const tabs = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    return tabs.find(item => item.type === 'page' && item.url === 'about:blank');
  }, 'Aba de teste indisponível');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  function send(method, params) {
    return new Promise((resolve, reject) => {
      const current = ++id;
      socket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.id === current) {
          if (message.error) reject(new Error(method));
          else resolve(message.result);
        }
      };
      socket.send(JSON.stringify({ id: current, method, params }));
    });
  }

  async function run(fn, ...args) {
    const result = await send('Runtime.evaluate', {
      expression: '(' + fn.toString() + ')(...' + JSON.stringify(args) + ')',
      returnByValue: true, awaitPromise: true,
    });
    if (result.exceptionDetails) throw new Error('Falha no navegador: ' + (result.exceptionDetails.exception?.description?.split('\n')[0] || 'ação indisponível'));
    return result.result.value;
  }

  const until = (fn, label, ...args) => waitFor(() => run(fn, ...args), label);
  const text = selector => run(s => document.querySelector(s)?.textContent || '', selector);
  const click = (caption, selector = 'button') => run((name, query) => {
    const item = [...document.querySelectorAll(query)].find(button => button.textContent.trim() === name && !button.disabled);
    if (!item) throw new Error('Botão indisponível: ' + name);
    item.click();
  }, caption, selector);
  const edit = (name, value) => run((field, content) => {
    const control = document.querySelector('.editor [name="' + field + '"]');
    const prototype = control.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, 'value').set.call(control, content);
    control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  }, name, value);
  const login = value => run((username, pass) => {
    const form = document.querySelector('.login-form');
    form.username.value = username;
    form.password.value = pass;
    form.requestSubmit();
  }, process.env.ADMIN_USER || 'admin', value);
  const api = (path, method = 'GET', data) => run(async (url, verb, body) => {
    const headers = {};
    if (verb !== 'GET') {
      const csrf = await (await fetch('/api/csrf')).json();
      headers[csrf.headerName] = csrf.token;
      headers['Content-Type'] = 'application/json';
    }
    const response = await fetch('/api' + url, {
      method: verb, headers, body: verb === 'GET' ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: await response.json().catch(() => null) };
  }, path, method, data ?? null);

  const ana = { matricula: '020001', nome: 'Ana', salarioBase: '2000', tipo: 'PADRAO' };
  const bruno = { matricula: '010001', nome: 'Bruno', salarioBase: '2000', tipo: 'COMISSIONADO', vendas: '10000', comissao: '10' };
  const carla = { matricula: '030001', nome: 'Carla', salarioBase: '1500', tipo: 'PRODUCAO', quantidade: 100, valorUnidade: '5' };

  await send('Page.navigate', { url: base });
  await until(() => !!document.querySelector('.login-form'), 'CT003: login obrigatório');
  await login(password + '!');
  await until(() => !!document.querySelector('.login-form [role=alert]'), 'CT002: mensagem de senha inválida');
  assert.match(await text('.login-form [role=alert]'), /inválidos/);
  assert.equal((await api('/colaboradores')).status, 401);
  assert.equal((await api('/colaboradores', 'POST', ana)).status, 401);
  await login(password);
  await until(() => !!document.querySelector('.datagrid') && !document.querySelector('.page-head button').disabled, 'Sessão autenticada');
  assert.deepEqual((await api('/colaboradores')).body, []);
  console.log('CT002 e CT003 aprovados');

  for (const colaborador of [ana, bruno, carla]) {
    assert.equal((await api('/colaboradores', 'POST', colaborador)).status, 201);
  }
  await send('Page.reload', {});
  await until(() => document.querySelectorAll('.datagrid tbody tr').length === 3, 'CT021: três colaboradores');
  const grid = await run(() => [...document.querySelectorAll('.datagrid tbody tr')].map(row =>
    [...row.cells].slice(1, 6).map(cell => cell.textContent.replace(/\s+/g, ' '))));
  assert.deepEqual(grid, [
    ['Ana', '020001', 'Padrão', 'R$ 2.000,00', 'R$ 2.000,00'],
    ['Bruno', '010001', 'Comissionado', 'R$ 2.000,00', 'R$ 3.000,00'],
    ['Carla', '030001', 'Por produção', 'R$ 1.500,00', 'R$ 2.000,00'],
  ]);
  console.log('CT021 aprovado');

  const matriculas = () => run(() =>
    [...document.querySelectorAll('.datagrid tbody tr')].map(row => row.cells[2].textContent));
  const filtro = (selector, value) => run((query, content) => {
    const control = document.querySelector(query);
    const prototype = control.matches('select') ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, 'value').set.call(control, content);
    control.dispatchEvent(new Event(control.matches('select') ? 'change' : 'input', { bubbles: true }));
  }, selector, value);

  for (const [busca, esperado] of [['Ana', '020001'], ['010001', '010001']]) {
    await filtro('.filters input', busca);
    assert.deepEqual(await matriculas(), [esperado], 'CT022');
  }
  await filtro('.filters input', '999999');
  assert.deepEqual(await matriculas(), [], 'CT023');
  assert.match(await text('.empty'), /Nenhum colaborador corresponde à busca/);
  await filtro('.filters input', '');
  for (const [categoria, esperado] of [['PADRAO', '020001'], ['COMISSIONADO', '010001'], ['PRODUCAO', '030001']]) {
    await filtro('.filters select:first-of-type', categoria);
    assert.deepEqual(await matriculas(), [esperado], 'CT024');
  }
  await filtro('.filters select:first-of-type', '');
  const ordenacao = '.filters label:last-child select';
  await filtro(ordenacao, 'nome');
  assert.deepEqual(await matriculas(), ['020001', '010001', '030001'], 'CT025');
  await filtro(ordenacao, 'matricula');
  assert.deepEqual(await matriculas(), ['010001', '020001', '030001'], 'CT025');
  await filtro(ordenacao, 'salarioFinal');
  const porSalario = await matriculas();
  assert.equal(porSalario[2], '010001', 'CT025');
  assert.deepEqual(porSalario.slice(0, 2).sort(), ['020001', '030001']);
  console.log('CT022, CT023, CT024 e CT025 aprovados');

  await click('Novo colaborador');
  for (const [field, value] of Object.entries({ ...ana, nome: 'Outro nome' })) await edit(field, value);
  await click('Salvar colaborador');
  await until(() => !!document.querySelector('.editor [role=alert]'), 'CT007: erro de duplicidade');
  assert.match(await text('.editor [role=alert]'), /matrícula/i);
  await click('Cancelar');
  assert.equal((await api('/colaboradores')).body.find(c => c.matricula === '020001').nome, 'Ana');
  console.log('CT007 aprovado');

  async function invalid(caseId, data, field, invalidity, message) {
    await click('Novo colaborador');
    for (const [key, value] of Object.entries(data)) await edit(key, String(value));
    await click('Salvar colaborador');
    assert.equal(await run((name, flag) => {
      const input = document.querySelector('.editor [name="' + name + '"]');
      return input === document.activeElement && input.validity[flag];
    }, field, invalidity), true, caseId + ': campo sinalizado');
    await click('Cancelar');
    const response = await api('/colaboradores', 'POST', data);
    assert.equal(response.status, 400, caseId);
    assert.match(response.body.mensagem, message, caseId);
    assert.equal((await api('/colaboradores')).body.length, 3, caseId + ': base preservada');
    console.log(caseId + ' aprovado');
  }
  await invalid('CT008', { ...ana, matricula: '040001', nome: '' }, 'nome', 'valueMissing', /nome/i);
  await invalid('CT009', { ...ana, matricula: '040001', salarioBase: '-0.01' }, 'salarioBase', 'rangeUnderflow', /salário base/i);
  await invalid('CT011', { ...bruno, matricula: '040001', vendas: '-0.01' }, 'vendas', 'rangeUnderflow', /vendas/i);
  await invalid('CT012 (abaixo)', { ...bruno, matricula: '040001', comissao: '-0.01' }, 'comissao', 'rangeUnderflow', /comissão/i);
  await invalid('CT012 (acima)', { ...bruno, matricula: '040001', comissao: '100.01' }, 'comissao', 'rangeOverflow', /comissão/i);
  await invalid('CT015', { ...carla, matricula: '040001', quantidade: -1 }, 'quantidade', 'rangeUnderflow', /quantidade/i);
  await invalid('CT016', { ...carla, matricula: '040001', valorUnidade: '-0.01' }, 'valorUnidade', 'rangeUnderflow', /valor unitário/i);
  for (const matricula of ['A12345', '1234', '1234567']) {
    await invalid('CT033', { ...ana, matricula }, 'matricula', 'patternMismatch', /exatamente seis dígitos/i);
  }
  await invalid('CT034', { ...ana, matricula: '040001', nome: 'Ana 2' }, 'nome', 'patternMismatch', /apenas letras/i);

  const select = name => run(value =>
    [...document.querySelectorAll('.datagrid input')].find(input => input.getAttribute('aria-label').startsWith('Selecionar ' + value + ',')).click(), name);
  await select('Bruno');
  await click('Detalhes', '.toolbar button');
  assert.match((await text('.details')).replace(/\s+/g, ' '), /Salário base.*2\.000,00.*Vendas.*10\.000,00.*Comissão.*10%.*Adicional.*1\.000,00.*Salário final.*3\.000,00/);
  await click('Folha individual');
  await until(() => !!document.querySelector('.report tbody tr'), 'CT027: folha individual');
  assert.equal(await run(() => document.querySelectorAll('.report tbody tr').length), 1);
  assert.match(await text('.report tbody'), /010001.*Bruno.*Comissionado.*3\.000,00/s);
  await click('Voltar');
  await select('Carla');
  await click('Detalhes', '.toolbar button');
  assert.match(await text('.details'), /Salário base.*1\.500,00.*Quantidade.*100.*Valor por unidade.*5,00.*Adicional.*500,00.*Salário final.*2\.000,00/s);
  console.log('CT026 e CT027 aprovados');

  await click('Emitir folha consolidada');
  await until(() => !!document.querySelector('.report .total'), 'CT028: folha consolidada');
  assert.deepEqual(await run(() => [...document.querySelectorAll('.report tbody tr td:first-child')].map(td => td.textContent).sort()), ['010001', '020001', '030001']);
  assert.match(await text('.report .total'), /7\.000,00/);
  await click('Voltar');
  await click('Ver resumo');
  await until(() => !!document.querySelector('.report .total'), 'CT028: resumo');
  assert.match(await text('.report .total'), /7\.000,00/);
  console.log('CT028 aprovado');

  await click('Voltar');
  await select('Ana');
  await click('Excluir', '.toolbar button');
  await until(() => !!document.querySelector('dialog[open]'), 'CT020: confirmação');
  await click('Cancelar', 'dialog button');
  assert.equal(await run(() => !!document.querySelector('dialog[open]')), false, 'CT019');
  assert.ok((await matriculas()).includes('020001'), 'CT019: cadastro permanece na grade');
  assert.ok((await api('/colaboradores')).body.some(c => c.matricula === '020001'), 'CT019: cadastro preservado');
  console.log('CT019 aprovado');
  await click('Excluir', '.toolbar button');
  await until(() => !!document.querySelector('dialog[open]'), 'CT020: confirmação após cancelamento');
  await click('Excluir', 'dialog button');
  await until(() => document.querySelectorAll('.datagrid tbody tr').length === 2, 'CT020: exclusão na grade');
  assert.doesNotMatch(await text('.datagrid tbody'), /020001/);
  await click('Emitir folha consolidada');
  await until(() => !!document.querySelector('.report tbody tr'), 'CT020: folha após exclusão');
  assert.doesNotMatch(await text('.report tbody'), /020001/);
  console.log('CT020 aprovado');
} finally {
  socket?.close();
  chrome.kill();
  await closed;
  await rm(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 });
}
