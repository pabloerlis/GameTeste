import { test, expect } from '@playwright/test';

test('reload traverses boot and lab, refetches owned assets and restores input', async ({ page }, info) => {
  let catalogs = 0, atlases = 0;
  await page.route('**/assets/_lab/manifest.json', route => { catalogs++; return route.continue(); });
  await page.route('**/assets/_lab/atlas.png', route => { atlases++; return route.continue(); });
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  const body = page.locator('body'), status = page.locator('#status');
  const reload = page.getByRole('button', { name: 'Recarregar laboratório' });
  const x = async () => Number((await status.innerText()).split(': ')[1]);
  await expect(body).toHaveAttribute('data-ready', 'true');
  for (let i = 0; i < 2; i++) {
    await page.keyboard.down('ArrowRight');
    await expect.poll(x).toBeGreaterThan(340);
    await page.keyboard.up('ArrowRight');
    await reload.click();
    await expect.poll(() => catalogs).toBe(i + 2);
    await expect.poll(() => atlases).toBe(i + 2);
    await expect(body).toHaveAttribute('data-scene', 'lab');
    await expect(body).toHaveAttribute('data-ready', 'true');
    await expect(status).toHaveText('X: 320');
    await expect(body).toHaveAttribute('data-frame', '0');
  }
  await page.keyboard.down('ArrowLeft');
  await expect.poll(x).toBeLessThan(300);
  await page.keyboard.up('ArrowLeft');
  await expect(body).toHaveAttribute('data-animation', 'idle');
  expect(errors).toEqual([]);
  await page.screenshot({ path: info.outputPath('reloaded-lab.png') });
});

test('invalid boot catalog disables gameplay and allows retry', async ({ page }, info) => {
  const pattern = '**/assets/_lab/manifest.json';
  await page.route(pattern, route => route.fulfill({ json: { schemaVersion: 999 } }));
  await page.goto('/');
  const body = page.locator('body');
  const reload = page.getByRole('button', { name: 'Recarregar laboratório' });
  await expect(body).toHaveAttribute('data-phase', 'error');
  await expect(body).toHaveAttribute('data-scene', 'boot');
  await expect(page.getByRole('button', { name: 'Direita' })).toBeDisabled();
  await expect(reload).toBeEnabled();
  await expect(reload).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#scene-status')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#status')).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: info.outputPath('boot-retry.png') });
  await page.unroute(pattern);
  await reload.click();
  await expect(body).toHaveAttribute('data-scene', 'lab');
  await expect(body).toHaveAttribute('data-ready', 'true');
  await expect(page.getByRole('button', { name: 'Direita' })).toBeEnabled();
});

test('failed sprite loading is recoverable by reloading', async ({ page }) => {
  const pattern = '**/assets/_lab/atlas.png';
  await page.route(pattern, route => route.abort());
  await page.goto('/');
  const body = page.locator('body');
  await expect(body).toHaveAttribute('data-scene', 'lab');
  await expect(body).toHaveAttribute('data-ready', 'error');
  await expect(page.locator('#status')).toContainText('Falha ao carregar sprite de teste');
  await page.unroute(pattern);
  await page.getByRole('button', { name: 'Recarregar laboratório' }).click();
  await expect(body).toHaveAttribute('data-ready', 'true');
  await expect(body).toHaveAttribute('data-fixture', 'loaded');
});
