import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const { FOLHA_URL, ADMIN_USER = 'admin', ADMIN_PASSWORD } = process.env;
assert.ok(FOLHA_URL && ADMIN_PASSWORD, 'Use uma instância de teste isolada e configure FOLHA_URL e ADMIN_PASSWORD.');

let cookie = '';
async function request(path, expected, method = 'GET', payload) {
  const headers = {};
  if (method !== 'GET') {
    const csrf = await request('/csrf', 200);
    headers[csrf.headerName] = csrf.token;
  }
  if (cookie) headers.Cookie = cookie;
  let body = payload;
  if (payload && !(payload instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(payload);
  }
  const response = await fetch(FOLHA_URL + '/api' + path, {
    method, headers, body, signal: AbortSignal.timeout(15000),
  });
  for (const raw of response.headers.getSetCookie()) {
    if (/^(JSESSIONID|FOLHA_MODERNA_SESSION)=/.test(raw)) cookie = raw.split(';')[0];
  }
  assert.equal(response.status, expected, method + ' ' + path);
  if (expected === 200 || expected === 201) return response.json();
}
await request('/login', 204, 'POST', new URLSearchParams({ username: ADMIN_USER, password: ADMIN_PASSWORD }));

const fixture = { matricula: '020001', nome: 'Ana', tipo: 'PADRAO', salarioBase: '2000.00' };
switch (process.argv[2]) {
  case 'preparar': {
    assert.deepEqual(await request('/colaboradores', 200), []);
    const record = await request('/colaboradores', 201, 'POST', fixture);
    await request('/colaboradores/' + record.id, 200, 'PUT', { ...fixture, salarioBase: '2500.00' });
    break;
  }
  case 'persistencia': {
    const rows = await request('/colaboradores', 200);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].matricula, '020001');
    assert.equal(rows[0].salarioBase, '2500.00');
    assert.equal(rows[0].salarioFinal, '2500.00');
    console.log('CT029 aprovado: 020001 permaneceu com salário base e final de R$ 2.500,00.');
    break;
  }
  case 'desempenho': {
    assert.equal((await request('/colaboradores', 200)).length, 1);
    const metrics = { cadastro: [], consulta: [], calculo: [] };
    async function timed(operation, task) {
      const start = performance.now();
      const result = await task();
      metrics[operation].push(performance.now() - start);
      return result;
    }
    for (let i = 0; i < 30; i++) {
      const matricula = String(800000 + i);
      const record = await timed('cadastro', () => request('/colaboradores', 201, 'POST', {
        matricula, nome: 'Comissionado de teste', tipo: 'COMISSIONADO',
        salarioBase: '2000.00', vendas: '10000.00', comissao: '10.00',
      }));
      assert.equal(record.matricula, matricula);
      assert.equal(record.salarioFinal, '3000.00');
      const rows = await timed('consulta', () => request('/colaboradores', 200));
      assert.ok(rows.some(row => row.id === record.id && row.matricula === matricula));
      const report = await timed('calculo', () => request('/folha?id=' + record.id, 200));
      assert.equal(report.total, '3000.00');
      assert.deepEqual(report.colaboradores.map(row => row.id), [record.id]);
    }
    for (const [operation, values] of Object.entries(metrics)) {
      const sorted = [...values].sort((a, b) => a - b);
      const within = values.filter(value => value <= 2000).length;
      console.log(JSON.stringify({ operation, within, medianMs: +((sorted[14] + sorted[15]) / 2).toFixed(1),
        p95Ms: +sorted[28].toFixed(1), maxMs: +sorted[29].toFixed(1), samplesMs: values.map(value => +value.toFixed(1)) }));
      assert.ok(within >= 29, operation + ': meta do CT032');
    }
    console.log('CT032 aprovado no cenário local.');
    break;
  }
  default:
    throw new Error('Informe preparar, persistencia ou desempenho.');
}
