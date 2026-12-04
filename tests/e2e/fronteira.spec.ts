import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const url=pathToFileURL(resolve('dist/fronteira-do-vigia.html')).href;
test.use({ launchOptions: { args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] } });
const stage=(p:Page)=>p.locator('#stage');
async function boot(p:Page) {
  const errors:string[]=[], net:string[]=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url());});
  await p.context().setOffline(true);
  await p.goto(url);await expect(stage(p)).toHaveAttribute('data-ready','true',{timeout:18000});
  return ()=>{expect(errors).toEqual([]);expect(net).toEqual([]);};
}
async function point(p:Page,x:number,z:number,tolerance=.26) {
  const canvas=p.locator('#stage > canvas');
  const rc=await canvas.boundingBox();if(!rc)throw Error('canvas ausente');
  const was=[x,z,tolerance];
  const coords=await stage(p).evaluate(e=>[Number(e.getAttribute('data-cam-x')),Number(e.getAttribute('data-cam-z'))]);
  const X=x-coords[0], Z=z-coords[1], Y=-.83,l=Math.hypot(13,16),d=Math.hypot(l,12.87);
  const w=rc.width,h=rc.height,hw=Math.max(7.07*w/h,8.65),hh=hw*h/w;
  const sx=rc.x+w*(1+(X*16/l-Z*13/l)/hw)/2;
  const sy=rc.y+h*(1-(-X*13*12.87/(l*d)+Y*l/d-Z*16*12.87/(l*d))/hh)/2;
  await p.mouse.click(sx,sy);
  try{
    await p.waitForFunction(([x,z,tol])=>{
      const s=document.getElementById('stage')!.dataset;
      return Math.hypot(Number(s.x)-x,Number(s.z)-z)<tol;
    },was,{timeout:15000});
  }catch(e){
    const data=await stage(p).evaluate(e=>({...e.dataset}));
    throw new Error('Falha de rota para '+[x,z].join(', ')+'; '+JSON.stringify(data),{cause:e});
  }
}
async function done(p:Page){await expect(stage(p)).toHaveAttribute('data-action','',{timeout:6500});}
const key=(p:Page,k:string)=>p.keyboard.press(k);
const seal=(p:Page,s:string)=>expect(p.locator('[data-seal="'+s+'"]')).toHaveAttribute('data-done','true',{timeout:9000});

test('jornada: três regiões, quatro ações de campo e final offline',async({page:p},info)=>{
  test.skip(info.project.name==='mobile','A jornada completa é exercitada no desktop; o cenário touch é separado.');
  test.setTimeout(230000);
  const verify=await boot(p);
  await expect(stage(p)).toHaveAttribute('data-seals','0');
  await p.keyboard.down('Shift');
  for(const [x,z] of [[.5,5.0],[4.8,5.25],[7,5.9]])await point(p,x,z);
  await p.keyboard.up('Shift');
  await key(p,'KeyE');await expect(p.locator('#prompt')).toContainText('Fogueira acesa');
  await point(p,9.9,4.6);
  await expect(stage(p)).toHaveAttribute('data-region','Bosque das Brasas');
  // The guardian moves and can interrupt an attack. Exercise normal inputs
  // rather than assuming the enemy will be at one precise distance/time.
  await key(p,'KeyR');
  for(let attempt=0;attempt<18&&(await stage(p).getAttribute('data-grove-h-p'))!=='0';attempt++){
    const before=await stage(p).getAttribute('data-grove-h-p');
    await done(p);
    const d=await stage(p).evaluate(e=>{
      const s=(e as HTMLElement).dataset;
      return Math.hypot(Number(s.guardianX)-Number(s.x),Number(s.guardianZ)-Number(s.z));
    });
    if(d>6.75)await point(p,9.9,4.6);
    await key(p,'KeyJ');
    try{await expect(stage(p)).not.toHaveAttribute('data-grove-h-p',before!,{timeout:2600});}
    catch(e){if(attempt===17)throw e;}
  }
  await done(p);await expect(stage(p)).toHaveAttribute('data-grove-h-p','0');
  await expect.poll(async()=>Number(await stage(p).getAttribute('data-shots'))).toBeGreaterThan(0);
  await key(p,'KeyR');
  await seal(p,'grove');
  await p.keyboard.down('Shift');
  for(const [x,z] of [[7,5.9],[5.4,7.9],[3.0,8.3],[2,10.9],[2,11.65]])await point(p,x,z);
  await p.keyboard.up('Shift');
  await key(p,'KeyE');await seal(p,'tower');await done(p);
  await expect(stage(p)).toHaveAttribute('data-y','1.350');
  await p.keyboard.down('Shift');
  for(const [x,z] of [[2,11.38],[-1.6,11.38],[-5.6,11.20],[-9.10,11.25]])await point(p,x,z);
  await p.keyboard.up('Shift');
  await key(p,'KeyC');await expect(stage(p)).toHaveAttribute('data-crouch','true');
  await point(p,-11.6,11.25);await key(p,'KeyC');
  await expect(stage(p)).toHaveAttribute('data-crouch','true');
  await point(p,-13.02,11.25);await seal(p,'crypt');
  await point(p,-11.08,11.25);await point(p,-8.82,11.25);await key(p,'KeyC');
  await p.keyboard.down('Shift');
  for(const [x,z] of [[-7.4,8.0],[-7.7,4.8],[-8.5,1.4],[-8.35,-2.3],[-8.6,-5.9],[-9.1,-8.5],[-10.53,-11.27]])await point(p,x,z);
  await p.keyboard.up('Shift');await expect(stage(p)).toHaveAttribute('data-won','false');
  await key(p,'KeyE');await expect(p.locator('#ending')).toBeVisible();await expect(stage(p)).toHaveAttribute('data-won','true');
  const canSave=await p.evaluate(()=>{try{return !!localStorage.getItem('fronteira-vigia-v1')}catch{return false}});
  if(canSave){await p.reload();await expect(p.locator('#ending')).toBeVisible();}
  verify();
});
test('mapa, controles e botão de esquiva na tela pequena',async({page:p},info)=>{
  test.skip(info.project.name==='desktop','Exercitado com o perfil Pixel 7.');
  test.setTimeout(65000);
  const verify=await boot(p);
  await expect(p.locator('#map')).toBeVisible();
  expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const jump=p.locator('#jump'), jumped=p.locator('[data-check="pular"]');
  await expect(async()=>{
    if((await jumped.getAttribute('data-done'))==='true')return;
    if((await stage(p).getAttribute('data-action'))==='')await jump.tap();
    await expect(jumped).toHaveAttribute('data-done','true',{timeout:3000});
  }).toPass({timeout:22000,intervals:[120,320,600]});
  await done(p);
  await p.locator('#dodge').tap();await expect(p.locator('[data-check="esquiva"]')).toHaveAttribute('data-done','true');await done(p);
  await p.locator('#crouch').tap();await expect(stage(p)).toHaveAttribute('data-crouch','true');
  await p.locator('#crouch').tap();await expect(stage(p)).toHaveAttribute('data-crouch','false');
  await p.locator('#weapon').tap();await p.locator('#attack').tap();
  await expect(stage(p)).toHaveAttribute('data-fired','1',{timeout:12000});
  verify();
});
