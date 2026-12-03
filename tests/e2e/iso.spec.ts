import { test, expect } from '@playwright/test';

test('isometric study renders the sprite and compares contrast and foot anchor', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  const png = page.waitForResponse(r => r.url().endsWith('/experiments/iso/vigia.png'));
  await page.goto('/iso.html');
  expect((await png).ok()).toBeTruthy();
  await expect(page.getByRole('status')).toHaveText('Sprite carregado · piso de ardósia');
  const canvas = page.locator('#iso-world canvas');
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('width', '384');
  await expect(canvas).toHaveAttribute('height', '240');
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => {
    const rgba = el.getContext('2d')!.getImageData(155, 49, 74, 86).data;
    let amber = 0;
    for (let i = 0; i < rgba.length; i += 4)
      if (rgba[i] > 150 && rgba[i + 1] > 65 && rgba[i] > rgba[i + 1] * 1.14 && rgba[i + 1] > rgba[i + 2] * 1.2) amber++;
    return amber;
  })).toBeGreaterThan(4);
  await page.screenshot({ path: info.outputPath('vigia-ardosia.png'), fullPage: true });
  const slateRed = () => canvas.evaluate((el: HTMLCanvasElement) =>
    el.getContext('2d')!.getImageData(247, 104, 1, 1).data[0]
  );
  const litRed = await slateRed();
  expect(litRed).toBeGreaterThan(40);
  const contrast = page.getByRole('button', { name: 'Piso em sombra' });
  await contrast.click();
  await expect(contrast).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toHaveText('Sprite carregado · piso em sombra');
  await expect.poll(slateRed).toBeLessThan(litRed - 10);
  const foot = page.getByRole('button', { name: 'Mostrar ponto dos pés' });
  await foot.click();
  await expect(foot).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => {
    const [r, g, b] = el.getContext('2d')!.getImageData(192, 132, 1, 1).data;
    return r > 170 && g > 115 && b < 170;
  })).toBe(true);
  const zoom = page.getByRole('button', { name: 'Zoom 2×' });
  await zoom.click();
  await expect(zoom).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => {
    const [r, g, b] = el.getContext('2d')!.getImageData(192, 200, 1, 1).data;
    return r > 170 && g > 115 && b < 170;
  })).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.screenshot({ path: info.outputPath('vigia-sombra-pivo.png'), fullPage: true });
  expect(errors).toEqual([]);
});
