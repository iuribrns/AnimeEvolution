import { expect, test } from '@playwright/test';

test('o elenco e o campo podem ser escolhidos sem estourar o layout', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto('/?origem=teste#arena');
  await expect(page).toHaveURL(/\/jogo\/\?origem=teste#arena$/);
  await expect(page.getByRole('heading', { name: 'Arena de Evolução' })).toBeVisible();

  const headerFits = await page.evaluate(async () => {
    await document.fonts.ready;
    const elements = ['.brand', '.nav', '.header-actions'];
    const [brand, navigation, controls] = elements.map((selector) =>
      document.querySelector(selector).getBoundingClientRect());
    return document.documentElement.scrollWidth === window.innerWidth &&
      brand.right < navigation.left && navigation.right < controls.left;
  });
  expect(headerFits).toBe(true);

  const designTokens = await page.getByRole('heading', { level: 1 }).evaluate((heading) =>
    getComputedStyle(heading).getPropertyValue('--mint').trim());
  expect(designTokens).toBe('#66f5ba');

  await page.getByRole('link', { name: 'Elenco' }).click();
  await expect(page.locator('.catalog-card')).toHaveCount(6);
  const akari = page.locator('.catalog-card').filter({ has: page.getByRole('heading', { name: 'Akari' }) });
  await expect(akari).toContainText('Estrela de Cinzas');
  await akari.getByRole('button', { name: 'Usar como lutador 2' }).click();
  await expect(page.locator('#side-1 h2')).toHaveText('Akari');
  await expect(page.locator('#side-1 img')).toHaveJSProperty('complete', true);
  await expect(page.locator('#side-1 img')).not.toHaveJSProperty('naturalWidth', 0);
  await page.getByRole('combobox', { name: 'Campo de batalha' }).selectOption('ember');
  await expect(page.locator('#location-name')).toHaveText('Forja Solar');
  const arenaImage = await page.locator('.arena-art').evaluate((element) =>
    getComputedStyle(element).backgroundImage);
  expect(arenaImage).toContain('/assets/cenarios/forja-solar.webp');
  const asset = await page.request.get('/assets/cenarios/forja-solar.webp');
  expect(asset.ok()).toBe(true);
  expect((await asset.body()).length).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('o duelo pode ser pausado e termina com evolução e histórico persistente', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    let seed = 3;
    Math.random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Velocidade 3 vezes' }).click();
  await page.getByRole('button', { name: 'Iniciar batalha' }).click();
  await page.clock.runFor(1100);
  await page.getByRole('button', { name: 'Pausar' }).click();
  const pausedTime = await page.locator('#clock').textContent();
  await page.clock.runFor(1000);
  await expect(page.locator('#status')).toHaveText('PAUSADO');
  await expect(page.locator('#clock')).toHaveText(pausedTime);
  await page.getByRole('button', { name: 'Continuar' }).click();

  await page.clock.runFor(6000);
  await expect(page.locator('#side-0 .form-name')).toHaveText('Tempestade Astral');
  const evolved = page.locator('#token-0 img');
  await expect(evolved).toHaveAttribute('src', /\/assets\/personagens\/kaien\/desperta\.webp$/);
  await expect(evolved).not.toHaveJSProperty('naturalWidth', 0);

  await page.clock.runFor(24000);
  await expect(page.locator('#result h2')).toHaveText(/venceu|empate/i);
  await page.getByRole('link', { name: 'Histórico' }).click();
  await page.reload();
  await expect(page.locator('.history-row')).toHaveCount(1);
  await expect(page.locator('.history-row')).toContainText('Kaien vs. Reika');
});
