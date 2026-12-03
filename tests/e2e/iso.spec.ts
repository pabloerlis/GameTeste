import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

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

test('all eight clips render different frames and export a matched atlas', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/iso.html');
  const world = page.locator('#iso-world');
  const select = page.getByLabel('Animação', { exact: true });
  const slider = page.getByRole('slider', { name: 'Quadro' });
  await expect(select.locator('option')).toHaveCount(8);
  const signature = () => world.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const data = canvas.getContext('2d')!.getImageData(120, 35, 145, 130).data;
    let hash = 0;
    for (const item of data) hash = (Math.imul(31, hash) + item) | 0;
    return hash;
  });
  for (const [name, frame] of [['idle',7],['walk',4],['run',3],['attack',6],['guard',4],['dodge',5],['hit',2],['fall',12]] as const) {
    await select.selectOption(name);
    await expect(world).toHaveAttribute('data-motion',name);
    await expect(world).toHaveAttribute('data-frame','1');
    const before = await signature();
    await slider.fill(String(frame));
    await expect(world).toHaveAttribute('data-frame',String(frame));
    await expect.poll(signature).not.toBe(before);
    if (name === 'attack' || name === 'fall') await page.screenshot({path:info.outputPath('vigia-'+name+'.png'),fullPage:true});
  }
  await page.getByRole('button',{ name:'Reiniciar animação' }).click();
  await expect(world).toHaveAttribute('data-frame','12',{timeout:3000});
  await expect(page.getByRole('button',{name:'Reproduzir'})).toBeVisible();
  const pendingPng = page.waitForEvent('download');
  await page.getByRole('button',{name:'Baixar atlas PNG'}).click();
  const png = await pendingPng;
  expect(png.suggestedFilename()).toBe('Vigia-animacoes.png');
  await png.saveAs(info.outputPath(png.suggestedFilename()));
  const pendingJson = page.waitForEvent('download');
  await page.getByRole('button',{name:'Baixar metadados JSON'}).click();
  const json = await pendingJson;
  expect(json.suggestedFilename()).toBe('Vigia-animacoes.json');
  await json.saveAs(info.outputPath(json.suggestedFilename()));
  const metadata = JSON.parse(await readFile(info.outputPath(json.suggestedFilename()), 'utf8'));
  expect(Object.keys(metadata.frames)).toHaveLength(86);
  expect(metadata.meta.anchorPx).toEqual({x:80,y:105});
  const pngUrl = 'data:image/png;base64,' + (await readFile(info.outputPath(png.suggestedFilename()))).toString('base64');
  const invalid = await page.evaluate(async ({ pngUrl, frames }) => {
    const image = new Image(); image.src = pngUrl;
    await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
    const ctx = canvas.getContext('2d')!; ctx.drawImage(image,0,0);
    return Object.entries(frames).filter(([, {frame:{x,y,w,h}}]) => {
      const pixels = ctx.getImageData(x,y,w,h).data;
      const alpha = (i: number,j: number) => pixels[(j*w+i)*4+3];
      for (let i=0;i<w;i++) if(alpha(i,0)||alpha(i,h-1)) return true;
      for (let j=0;j<h;j++) if(alpha(0,j)||alpha(w-1,j)) return true;
      return !pixels.some((v,i)=>i%4===3&&v>0);
    }).map(([key])=>key);
  }, {pngUrl,frames:metadata.frames as Record<string,{frame:{x:number,y:number,w:number,h:number}}>});
  expect(invalid).toEqual([]);
});
