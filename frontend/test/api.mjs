import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import { test } from 'node:test';

const base = process.env.FOLHA_URL || 'http://localhost:8080';
const usuario = process.env.ADMIN_USER || 'admin';
const senha = process.env.ADMIN_PASSWORD;

test('CT001–CT018, CT020–CT021, CT026–CT028, CT030, CT033 e CT034 via API com MySQL', async () => {
  assert.ok(senha, 'Configure ADMIN_PASSWORD para testar uma instância com banco exclusivo.');
  const prefixo = String(randomInt(1000, 10000));
  const criados = new Set();
  let cookie = '';

  async function requisitar(path, status, options = {}) {
    const method = options.method || 'GET';
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    if (options.csrf) {
      const csrf = await requisitar('/csrf', 200);
      headers.Cookie = cookie;
      headers[csrf.headerName] = csrf.token;
    }

    const { data } = options;
    let body = data;
    if (data && !(data instanceof URLSearchParams)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(data);
    }
    const resposta = await fetch(base + '/api' + path, { method, headers, body });
    for (const valor of resposta.headers.getSetCookie()) {
      if (/^(JSESSIONID|FOLHA_MODERNA_SESSION)=/.test(valor)) cookie = valor.split(';')[0];
    }
    assert.equal(resposta.status, status, method + ' ' + path);
    if (status === 200 || status === 201) return resposta.json();
  }

  async function cadastrar(dados, status = 201) {
    const registro = await requisitar('/colaboradores', status, { method: 'POST', data: dados, csrf: true });
    if (registro) criados.add(registro.id);
    return registro;
  }

  const padrao = { matricula: prefixo + '01', nome: 'Ana', salarioBase: 2000, tipo: 'PADRAO' };
  const comissao = { matricula: prefixo + '02', nome: 'Bruno', salarioBase: 2000, tipo: 'COMISSIONADO', vendas: 10000, comissao: 10 };
  const producao = { matricula: prefixo + '03', nome: 'Carla', salarioBase: 1500, tipo: 'PRODUCAO', quantidade: 100, valorUnidade: 5 };

  await requisitar('/colaboradores', 401);
  await requisitar('/colaboradores', 403, { method: 'POST', data: padrao });
  await requisitar('/login', 401, { method: 'POST', csrf: true, data: new URLSearchParams({ username: usuario, password: senha + '!' }) });
  await requisitar('/login', 204, { method: 'POST', csrf: true, data: new URLSearchParams({ username: usuario, password: senha }) });

  try {
    const saldoInicial = (await requisitar('/folha', 200)).total;
    const ana = await cadastrar(padrao);
    const bruno = await cadastrar(comissao);
    const carla = await cadastrar(producao);
    assert.deepEqual([ana.salarioFinal, bruno.salarioFinal, carla.salarioFinal], ['2000.00', '3000.00', '2000.00']);
    assert.equal(bruno.adicional, '1000.00');
    assert.equal(carla.adicional, '500.00');

    const folhaIndividual = await requisitar('/folha?id=' + bruno.id, 200);
    assert.deepEqual(folhaIndividual.colaboradores.map(c => c.id), [bruno.id]);
    assert.equal(folhaIndividual.total, '3000.00');
    const folha = await requisitar('/folha', 200);
    assert.equal(BigInt(folha.total.replace('.', '')) - BigInt(saldoInicial.replace('.', '')), 700000n);
    assert.equal(folha.colaboradores.filter(c => criados.has(c.id)).length, 3);

    await cadastrar(padrao, 409);
    await cadastrar({ ...padrao, nome: '' }, 400);
    await cadastrar({ ...padrao, salarioBase: -1 }, 400);
    await cadastrar({ ...comissao, vendas: -1 }, 400);
    await cadastrar({ ...comissao, comissao: -0.01 }, 400);
    await cadastrar({ ...comissao, comissao: 100.01 }, 400);
    await cadastrar({ ...producao, quantidade: -1 }, 400);
    await cadastrar({ ...producao, valorUnidade: -1 }, 400);

    const rotaAna = '/colaboradores/' + ana.id;
    for (const matricula of ['A12345', '1234', '1234567']) {
      await cadastrar({ ...padrao, matricula }, 400);
      await requisitar(rotaAna, 400, { method: 'PUT', csrf: true, data: { ...padrao, matricula } });
    }
    await cadastrar({ ...padrao, matricula: prefixo + '40', nome: 'Ana 2' }, 400);
    await requisitar(rotaAna, 400, { method: 'PUT', csrf: true, data: { ...padrao, matricula: '12-345' } });
    await requisitar(rotaAna, 400, { method: 'PUT', csrf: true, data: { ...padrao, nome: 'Ana 2' } });
    const preservada = (await requisitar('/colaboradores', 200)).find(c => c.id === ana.id);
    assert.equal(preservada.matricula, padrao.matricula);
    assert.equal(preservada.nome, padrao.nome);
    const seisDigitos = await cadastrar({ ...padrao, matricula: '123456' });
    assert.equal(seisDigitos.matricula, '123456');
    const matriculaComZero = '0' + prefixo + '4';
    const comAcento = await cadastrar({ ...padrao, matricula: matriculaComZero, nome: 'João da Silva' });
    assert.equal(comAcento.matricula, matriculaComZero);
    assert.equal(comAcento.nome, 'João da Silva');
    console.log('CT033 e CT034: criação e alteração inválidas rejeitadas; zeros iniciais e acentos preservados.');

    const valoresValidos = [
      [{ ...padrao, salarioBase: 0 }, '0.00'],
      [{ ...comissao, comissao: 0 }, '2000.00'],
      [{ ...comissao, comissao: 100 }, '12000.00'],
      [{ ...comissao, comissao: null }, '2500.00'],
      [{ ...producao, quantidade: 0 }, '1500.00'],
      [{ ...producao, valorUnidade: 0 }, '1500.00'],
    ];
    for (const [indice, [dados, esperado]] of valoresValidos.entries()) {
      const registro = await cadastrar({ ...dados, matricula: prefixo + '1' + indice });
      assert.equal(registro.salarioFinal, esperado);
    }

    const rotaBruno = '/colaboradores/' + bruno.id;
    await requisitar(rotaBruno, 200, { method: 'PUT', csrf: true, data: { ...comissao, vendas: 20000 } });
    assert.equal((await requisitar('/folha?id=' + bruno.id, 200)).total, '4000.00');
    await requisitar('/colaboradores/' + ana.id, 400, { method: 'PUT', csrf: true, data: { ...padrao, salarioBase: -1 } });
    const anaPreservada = (await requisitar('/colaboradores', 200)).find(c => c.id === ana.id);
    assert.equal(anaPreservada.salarioBase, '2000.00');
    assert.equal(anaPreservada.salarioFinal, '2000.00');
    await requisitar('/colaboradores/' + ana.id, 204, { method: 'DELETE', csrf: true });
    criados.delete(ana.id);
    assert.ok(!(await requisitar('/colaboradores', 200)).some(c => c.id === ana.id));
  } finally {
    for (const id of criados) await requisitar('/colaboradores/' + id, 204, { method: 'DELETE', csrf: true });
    await requisitar('/logout', 204, { method: 'POST', csrf: true });
  }
  await requisitar('/colaboradores', 401);
});
