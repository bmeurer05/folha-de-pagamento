import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const { FOLHA_URL, ADMIN_USER = 'admin', ADMIN_PASSWORD, PLAYWRIGHT_MODULE } = process.env;
assert.ok(FOLHA_URL && ADMIN_PASSWORD && PLAYWRIGHT_MODULE, 'Configure uma instância isolada e o caminho do Playwright.');
const { chromium, firefox } = await import(pathToFileURL(PLAYWRIGHT_MODULE));
for (const [nome, iniciar] of [
  ['Chrome', () => chromium.launch({ channel: 'chrome' })],
  ['Firefox', () => firefox.launch()],
]) {
  const browser = await iniciar();
  try {
    const page = await browser.newPage();
    await page.goto(FOLHA_URL);
    await page.getByLabel('Usuário').fill(ADMIN_USER);
    await page.getByLabel('Senha').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await page.locator('.datagrid').waitFor();
    assert.match(await page.locator('body').evaluate(body => getComputedStyle(body).fontFamily), /Segoe UI/);
    assert.equal(await page.locator('.statusbar').getByText('Usuário: ' + ADMIN_USER, { exact: true }).count(), 1);
    await page.getByRole('button', { name: 'Novo colaborador', exact: true }).click();

    const matricula = 'COMP-' + randomUUID().slice(0, 8);
    await page.getByLabel('Matrícula', { exact: true }).fill(matricula);
    await page.getByLabel('Nome completo').fill('Colaborador de compatibilidade');
    await page.getByLabel('Salário base (R$)').fill('2000');
    await page.getByRole('button', { name: 'Salvar colaborador' }).click();
    await page.getByRole('searchbox', { name: 'Pesquisar' }).fill(matricula);
    const row = page.locator('.datagrid tbody tr').filter({ hasText: matricula });
    await row.waitFor();
    assert.equal(await page.locator('.datagrid tbody tr').count(), 1);
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.ok(await page.locator('.table-wrap').evaluate(table => table.scrollWidth > table.clientWidth));
    await page.setViewportSize({ width: 1280, height: 800 });
    await row.getByRole('radio').check();
    await page.getByRole('button', { name: 'Folha individual', exact: true }).click();
    const report = page.locator('.report');
    await report.getByRole('heading', { name: 'Folha individual' }).waitFor();
    assert.match(await report.locator('tbody').innerText(), new RegExp(matricula));
    assert.match(await report.locator('.total').innerText(), /2\.000,00/);
    console.log(JSON.stringify({ case: 'CT031', os: process.platform, browser: nome, version: browser.version(), result: 'aprovado' }));
  } finally {
    await browser.close();
  }
}
