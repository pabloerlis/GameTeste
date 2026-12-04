import {LIMIT,SITES,makeWorld} from './world.js';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import models from './models.js';

const $ = id => document.getElementById(id);
const stage = $('stage'), boot = $('boot'), prompt = $('prompt'), loot = $('loot');
const minMax = (x, a, b) => Math.max(a, Math.min(b, x));
const damp = (a,b,k,dt) => T.MathUtils.lerp(a,b,1-Math.exp(-k*dt));
const vec = (x,y,z) => new T.Vector3(x,y,z);
const loader = new GLTFLoader();
function unpack(s){const b=atob(s), a=new Uint8Array(b.length);for(let i=0;i<b.length;i++) a[i]=b.charCodeAt(i);return a.buffer;}
const tex = (size, callback) => {
  const canvas=Object.assign(document.createElement('canvas'),{width:size,height:size});
  callback(canvas.getContext('2d'),size);
  return new T.CanvasTexture(canvas);
};
const material = (color, options={}) => new T.MeshStandardMaterial({color,roughness:.86,...options});
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = new T.Scene();
const clock = { last:0, time:0 };
let renderer;
try {
  renderer = new T.WebGLRenderer({antialias:true, alpha:true, powerPreference:'low-power'});
} catch(err) {
  boot.textContent='Este navegador não conseguiu iniciar o WebGL 2. Tente abrir o arquivo no Chrome ou Edge.';
  throw err;
}
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.02;
renderer.domElement.tabIndex=0;
renderer.domElement.setAttribute('aria-label','Área jogável. Use setas ou toque no chão.');
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();boot.hidden=false;boot.textContent='A renderização foi interrompida. Reabra o arquivo ou recarregue a página.';});
stage.prepend(renderer.domElement);
const camera=new T.OrthographicCamera(-10,10,7,-7,.1,85);
camera.position.set(13,13.7,16);
camera.lookAt(0,.83,0);
camera.updateMatrixWorld();
const cameraHome=camera.position.clone(), follow=vec(0,0,0);
const right=vec(0,0,0).setFromMatrixColumn(camera.matrixWorld,0).setY(0).normalize();
const forward=vec(0,0,0); camera.getWorldDirection(forward).setY(0).normalize();
const floorPlane=new T.Plane(vec(0,1,0),0);
let pixel=false;
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight,aspect=w/Math.max(1,h);
  const half=Math.max(7.07,8.65/aspect);
  camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixel ? .46:Math.min(w<640?1.18:1.45,window.devicePixelRatio||1));
  renderer.setSize(w,h,false);
}
new ResizeObserver(resize).observe(stage); resize();

const hemi = new T.HemisphereLight(0xb4caf6,0x3a3049,.83);
root.add(hemi);
const moon = new T.DirectionalLight(0x7ab5ff,1.33);
moon.position.set(1,8,-6);
root.add(moon);
const fill = new T.DirectionalLight(0x6b8ebc,1.03);
fill.position.set(6,3,6);
root.add(fill);

const base=material(0x202631);
const stoneA=material(0x253344),stoneB=material(0x2b3849),stoneC=material(0x1d2837);
function box(w,h,d,x,y,z,mat=base){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);root.add(m);return m;
}
box(12.07,.18,12.07,0,-.12,0,base);
for(let i=0;i<12;i++){
  box(.94,.18,.34,-5.5+i,-.26,6.02,i%3===0?stoneA:stoneC);
  box(.34,.18,.94,6.02,-.26,-5.5+i,i%3===0?stoneB:stoneC);
}
const lamps=[];
const glowMap=tex(64,(c,s)=>{const g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(255,200,98,.8)');g.addColorStop(.2,'rgba(255,128,36,.24)');g.addColorStop(1,'rgba(200,55,7,0)');c.fillStyle=g;c.fillRect(0,0,s,s);});
const shadowMap=tex(64,(c,s)=>{const g=c.createRadialGradient(32,32,7,32,32,31);g.addColorStop(0,'rgba(1,4,10,.9)');g.addColorStop(1,'rgba(1,4,10,0)');c.fillStyle=g;c.fillRect(0,0,s,s);});
const shadowPlane=new T.PlaneGeometry(2.25,2.25);
function shadow(x,z,scale=1){
  const s=new T.Mesh(shadowPlane,new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-1}));
  s.rotation.x=-Math.PI/2;s.position.set(x,.072,z);s.scale.set(scale,scale*.74,1);root.add(s);return s;
}
const actorShadow=shadow(0,0,.94);
function lamp(x,y,z){
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.92}));glow.position.set(x,y+.12,z);glow.scale.set(1.65,1.65,1);root.add(glow);
  const flame=new T.Mesh(new T.OctahedronGeometry(.12),new T.MeshBasicMaterial({color:0xffa24b}));flame.scale.set(.78,1.65,.78);flame.position.set(x,y,z);root.add(flame);
  const heart=new T.Mesh(new T.OctahedronGeometry(.077),new T.MeshBasicMaterial({color:0xffe8ab}));heart.position.set(x,y-.025,z+.02);root.add(heart);
  const light=new T.PointLight(0xff934c,32,7,2);light.position.set(x,y+.16,z+.14);root.add(light);
  lamps.push({light,glow,flame,phase:lamps.length*1.9});
}
const chestAt=vec(2.65,0,-2.9), approach=vec(2.65,0,-1.36), home=vec(-2.3,0,2.4);
const actor=new T.Group(); root.add(actor);
const marker = new T.Mesh(new T.RingGeometry(.16,.20,28),new T.MeshBasicMaterial({color:0x7ac4e7,side:T.DoubleSide,transparent:true,opacity:.8}));
marker.rotation.x=-Math.PI/2;marker.visible=false;root.add(marker);
const quest = { opened:false, open:0, interacting:false, target:null };
const ring=new T.Mesh(new T.RingGeometry(.84,.87,32),new T.MeshBasicMaterial({color:0xf1b36b,side:T.DoubleSide,transparent:true,opacity:.45}));
ring.rotation.x=-Math.PI/2;ring.position.set(chestAt.x,.075,chestAt.z);root.add(ring);
let chest,lid,relic,hero,active,mixer,action,world;
const motions={};
function play(name,once=false){
  const next=motions[name];if(!next||name===active&&!once)return;
  if(action && action!==next) action.fadeOut(.13);
  next.reset();next.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);
  next.clampWhenFinished=once;
  next.enabled=true;next.setEffectiveWeight(1);next.fadeIn(.12);next.play();action=next;active=name;
}
const pressed=new Set(), touch=new Set();
let running=false, guard=false, crouch=false, aim=false, actionState=null, mode='espada';
const controls=new Map([['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],['ArrowUp','up'],['KeyW','up'],['ArrowDown','down'],['KeyS','down']]);
const crate={x:-1.9,z:-.35,w:1.04,h:1.0,d:1.00}, tunnel={x:-3.8,z:-2.4,w:.72,h:.82,d:1.08};
const bladePoint=vec(1.55,0,1.72), arrowPoint=vec(3.75,0,-.70), secretPoint=vec(-4.83,0,-2.4);
const travel=vec(0,0,0), candidate=vec(0,0,0), tmp=vec(0,0,0);
const target=vec(0,0,0), ray=new T.Raycaster(), pointer=new T.Vector2();
let bow,bowString,grip,sword,shield,bladeTarget,arrowTarget,crateModel,secret,slash,ward,trail,sigil;
const roofParts=[];
let hp=5, openedSecret=false, hits=0, shots=0, blocks=0, dodges=0, warning=-1, retry=0, effect=0, slashTime=0, combo=0, arrow=null, evading=false;
const visited=new Set(), poses=[];
const flatDist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const clearPath=()=>{quest.target=null;quest.interacting=false;marker.visible=false;};
const reachable=()=>flatDist(actor.position,chestAt)<1.67&&actor.position.y<.2;
const face=p=>{actor.rotation.y=Math.atan2(p.x-actor.position.x,p.z-actor.position.z);};
const axisZ=vec(0,0,1);
const ease=t=>t*t*(3-2*t);
const frame=(name)=>motions[name]?.getClip().duration||.65;
function say(s){prompt.textContent=s;}
function record(k){
  visited.add(k);
  const el=document.querySelector('[data-check="'+k+'"]');
  if(el)el.dataset.done='true';
  $('progress').textContent=visited.size+' / 8';
}
function equip(){
  const ranged=mode==='arco';
  if(bow)bow.visible=ranged;
  if(sword)sword.visible=!ranged;
  if(shield)shield.visible=!ranged;
  $('weapon').textContent=ranged?'Espada':'Arco';
  $('weapon').setAttribute('aria-pressed',String(ranged));
  $('attack').textContent=ranged?'Atirar':'Atacar';
  stage.dataset.weapon=mode;
}
function begin(type,clip,duration,more={}){
  if(type!=='atingido')clearPath();
  actionState={type,t:0,duration,...more};
  stage.dataset.action=type;
  play(clip,true);
  return actionState;
}
function useChest(){
  if(quest.opened){say('O baú está vazio. Você já pegou a relíquia.');return;}
  if(!reachable()){say('Aproxime-se do baú para abrir.');return;}
  quest.opened=true;face(chestAt);begin('interagir','Interact',.67);
  updateInventory();
  say('Você encontrou a Relíquia do Vigia.');
  stage.dataset.open='true';
}
function updateInventory(){loot.textContent='Relíquia × '+Number(quest.opened)+' · Selo × '+Number(openedSecret);}
function interact(){
  if(actionState)return;
  const context=world.interact(actor.position);
  if(context){if(context==='rest'){hp=5;health();}return;}
  if((nearCrate()||world.climbSite(actor.position))&&actor.position.y<.3){climb();return;}
  if(reachable()){useChest();return;}
  say('Use perto de uma caixa, altar, fogueira, baú ou portão.');
}
function nearCrate(){return flatDist(actor.position,crate)<1.78;}
function inside(x,z,o,pad=0){return Math.abs(x-o.x)<o.w+pad&&Math.abs(z-o.z)<o.d+pad;}
function lowPass(x,z){return inside(x,z,tunnel,.20);}
function standHeight(x,z){return inside(x,z,crate,.27)?crate.h:(world?.height(x,z)||0);}
function blocked(x,z,y){
  if(world?.blocked(x,z,y,crouch))return true;
  if(flatDist({x,z},chestAt)<.90||flatDist({x,z},bladePoint)<.46||flatDist({x,z},arrowPoint)<.47)return true;
  if(inside(x,z,crate,.27)&&y<crate.h-.02)return true;
  if(inside(x,z,tunnel,.22)&&(!crouch||y>.15))return true;
  // The low passage leads into a niche enclosed by rubble.
  if(x<-4.23&&x>-5.75&&((z>-1.53&&z<-.96)||(z<-3.27&&z>-3.92)))return true;
  return false;
}
function move(dx,dz,y){
  const p=actor.position;
  if(!blocked(p.x+dx,p.z,y))p.x+=dx;
  if(!blocked(p.x,p.z+dz,y))p.z+=dz;
}
function orient(yaw,dt){
  const a=actor.rotation.y,d=Math.atan2(Math.sin(yaw-a),Math.cos(yaw-a));
  actor.rotation.y=a+d*(1-Math.exp(-17*dt));
}
function direction(out){
  const down=d=>pressed.has(d)||touch.has(d);
  out.set(0,0,0).addScaledVector(right,Number(down('right'))-Number(down('left')))
    .addScaledVector(forward,Number(down('up'))-Number(down('down')));
  return out;
}
function climb(){
  const object=nearCrate()?crate:world.climbSite(actor.position);
  if(actionState||!object||actor.position.y>.26){if(!actionState)say('Aproxime-se de uma caixa ou do altar para subir.');return;}
  if(crouch)toggleCrouch();
  if(crouch)return;
  face(object);
  const p=actor.position;
  begin('escalar','Jump_Start',.77,{from:p.clone(),to:vec(object.x,object.h,object.z),tower:object!==crate});
}
function jump(){
  if(actionState||crouch)return;
  const d=direction(vec(0,0,0));
  if(d.lengthSq()>.01){d.normalize();face({x:actor.position.x+d.x,z:actor.position.z+d.z});}
  begin('pular','Jump_Start',.81,{fromY:actor.position.y,dir:d});
  say('Salto.');
}
function dodge(){
  if(actionState||crouch)return;
  const d=direction(vec(0,0,0)), back=d.lengthSq()<.01;
  if(back)d.set(-Math.sin(actor.rotation.y),0,-Math.cos(actor.rotation.y));
  else{d.normalize();face({x:actor.position.x+d.x,z:actor.position.z+d.z});}
  begin('esquivar',back?'Dodge_Backward':'Dodge_Forward',.53,{dir:d});record('esquiva');
  if(warning>=0&&flatDist(actor.position,bladePoint)<2.17)evading=true;
  say('Esquiva.');
}
function toggleCrouch(){
  if(actionState)return;
  if(crouch&&(lowPass(actor.position.x,actor.position.z)||world?.under(actor.position.x,actor.position.z))){say('Saia da passagem antes de se levantar.');return;}
  if(!crouch&&actor.position.y>.3){say('Desça da caixa para se agachar.');return;}
  crouch=!crouch;guard=false;aim=false;updateButtons();
  say(crouch?'Agachado. Você consegue atravessar passagens baixas.':'De pé.');
}
function updateButtons(){
  $('crouch').setAttribute('aria-pressed',String(crouch));
  $('guard').setAttribute('aria-pressed',String(guard||aim));
  $('guard').textContent=mode==='espada'?'Defender':'Mirar';
  stage.dataset.crouch=String(crouch);
  stage.dataset.guard=String(guard);
}
function toggleWeapon(){
  if(!hero||actionState)return;
  mode=mode==='espada'?'arco':'espada';guard=false;aim=false;equip();updateButtons();
  say(mode==='arco'?'Arco equipado. Mire ou atire na direção do alvo mais próximo.':'Espada e escudo equipados.');
}
function setGuard(on){
  if(!hero)return;
  if(on&&(crouch||actionState))return;
  if(mode==='arco'){
    aim=on;if(on){face(rangedAim());say('Arco em mira. Use Atirar para soltar a flecha.');}
  } else{
    guard=on;if(on)say('Escudo erguido. Segure até o golpe do sentinela.');
  }
  updateButtons();
}
function rangedAim(preferBlue=false){
  const g=world?.targetAt(),p=actor.position;
  return !preferBlue&&g&&flatDist(p,g)<flatDist(p,arrowPoint)&&flatDist(p,g)<8.7?g:arrowPoint;
}
function attack(rangedTarget){
  if(!hero||actionState||crouch)return;
  if(mode==='arco'){
    const p=actor.position;
    const t=rangedAim(rangedTarget===true);
    face(t);
    begin('arco','2H_Ranged_Aiming',.81,{target:t,guardShot:t!==arrowPoint,fired:false});
    aim=false;updateButtons();say('Preparando o disparo…');
  } else{
    const p=actor.position;
    const g=world.targetAt();
    if(g&&flatDist(p,g)<2.2)face(g);
    else if(flatDist(p,bladePoint)<2.1)face(bladePoint);
    guard=false;updateButtons();
    const clip=combo++%2?'1H_Melee_Attack_Chop':'1H_Melee_Attack_Slice_Horizontal';
    begin('atacar',clip,Math.max(.48,Math.min(.67,frame(clip))),{fired:false});
  }
}
function fxGuard(color){effect=.32;ward.material.color.setHex(color);}
function reset(fresh=false){
  if(!hero)return;
  if(fresh)world.reset();
  quest.opened=false;quest.open=0;clearPath();pressed.clear();touch.clear();running=guard=crouch=aim=false;actionState=null;
  hp=5;hits=shots=blocks=dodges=0;openedSecret=evading=false;warning=-1;retry=.8;effect=slashTime=combo=0;
  if(arrow){arrow.mesh.visible=false;arrow=null;}
  visited.clear();document.querySelectorAll('[data-check]').forEach(el=>delete el.dataset.done);$('progress').textContent='0 / 8';
  mode='espada';equip();updateButtons();
  actor.position.copy(home);follow.copy(home);actor.rotation.y=.4;updateInventory();health();
  stage.dataset.open='false';stage.dataset.secret='false';stage.dataset.hits='0';stage.dataset.shots='0';stage.dataset.blocks='0';stage.dataset.dodges='0';stage.dataset.fired='0';
  if(secret)secret.visible=true;
  if(lid)lid.rotation.x=0;
  if(relic)relic.visible=false;
  updateCampaign(world.state);play('Idle');say(world.state.won?'O Véu está aberto. Continue explorando.':'Explore livremente. Reúna três selos para abrir o Portão do Véu.');
}
function updateCampaign(s){
  stage.dataset.seals=s.seals.length;stage.dataset.won=String(s.won);
  $('seals').textContent=s.seals.length+' / 3 selos';
  for(const e of document.querySelectorAll('[data-seal]')){
    e.dataset.done=String(s.seals.includes(e.dataset.seal)||(e.dataset.seal==='gate'&&s.won));
  }
  $('ending').hidden=!s.won;
}
function receive(kind,p){
  if(kind==='guard'){blocks++;stage.dataset.blocks=String(blocks);record('defesa');fxGuard(0xf1bd65);face(p);begin('bloqueio','Block_Hit',.39);say('Bloqueou o ataque do Guardião.');return;}
  if(kind==='dodge'){dodges++;fxGuard(0x80cbff);say('Esquiva! Você escapou do ataque do Guardião.');return;}
  hp--;fxGuard(0xff6755);
  if(hp<=0){
    const spawn=world.getSpawn();actor.position.set(spawn.x,0,spawn.z);hp=5;clearPath();
    say('Você voltou ao ponto de descanso. Seus selos foram mantidos.');
  }else say('O Guardião de Cinzas acertou você.');
  begin('atingido','Hit_A',.44);health();
}
function health(){$('health').textContent='◆'.repeat(hp)+'◇'.repeat(5-hp);stage.dataset.hp=String(hp);}
function press(dir,set){set.add(dir);clearPath();}
renderer.domElement.addEventListener('pointerdown',e=>{
  if(!hero||e.button!==0||actionState)return;
  renderer.domElement.focus({preventScroll:true});
  const r=renderer.domElement.getBoundingClientRect();
  pointer.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
  ray.setFromCamera(pointer,camera);
  if(ray.intersectObject(chest,true).length){
    if(reachable()){useChest();return;}
    quest.target=approach.clone();quest.interacting=true;say('Aproximando do baú…');marker.visible=false;return;
  }
  if(ray.intersectObject(crateModel,true).length&&nearCrate()&&actor.position.y<.25){climb();return;}
  if(ray.intersectObject(arrowTarget,true).length&&mode==='arco'){attack(true);return;}
  if(ray.intersectObject(bladeTarget,true).length&&mode==='espada'&&flatDist(actor.position,bladePoint)<1.86){attack();return;}
  for(const s of world.interactiveMeshes)if(ray.intersectObject(s.object,true).length&&world.climbSite(actor.position)){climb();return;}
  if(ray.ray.intersectPlane(floorPlane,target)&&Math.abs(target.x)<LIMIT&&Math.abs(target.z)<LIMIT){
    quest.target=vec(minMax(target.x,-LIMIT+.3,LIMIT-.3),0,minMax(target.z,-LIMIT+.3,LIMIT-.3));quest.interacting=false;
    if(flatDist(quest.target,chestAt)<.98)quest.target.copy(approach);
    marker.position.set(quest.target.x,.079,quest.target.z);marker.visible=true;
  }
});
const keys={KeyE:interact,Space:jump,KeyQ:dodge,KeyC:toggleCrouch,KeyJ:()=>attack(),KeyR:toggleWeapon};
window.addEventListener('keydown',e=>{
  if(!hero||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(controls.has(e.code)){e.preventDefault();press(controls.get(e.code),pressed);}
  if(e.key==='Shift')running=true;
  if(e.code==='KeyK'){e.preventDefault();if(!e.repeat)setGuard(true);}
  if(keys[e.code]){e.preventDefault();if(!e.repeat)keys[e.code]();}
});
window.addEventListener('keyup',e=>{
  pressed.delete(controls.get(e.code));
  if(e.key==='Shift')running=false;
  if(e.code==='KeyK')setGuard(false);
});
window.addEventListener('blur',()=>{pressed.clear();touch.clear();running=false;setGuard(false);});
for(const b of document.querySelectorAll('[data-dir]')){
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.dir,touch);});
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>b.addEventListener(type,()=>touch.delete(b.dataset.dir)));
}
for(const [id,fn] of Object.entries({interact,reset:()=>{if(confirm('Começar uma nova jornada e apagar os selos desta partida?'))reset(true);},jump,dodge,crouch:toggleCrouch,weapon:toggleWeapon,attack:()=>attack()}))$(id).addEventListener('click',fn);
$('guard').addEventListener('pointerdown',e=>{e.preventDefault();$('guard').setPointerCapture(e.pointerId);setGuard(true);});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('guard').addEventListener(type,()=>setGuard(false));
$('guard').addEventListener('click',e=>{if(e.detail===0)setGuard(!(guard||aim));});
$('pixel').addEventListener('click',()=>{
  pixel=!pixel;$('pixel').setAttribute('aria-pressed',String(pixel));stage.classList.toggle('pixel',pixel);resize();
});
function shoot(a){
  grip.getWorldPosition(tmp);
  const from=vec(actor.position.x,tmp.y,actor.position.z);
  from.addScaledVector(vec(Math.sin(actor.rotation.y),0,Math.cos(actor.rotation.y)),.58);
  const to=vec(a.target.x,a.guardShot?1.12:1.08,a.target.z), distance=from.distanceTo(to);
  const dir=to.clone().sub(from).normalize();
  arrow={mesh:trail,from,to,dir,guardShot:a.guardShot,t:0,duration:Math.max(.14,distance/12),hit:distance<=7.3};
  if(!arrow.hit){arrow.to.copy(from).addScaledVector(dir,7.3);arrow.duration=7.3/12;}
  trail.position.copy(from);trail.quaternion.setFromUnitVectors(axisZ,dir);trail.visible=true;
  stage.dataset.fired=String(Number(stage.dataset.fired)+1);
}
function stepAction(dt){
  const a=actionState,p=actor.position;a.t+=dt;
  const f=Math.min(1,a.t/a.duration);
  switch(a.type){
    case 'escalar':
      p.x=T.MathUtils.lerp(a.from.x,a.to.x,ease(minMax((f-.22)/.78,0,1)));
      p.z=T.MathUtils.lerp(a.from.z,a.to.z,ease(minMax((f-.22)/.78,0,1)));
      p.y=ease(minMax(f/.82,0,1))*a.to.y+.15*Math.sin(Math.PI*f);
      if(f>.27&&!a.hang){a.hang=true;play('Interact',true);}
      if(f===1){p.copy(a.to);record('escalar');say(a.tower?'Você escalou o altar da Torre Partida.':'Você subiu na caixa. Pule ou caminhe para descer.');}
      break;
    case 'pular':
      p.y=a.fromY+Math.sin(Math.PI*f)*1.03;
      if(f<.60||p.y>.10)move(a.dir.x*3.1*dt,a.dir.z*3.1*dt,Math.max(0,p.y));
      if(f>.72)p.y=Math.max(p.y,standHeight(p.x,p.z));
      if(f>.22&&!a.air){a.air=true;play('Jump_Idle');}
      if(f>.79&&!a.land){a.land=true;play('Jump_Land',true);}
      if(f===1){record('pular');}
      break;
    case 'esquivar':
      {const speed=1+4.75*Math.sin(Math.PI*f);move(a.dir.x*speed*dt,a.dir.z*speed*dt,p.y);}
      break;
    case 'atacar':
      if(f>.35&&!a.fired){
        a.fired=true;slashTime=.23;slash.position.copy(p);slash.position.y+=.93;slash.rotation.set(Math.PI/2,0,-actor.rotation.y+.2);
        if(world.attack(p,'espada')){hits++;stage.dataset.hits=String(hits);record('espada');}
        else if(flatDist(p,bladePoint)<=1.88&&p.y<.57){hits++;stage.dataset.hits=String(hits);record('espada');combo%=2;say('Espada: acertou o sentinela. Fique perto e teste o escudo.');}
        else say('Golpe no ar. Aproxime-se do alvo.');
      }break;
    case 'arco':
      if(f>.55&&!a.fired){a.fired=true;play('2H_Ranged_Shoot',true);shoot(a);}
      break;
  }
  if(f>=1)actionState=null;
}
function enemy(dt){
  const p=actor.position,d=flatDist(p,bladePoint);
  retry=Math.max(0,retry-dt);
  if(warning<0&&retry===0&&d<1.95&&p.y<.40){
    warning=1.04;evading=false;say('O sentinela vai golpear! Segure Defender ou use Esquivar.');
  }
  if(warning>=0){
    warning-=dt;
    if(warning<=0){
      warning=-1;retry=2.1;
      if(d<2.1&&p.y<.48){
        if(guard&&mode==='espada'){
          blocks++;stage.dataset.blocks=String(blocks);record('defesa');fxGuard(0xf1bd65);
          face(bladePoint);begin('bloqueio','Block_Hit',.39);say('Bloqueou o golpe com o escudo.');
        }else if(actionState?.type==='esquivar'){
          dodges++;fxGuard(0x80cbff);say('Esquiva! Você escapou do golpe.');
        }else{
          hp--;fxGuard(0xff6755);
          if(hp<=0){hp=5;const spawn=world.getSpawn();p.set(spawn.x,0,spawn.z);say('Você voltou ao ponto de descanso. Seus selos foram mantidos.');clearPath();}
          else say('Você recebeu um golpe. Erga o escudo ou saia do alcance.');
          begin('atingido','Hit_A',.44);health();
        }
      }else if(evading){dodges++;fxGuard(0x80cbff);say('Esquiva! Você saiu do alcance do golpe.');}
      else say('Você está fora do alcance do golpe.');
    }
  }
  stage.dataset.warning=String(warning>=0);stage.dataset.dodges=String(dodges);
  sigil.material.opacity=warning>=0?.70+Math.sin(clock.time*18)*.25:.17;
  bladeTarget.rotation.z=damp(bladeTarget.rotation.z,warning>=0?-.14:0,12,dt);
}
function step(dt){
  let moving=false;
  if(actionState)stepAction(dt);
  else{
    direction(travel);
    const keyboard=pressed.size||touch.size;
    if(!keyboard&&quest.target){
      travel.subVectors(quest.target,actor.position).setY(0);
      if(travel.length()<.13){
        const use=quest.interacting;clearPath();
        if(use&&reachable())useChest();
      }
    }
    if(travel.lengthSq()>.001){
      const delta=Math.min(travel.length(),1);travel.normalize();
      const p=actor.position,bx=p.x,bz=p.z;
      const speed=crouch?1.38:guard||aim?1.1:running?4.35:2.65;
      const amount=Math.min(delta,speed*dt);
      move(travel.x*amount,travel.z*amount,p.y);
      moving=Math.hypot(p.x-bx,p.z-bz)>.0001;
      if(!guard&&!aim)orient(Math.atan2(travel.x,travel.z),dt);
      if(!moving&&!keyboard&&dt>0)clearPath();
    }
    const p=actor.position;
    p.y=Math.max(standHeight(p.x,p.z),p.y-4.8*dt);
    if(!actionState)play(guard?'Blocking':aim?'2H_Ranged_Aiming':moving?(running&&!crouch?'Running_A':'Walking_A'):'Idle');
    if(moving&&crouch)record('agachar');
  }
  if(crouch&&!openedSecret&&flatDist(actor.position,secretPoint)<.52){
    openedSecret=true;secret.visible=false;stage.dataset.secret='true';
    record('achar');updateInventory();say('Você encontrou o Selo Oculto da cripta.');
  }
  if(arrow){
    const f=Math.min(1,(arrow.t+=dt)/arrow.duration);
    arrow.mesh.position.lerpVectors(arrow.from,arrow.to,f);
    arrow.mesh.position.y+=.26*Math.sin(Math.PI*f);
    if(f>=1){
      if(arrow.hit){
        if(arrow.guardShot){
          const g=world.targetAt();
          if(g&&flatDist(g,arrow.to)<.85&&world.attack(actor.position,'arco')){shots++;stage.dataset.shots=String(shots);record('arco');}
          else say('O Guardião escapou da flecha.');
        }else{shots++;stage.dataset.shots=String(shots);record('arco');arrowTarget.children[0].material.emissiveIntensity=1.9;say('Flecha no alvo!');}
      }
      else say('A flecha caiu antes do alvo. Chegue mais perto.');
      arrow.mesh.visible=false;arrow=null;
    }
  }
  enemy(dt);
  world.update(dt,actor.position,crouch,()=>guard&&mode==='espada'?'guard':actionState?.type==='esquivar'?'dodge':'hit');
  arrowTarget.children[0].material.emissiveIntensity*=Math.pow(.05,dt);
  effect=Math.max(0,effect-dt);ward.visible=effect>0;ward.material.opacity=effect*1.7;ward.position.copy(actor.position);ward.position.y+=.86;
  slashTime=Math.max(0,slashTime-dt);slash.visible=slashTime>0;slash.material.opacity=slashTime*3.7;
  actorShadow.position.set(actor.position.x,.074+standHeight(actor.position.x,actor.position.z),actor.position.z);
  stage.dataset.x=actor.position.x.toFixed(3);stage.dataset.y=actor.position.y.toFixed(3);stage.dataset.z=actor.position.z.toFixed(3);
  stage.dataset.motion=crouch?(moving?'CrouchWalk':'CrouchIdle'):(active||'');
  stage.dataset.action=actionState?.type||'';
}
function poseModel(dt){
  for(const v of poses){v.b.position.copy(v.p);v.b.quaternion.copy(v.q);}
  mixer.update(dt*(crouch?.73:1));
  for(const v of poses){v.p.copy(v.b.position);v.q.copy(v.b.quaternion);}
  const under=crouch&&lowPass(actor.position.x,actor.position.z);
  for(const obj of roofParts){obj.material.transparent=under;obj.material.opacity=under?.34:1;obj.material.depthWrite=!under;}
  if(crouch){
    for(const v of poses){
      if(v.type==='hips')v.b.position.y-=.34;
      else{
        const angle={thigh:-.70,shin:1.07,foot:-.36,back:.30}[v.type];
        v.b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(vec(1,0,0),angle));
      }
    }
  }
  if(bow.visible){
    grip.getWorldPosition(tmp);bow.position.copy(actor.worldToLocal(tmp));
    bow.rotation.set(-.08,0,.09);
    const pull=aim?.15:actionState?.type==='arco'&&!actionState.fired?.20*Math.sin(Math.min(1,actionState.t/.4)*Math.PI/2):0;
    const coords=bowString.geometry.attributes.position;
    coords.setXYZ(1,0,0,-.17-pull);coords.needsUpdate=true;
  }
}

function loop(t){
  const dt=clock.last?Math.min(.135,(t-clock.last)/1000):0;clock.last=t;clock.time+=dt;
  if(hero){
    const pieces=Math.max(1,Math.ceil(dt/.046));
    for(let i=0;i<pieces;i++)step(dt/pieces);
    poseModel(dt);
    quest.open=damp(quest.open,quest.opened?1:0,9,dt);
    lid.rotation.x=-quest.open*1.5;
    ring.visible=!quest.opened;
    if(secret.visible){secret.rotation.y+=dt*2.4;secret.position.y=.36+Math.sin(clock.time*3)*.07;}
    if(relic){
      relic.visible=quest.opened&&quest.open<.995;
      relic.position.y=.46+quest.open*1.58;relic.rotation.y+=dt*2.7;
    }
  }
  for(const f of lamps){
    const s=reduced?1:1+Math.sin(5*clock.time+f.phase)*.07+Math.sin(13*clock.time+f.phase)*.045;
    f.flame.scale.y=1.6*s;f.light.intensity=22*s;f.glow.material.opacity=.86*s;
  }
  if(hero){
    follow.x=damp(follow.x,actor.position.x,7,dt);follow.z=damp(follow.z,actor.position.z,7,dt);
    camera.position.copy(cameraHome).add(follow);camera.updateMatrixWorld();
    stage.dataset.camX=follow.x.toFixed(3);stage.dataset.camZ=follow.z.toFixed(3);
  }
  renderer.render(root,camera);
}
renderer.setAnimationLoop(loop);

function childBox(group,w,h,d,x,y,z,mat){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
  mesh.position.set(x,y,z);group.add(mesh);return mesh;
}
function ringAt(x,z,r,color){
  const m=new T.Mesh(new T.RingGeometry(r-.025,r,48),new T.MeshBasicMaterial({color,transparent:true,opacity:.44,side:T.DoubleSide,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,.087,z);root.add(m);return m;
}
function buildArena(){
  const wood=material(0x553828),plank=material(0x815538),iron=material(0x293342,{metalness:.3}),gold=material(0xd8974f,{metalness:.35}),dark=material(0x243141),grey=material(0x54657a);
  const blue=material(0x327ea3,{emissive:0x188aba,emissiveIntensity:.18}), ivory=material(0xc5d2d0), rust=material(0x764d29);
  crateModel=new T.Group();crateModel.position.set(crate.x,.01,crate.z);root.add(crateModel);
  childBox(crateModel,2.06,.92,2.0,0,.49,0,wood);
  for(let i=-2;i<=2;i++){
    childBox(crateModel,.388,.057,1.93,i*.392,.955,0,i%2===0?plank:wood);
    childBox(crateModel,.393,.78,.065,i*.399,.49,1.00,i%2===0?plank:wood);
    childBox(crateModel,.065,.78,.385,1.039,.49,i*.388,i%2===0?plank:wood);
  }
  for(const y of [.11,.884]){
    childBox(crateModel,2.12,.12,2.02,0,y,0,iron);
    childBox(crateModel,2.11,.12,.055,0,y,1.035,gold);
    childBox(crateModel,.055,.12,2.04,1.062,y,0,iron);
  }
  for(const x of [-.97,.97])childBox(crateModel,.10,.91,.07,x,.49,1.048,iron);
  ringAt(crate.x,crate.z,1.43,0xcc9d63);shadow(crate.x,crate.z,1.6);
  for(const z of [tunnel.z-1.04,tunnel.z+1.04]){
    box(2.66,1.48,.55,-3.92,.77,z,stoneB);
    box(2.73,.11,.61,-3.94,1.55,z,grey);
  }
  const roofStone=dark.clone(), roofTile=grey.clone(), brace=iron.clone();
  roofParts.push(box(1.45,.26,1.99,tunnel.x,1.69,tunnel.z,roofStone));
  for(const z of [-.63,0,.63])roofParts.push(box(1.48,.085,.56,tunnel.x,1.85,tunnel.z+z,roofTile));
  for(const x of [-3.05,-4.54])roofParts.push(box(.13,.11,1.85,x,1.56,tunnel.z,brace));
  for(let i=0;i<4;i++)box(.31,.028,.10,-2.98-i*.21,.081,tunnel.z, i%2?gold:rust);
  secret=new T.Mesh(new T.OctahedronGeometry(.23),material(0x80cfeb,{emissive:0x3ebae2,emissiveIntensity:1.6}));secret.position.copy(secretPoint).setY(.35);root.add(secret);
  ringAt(secretPoint.x,secretPoint.z,.58,0x79cef3);
  const sil=new T.PointLight(0x76b7f4,5,2.8);sil.position.set(secretPoint.x,.6,secretPoint.z);root.add(sil);
  bladeTarget=new T.Group();bladeTarget.position.copy(bladePoint);root.add(bladeTarget);
  childBox(bladeTarget,.85,.12,.75,0,.095,0,dark);
  childBox(bladeTarget,.23,1.58,.23,0,.78,0,wood);
  childBox(bladeTarget,1.06,.12,.15,0,1.06,0,wood);
  childBox(bladeTarget,.52,.55,.35,0,1.09,.03,rust);
  childBox(bladeTarget,.43,.36,.038,0,1.10,.225,gold);
  const helm=new T.Mesh(new T.OctahedronGeometry(.28),gold);helm.position.set(0,1.68,0);bladeTarget.add(helm);
  sigil=ringAt(bladePoint.x,bladePoint.z,1.95,0xf0a854);
  shadow(bladePoint.x,bladePoint.z,.77);
  arrowTarget=new T.Group();arrowTarget.position.copy(arrowPoint);arrowTarget.rotation.y=.75;root.add(arrowTarget);
  const disk=(radius,depth,mat,y,z)=>{
    const m=new T.Mesh(new T.CylinderGeometry(radius,radius,depth,24),mat);
    m.rotation.x=Math.PI/2;m.position.set(0,y,z);arrowTarget.add(m);return m;
  };
  disk(.61,.21,blue,1.08,0);disk(.48,.035,ivory,1.08,.114);disk(.32,.037,blue.clone(),1.08,.14);disk(.18,.038,ivory,1.08,.165);disk(.078,.04,gold,1.08,.19);
  for(const x of [-.36,.36])childBox(arrowTarget,.11,1,.12,x,.54,-.15,wood);
  ringAt(arrowPoint.x,arrowPoint.z,.86,0x6fc2eb);shadow(arrowPoint.x,arrowPoint.z,.84);
  ward=new T.Mesh(new T.RingGeometry(.45,.64,32),new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false}));
  ward.quaternion.copy(camera.quaternion);root.add(ward);ward.visible=false;
  slash=new T.Mesh(new T.RingGeometry(.55,1.31,32,1,.24,2.05),new T.MeshBasicMaterial({color:0xffd38b,transparent:true,side:T.DoubleSide,depthWrite:false}));
  root.add(slash);slash.visible=false;
  trail=new T.Group();root.add(trail);trail.visible=false;
  childBox(trail,.025,.025,.63,0,0,-.24,plank);
  const tip=new T.Mesh(new T.ConeGeometry(.052,.146,4),ivory);
  tip.rotation.x=Math.PI/2;tip.position.z=.14;trail.add(tip);
  childBox(trail,.08,.08,.15,0,0,-.51,blue);
}
function buildBow(){
  bow=new T.Group();bow.scale.setScalar(1.22);actor.add(bow);
  const points=[[0,-.51,-.20],[0,-.36,-.07],[0,-.2,-.005],[0,0,.05],[0,.2,-.005],[0,.36,-.07],[0,.51,-.20]].map(v=>vec(...v));
  const shape=new T.CatmullRomCurve3(points);
  bow.add(new T.Mesh(new T.TubeGeometry(shape,20,.038,7,false),material(0xb47740,{emissive:0x3a1706,emissiveIntensity:.5})));
  childBox(bow,.095,.19,.090,0,0,.045,material(0x4b2820));
  const g=new T.BufferGeometry().setFromPoints([points[0],vec(0,0,-.20),points.at(-1)]);
  bowString=new T.Line(g,new T.LineBasicMaterial({color:0xffda9f}));
  bowString.frustumCulled=false;bow.add(bowString);bow.visible=false;
}

async function init(){
  const entries=await Promise.all(Object.entries(models).map(async([key,b64])=>[key,await loader.parseAsync(unpack(b64),'')]));
  const assets=Object.fromEntries(entries);
  for (const [key, tint] of Object.entries({floor:0x879baf,wall:0x8f9bb3,window:0x8f9bb3,column:0x91a2b5})) {
    const mats=new Set();
    assets[key].scene.traverse(n=>{if(n.isMesh){for(const m of [n.material].flat())mats.add(m);}});
    for(const m of mats)m.color?.multiply(new T.Color(tint));
  }
  function add(key,x,y,z,ry=0,s=1){
    const o=assets[key].scene.clone(true);o.position.set(x,y,z);o.rotation.y=ry;
    Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);
    root.add(o);return o;
  }
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)add('floor',i*4,-.052,j*4,((i-j+8)%4)*Math.PI/2);
  for(const x of [-4,0,4])add(x===0?'window':'wall',x,0,-5.75,0,[1,.83,.88]);
  for(const z of [-4,0,4])add(z===0?'window':'wall',-5.75,0,z,Math.PI/2,[1,.74,.9]);
  add('column',-5.38,0,-5.46,0,[.54,.79,.64]);
  add('column',5.5,0,-5.58,0,[.56,.86,.61]);
  add('column',-5.43,0,5.48,Math.PI/2,[.56,.76,.61]);
  add('banner',-3.7,.57,-5.54,0,.7);
  add('barrel',-4.34,0,-1.54,.32,.49);shadow(-4.34,-1.54,.64);
  add('barrel',-4.64,0,-2.29,.65,.44);shadow(-4.64,-2.29,.60);
  add('torch',-1.73,1.64,-5.3,0,.82);lamp(-1.73,2.08,-4.96);
  add('torch',4.0,1.64,-5.3,0,.82);lamp(4,2.08,-4.96);
  add('torch',-5.31,1.60,1.35,Math.PI/2,.82);lamp(-4.97,2.04,1.35);
  chest=add('chest',chestAt.x,.02,chestAt.z,0,.86);
  lid=chest.getObjectByName('chest_gold_lid');
  if(!lid)throw new Error('Tampa do baú indisponível');
  shadow(chestAt.x,chestAt.z,1.12);
  const glint=new T.PointLight(0xeab276,4.0,3.0,2);glint.position.set(chestAt.x,.95,chestAt.z+.78);root.add(glint);
  relic=new T.Mesh(new T.OctahedronGeometry(.22),material(0xffc579,{emissive:0xf59734,emissiveIntensity:.9,metalness:.35}));
  relic.position.copy(chestAt);relic.visible=false;root.add(relic);
  hero=assets.knight.scene;
  hero.traverse(n=>{if(n.isMesh&&(/Shield|Sword/.test(n.name)))n.visible=false;});
  sword=hero.getObjectByName('1H_Sword');
  shield=hero.getObjectByName('Rectangle_Shield');
  const bone=name=>hero.getObjectByName(name)||hero.getObjectByName(T.PropertyBinding.sanitizeNodeName(name));
  grip=bone('handslot.l');
  if(!sword||!shield||!grip)throw new Error('Equipamentos do cavaleiro indisponíveis');
  for(const [name,type] of Object.entries({hips:'hips',spine:'back','upperleg.l':'thigh','upperleg.r':'thigh','lowerleg.l':'shin','lowerleg.r':'shin','foot.l':'foot','foot.r':'foot'})){
    const b=bone(name);if(b)poses.push({b,type,p:b.position.clone(),q:b.quaternion.clone()});
  }
  hero.scale.setScalar(1.25);
  actor.add(hero);
  mixer=new T.AnimationMixer(hero);
  for(const clip of assets.knight.animations)motions[clip.name]=mixer.clipAction(clip);
  if(!motions.Idle||!motions.Walking_A||!motions.Interact)throw new Error('Animações do cavaleiro indisponíveis');
  buildArena();buildBow();
  world=makeWorld({root,add,mat:material,lamp,onStatus:say,onDamage:receive,onProgress:updateCampaign});
  reset();actorShadow.position.set(home.x,.074,home.z);
  stage.dataset.ready='true';boot.hidden=true;
  for(const b of document.querySelectorAll('button'))b.disabled=false;
}
init().catch(err=>{boot.textContent='Não foi possível carregar a cripta 3D neste navegador.';console.error(err);});
