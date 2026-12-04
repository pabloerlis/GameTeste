import * as T from 'three';
export const LIMIT=19, START={x:-2.3,z:2.4}, RADIUS=.29;
export const SITES={
  grove:{x:13.0,z:2.0,name:'Bosque das Brasas',rune:'Brasa'},
  tower:{x:2,z:13.2,name:'Torre Partida',rune:'Pedra'},
  crypt:{x:-12.10,z:11.25,name:'Galeria Afundada',rune:'Eco'},
  gate:{x:-10.6,z:-12.3,name:'Portão do Véu'},
};
const PATHS=[
  [[5.4,2.7],[8.0,3.0],[10.1,4.4],[13.0,2.0]],
  [[2.5,5.5],[3.0,8.0],[2.0,10.9],[2.0,13.2]],
  [[-1.5,5.5],[-4,8],[-7.0,11.2],[-10.8,11.25],[-12.1,11.25]],
  [[5.4,3.3],[7.3,2.0],[8.0,-1.5],[7.6,-7.8],[3.4,-9.3],[-3.8,-9.3],[-7.8,-10.9],[-10.6,-12.3]],
  [[-5,6.6],[-7,5],[-8.5,0],[-8.3,-4.2],[-9,-8.2],[-10.6,-12.3]],
  [[2,10.9],[-2,11.4],[-6.7,11.2]],
  [[4.8,5.25],[7.0,5.9],[9.9,4.6]],
];
const allSegments=PATHS.flatMap(a=>a.slice(1).map((p,i)=>[a[i],p]));
function segmentDist(x,z,[a,b]){
  const dx=b[0]-a[0], dz=b[1]-a[1],u=T.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
  return Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz);
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const near=(a,b,r)=>dist(a,b)<=r;
const key='fronteira-vigia-v1';
function saveLoad(){
  try{const v=JSON.parse(localStorage.getItem(key)||'null');if(v&&v.v===1){
    const seals=(Array.isArray(v.seals)?v.seals:[]).filter(n=>['grove','tower','crypt'].includes(n));
    return {v:1,seals:[...new Set(seals)],won:!!v.won&&new Set(seals).size===3};
  }}catch{}
  return {v:1,seals:[],won:false};
}
export function makeWorld({root,add,mat,lamp,onStatus,onDamage,onProgress}){
  let seed=28031939;
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const v=(x,y,z)=>new T.Vector3(x,y,z), color=(c)=>new T.Color(c);
  const m=(c)=>mat(c);
  const basalt=m(0x283545), slab=m(0x4f5758), moss=m(0x485846), mortar=m(0x252c32), copper=m(0x6e5c39);
  const wood=m(0x4a372b), glyphMat=mat(0xd8a565,{emissive:0xb96c28,emissiveIntensity:.76});
  const glacial=mat(0x8acbea,{emissive:0x479fc8,emissiveIntensity:1.6});
  const runeColors={grove:0xff9344,tower:0xeecd87,crypt:0x73d6dd};
  const colliders=[], tunnelRoofs=[], crystals={}, sparks=[];
  const archDoors=[], interactiveMeshes=[];
  const state=saveLoad();
  const world=new T.Group();root.add(world);
  function mesh(geo,material,x,y,z,parent=world){
    const o=new T.Mesh(geo,material);o.position.set(x,y,z);parent.add(o);return o;
  }
  const boxG=new T.BoxGeometry(1,1,1);
  function box(w,h,d,x,y,z,material,parent=world){
    const o=mesh(boxG,material,x,y,z,parent);o.scale.set(w,h,d);return o;
  }
  function wall(w,d,x,z,h=1.35,material=basalt){
    const b=box(w,h,d,x,h*.5,z,material);
    box(w+.12,.15,d+.10,x,h+.045,z,moss);
    colliders.push({type:'wall',x,z,w:w/2+RADIUS,d:d/2+RADIUS,h});
    return b;
  }
  function tileTest(x,z){
    return !(Math.abs(x)<6.05&&Math.abs(z)<6.05);
  }
  const terrain=new T.InstancedMesh(new T.PlaneGeometry(1.015,1.015),new T.MeshStandardMaterial({roughness:.98}),1444);
  terrain.receiveShadow=false;
  let count=0;
  const dummy=new T.Object3D(), grass=[0x3b4940,0x3e4c42,0x414e42,0x475449,0x465247], pathColors=[0x53554c,0x535149,0x595a51,0x4c4e46];
  for(let z=-19;z<19;z++)for(let x=-19;x<19;x++){
    const a=x+.5,b=z+.5;
    if(!tileTest(a,b))continue;
    const d=Math.min(...allSegments.map(s=>segmentDist(a,b,s)))+.26*(rand()-.5);
    const palette=d<1.0?pathColors:grass;
    dummy.position.set(a,.028,b);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.setScalar(1);dummy.updateMatrix();
    terrain.setMatrixAt(count,dummy.matrix);terrain.setColorAt(count,color(palette[Math.floor(rand()*palette.length)]));count++;
  }
  terrain.count=count;terrain.instanceMatrix.needsUpdate=true;world.add(terrain);
  box(38,.58,38,0,-.39,0,m(0x2b3332));
  box(38.23,.10,38.23,0,-.73,0,mortar);
  // Instanced pines, boulders, grasses, and fireflies keep the large map cheap to draw.
  const trunks=[], crowns=[], tops=[], stones=[], grassBits=[], fungi=[];
  for(let i=0;i<240;i++){
    const x=(rand()*37-18.5), z=(rand()*37-18.5), s=.59+rand()*.60;
    if(!tileTest(x,z)||Math.min(...allSegments.map(line=>segmentDist(x,z,line)))<2.0||Object.values(SITES).some(o=>dist({x,z},o)<3.9))continue;
    if(i%5===0){
      stones.push([x,.23*s,z,s*.42,s*.28,s*.45,rand()*3,0x5c6965]);
    }else{
      trunks.push([x,.52*s,z,s*.17,s*1.14,s*.17,0,0x514438]);
      crowns.push([x,1.43*s,z,s*.96,s*1.42,s*.93,rand()*3,[0x2d5146,0x385b4c,0x315652,0x435c48][i%4]]);
      tops.push([x,2.08*s,z,s*.71,s*1.18,s*.72,rand()*3,[0x365f54,0x466452,0x3c635a][i%3]]);
      if(i%2===0)colliders.push({type:'disk',x,z,r:.28+s*.1});
    }
  }
  for(let i=0;i<650;i++){
    const x=rand()*37.5-18.75,z=rand()*37.5-18.75,s=.4+rand()*.8;
    if(!tileTest(x,z)||Math.min(...allSegments.map(line=>segmentDist(x,z,line)))<.85)continue;
    grassBits.push([x,.13*s,z,.10*s,.27*s,.10*s,rand()*6.2,[0x627361,0x526655,0x5d755f,0x746d48][i%4]]);
    if(i%12===0)fungi.push([x,.11,z,.11,.11,.11,0,0xaa7551]);
  }
  function inst(geometry,base,rows){
    const o=new T.InstancedMesh(geometry,base,rows.length);
    for(let i=0;i<rows.length;i++){
      const [x,y,z,sx,sy,sz,a,c]=rows[i];dummy.position.set(x,y,z);
      dummy.rotation.set(0,a,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
      o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,color(c));
    }
    o.instanceMatrix.needsUpdate=true;world.add(o);
  }
  const neutral=m(0xffffff);
  inst(new T.CylinderGeometry(.5,.65,1,5),neutral,trunks);
  inst(new T.ConeGeometry(1,1,6),neutral,crowns);
  inst(new T.ConeGeometry(1,1,6),neutral,tops);
  inst(new T.DodecahedronGeometry(1,0),neutral,stones);
  inst(new T.ConeGeometry(.5,1,3),neutral,grassBits);
  inst(new T.OctahedronGeometry(1),neutral,fungi);
  function disk(x,z,r,col,opacity=.54){
    const o=mesh(new T.RingGeometry(r-.045,r,42),new T.MeshBasicMaterial({color:col,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}),x,.037,z);
    o.rotation.x=-Math.PI/2;return o;
  }
  function crystal(id,x,y,z){
    const c=runeColors[id],o=mesh(new T.OctahedronGeometry(.24),mat(c,{emissive:c,emissiveIntensity:.72}),x,y,z);
    crystals[id]={mesh:o,y};o.visible=!state.seals.includes(id);return o;
  }
  function pillar(x,z,h){
    box(.58,h,.59,x,h/2,z,basalt);box(.71,.18,.70,x,.10,z,mortar);box(.71,.14,.70,x,h-.05,z,slab);
  }
  function waymark(x,z,ry=0){
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;world.add(g);
    box(.18,1.30,.17,0,.67,0,wood,g);box(.68,.23,.12,.16,1.08,.02,slab,g);
    box(.32,.047,.010,.19,1.09,.085,glyphMat,g);
    return g;
  }
  for(const [x,z,r] of [[6.1,3.5,.4],[3.8,7.2,0],[-6.1,9.1,-.45],[7.3,-5,-.7],[-7,-7,0]])waymark(x,z,r);
  // Grove: a roaming ash guardian and a compact circle of broken pillars.
  for(const [x,z,h] of [[10.4,.2,1.7],[12.0,-1,1.25],[14.8,-.1,2.25],[15.8,2.7,1.13],[14.2,4.6,1.7],[11.8,4.6,.9]])pillar(x,z,h);
  disk(13,2,2.31,runeColors.grove,.32);
  const guardian=new T.Group();guardian.position.set(13,0,2);world.add(guardian);
  const ember=mat(0xe57a42,{emissive:0x8d2c0d,emissiveIntensity:.35});
  const armor=m(0x4d5150);
  box(.65,.78,.42,0,1.12,0,armor,guardian);
  box(.34,.36,.31,0,1.70,0,mortar,guardian);
  box(.24,.05,.014,0,1.75,.163,ember,guardian);
  box(.72,.13,.47,0,1.49,0,slab,guardian);box(.42,.12,.43,0,.71,0,wood,guardian);
  for(const s of [-1,1]){
    box(.22,.62,.21,s*.21,.37,0,armor,guardian);
    box(.26,.14,.36,s*.21,.10,.06,mortar,guardian);
    const arm=box(.20,.62,.21,s*.43,1.08,.00,armor,guardian);arm.rotation.z=s*-.20;
  }
  const blade=box(.15,.79,.08,-.49,.77,.31,slab,guardian);blade.rotation.x=.58;
  const threat=disk(13,2,1.85,0xf7a06d,0);
  const g={x:13,z:2,hp:4,wind:-1,cool:1,stun:0,homeX:13,homeZ:2};
  const fireBase=(()=>{ const o=new T.Group();o.position.set(7.0,0,5.9);world.add(o);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;box(.24,.13,.24,Math.sin(a)*.29,.08,Math.cos(a)*.29,slab,o);}return o;})();
  const fire=mesh(new T.OctahedronGeometry(.24),ember,0,.31,0,fireBase);fire.scale.y=1.4;lamp(7.0,.63,5.9);
  disk(7,5.9,.83,0xf4a65e,.44);

  // Tower: waist-high climbable pedestal; broken outer walls don't lock in the route.
  const tower={x:SITES.tower.x,z:SITES.tower.z,w:.9,d:.80,h:1.35};
  for(const [x,z,h] of [[-.5,12.3,1.2],[4.6,12.3,1.8],[4.4,15.0,2.6],[-.6,15.0,2.4],[2.0,16.15,1.8]])pillar(x,z,h);
  wall(2.38,.56,2,16.14,1.42);wall(.52,1.53,-.59,14.35,.97);wall(.52,1.66,4.50,14.22,1.10);
  const plinth=new T.Group();plinth.position.set(tower.x,0,tower.z);world.add(plinth);
  box(1.90,.24,1.73,0,.14,0,mortar,plinth);
  box(1.70,1.01,1.49,0,.66,0,basalt,plinth);
  box(1.81,.18,1.61,0,1.26,0,slab,plinth);
  for(const s of [-1,1])box(.40,.11,.055,s*.40,1.04,.78,copper,plinth);
  box(.29,.41,.055,0,.88,.79,glyphMat,plinth);
  crystal('grove',13,1.1,2).visible=false;
  crystal('tower',tower.x,1.83,tower.z);disk(tower.x,tower.z,1.48,runeColors.tower,.44);
  interactiveMeshes.push({type:'climb',object:plinth,point:tower});

  // Gallery: only the narrow mouth admits the character and only crouching.
  const tunnel={x:-11.49,z:11.25,w:.91,d:.79,h:1.52};
  for(const z of [10.10,12.40])wall(4.7,.61,-12.37,z,1.52);
  wall(.6,2.18,-14.40,11.25,1.58);
  const roofMat=mortar.clone(),trimMat=slab.clone();
  tunnelRoofs.push(box(2.37,.26,2.12,-11.42,1.50,11.25,roofMat));
  for(const z of [10.58,11.25,11.92])tunnelRoofs.push(box(2.44,.08,.54,-11.42,1.67,z,trimMat));
  for(const x of [-10.22,-12.58])tunnelRoofs.push(box(.14,.13,2.1,x,1.399,11.25,roofMat));
  for(let i=0;i<5;i++)box(.12,.041,.07,-9.56-i*.19,.059,11.25,glacial);
  const secretAt={x:-13.03,z:11.25};
  crystal('crypt',secretAt.x,.48,secretAt.z);disk(secretAt.x,secretAt.z,.58,runeColors.crypt,.56);
  add('barrel',-13.2,0,12.81,0,.47);
  lamp(-9.71,1.12,10.17);

  // Gate on the northern ridge. Its leaves spread when the three seals are used.
  const gate={...SITES.gate};
  wall(3.5,.63,gate.x-3.12,gate.z-.49,1.65);
  wall(3.5,.63,gate.x+3.12,gate.z-.49,1.65);
  for(const s of [-1,1]){
    const x=gate.x+s*1.26;pillar(x,gate.z-.48,2.46);
    box(.84,.26,.82,x,2.40,gate.z-.48,slab);
    const d=new T.Group();d.position.set(x,0,gate.z-.47);world.add(d);archDoors.push(d);
    box(1.22,2.06,.22,-s*.59,1.11,0,wood,d);
    for(const y of [.47,1.25,1.95])box(1.16,.08,.245,-s*.59,y,0,copper,d);
    lamp(x,.92,gate.z+.28);
  }
  box(2.86,.45,.76,gate.x,2.43,gate.z-.47,basalt);
  box(2.89,.17,.83,gate.x,2.72,gate.z-.47,slab);
  const lockRune=mesh(new T.OctahedronGeometry(.24),glacial,gate.x,2.43,gate.z+.035);
  disk(gate.x,gate.z+.59,1.02,0x7bc5e1,.55);
  // Fragments and warm/cold navigation accents.
  for(const [x,z,count] of [[-9,-4,7],[8,-9,8],[12,9,7],[-13,1,6],[-5,14,8],[1,-13,8]]){
    for(let i=0;i<count;i++){const a=rand()*Math.PI*2,r=.35+rand()*1.4;
      const o=box(.42+rand()*.45,.19+rand()*.33,.48,x+Math.sin(a)*r,.15,z+Math.cos(a)*r,i%3?basalt:moss);o.rotation.y=a;
    }
  }
  for(let i=0;i<18;i++){
    const s=i%3===0?SITES.grove:i%3===1?SITES.tower:SITES.crypt;
    const o=mesh(new T.OctahedronGeometry(.025),i%3===2?glacial:glyphMat,s.x+(rand()-.5)*5,1+rand(),s.z+(rand()-.5)*5);sparks.push({o,y:o.position.y,k:rand()*6});
  }
  const checkpoint={x:7,z:5.9};
  let spawn={...START}, time=0, zone='Refúgio da Cripta', localCue='', door=state.won?1:0;
  const xz=(x,z,o)=>Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d;
  const insideTower=(x,z)=>xz(x,z,{...tower,w:tower.w+.19,d:tower.d+.19});
  const under=(x,z)=>xz(x,z,tunnel);
  const targetAt=()=>g.hp>0&&!state.seals.includes('grove')?g:null;
  function blocked(x,z,y,crouch){
    if(Math.abs(x)>LIMIT-.21||Math.abs(z)>LIMIT-.21)return true;
    // The approved room has solid north/west walls and exits south/east.
    if((Math.abs(x+5.75)<.34&&Math.abs(z)<5.93)||(Math.abs(z+5.75)<.34&&Math.abs(x)<5.93))return true;
    if(insideTower(x,z)&&y<tower.h-.01)return true;
    if(under(x,z)&&(!crouch||y>.21))return true;
    if(!state.won&&Math.abs(x-gate.x)<1.28&&Math.abs(z-(gate.z-.47))<.32)return true;
    for(const c of colliders){if(c.type==='disk'?dist({x,z},c)<c.r:xz(x,z,c)&&y<c.h+.02)return true;}
    if(targetAt()&&dist({x,z},g)<.47)return true;
    return false;
  }
  function height(x,z){return insideTower(x,z)?tower.h:0;}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(state));}catch{}
    onProgress(state);
  }
  function obtain(id){
    if(state.seals.includes(id))return;
    state.seals.push(id);crystals[id].mesh.visible=false;save();
    onStatus('Selo de '+SITES[id].rune+' conquistado! '+(state.seals.length===3?'O Portão do Véu está pronto para abrir.':state.seals.length+' de 3 selos.'));
  }
  function attack(position,weapon,power=1){
    if(!targetAt()||(weapon==='espada'&&(dist(position,g)>1.95||position.y>.72)))return false;
    g.hp=Math.max(0,g.hp-power);g.stun=.25;g.wind=-1;g.cool=.75;
    if(!g.hp){guardian.visible=false;threat.visible=false;obtain('grove');}
    else onStatus('Guardião de Cinzas atingido. Vida: '+g.hp+' / 4.');
    return true;
  }
  function interact(p){
    if(near(p,gate,1.63)){
      if(state.won){onStatus('O Véu está aberto. Você pode continuar explorando.');return true;}
      if(state.seals.length!==3){onStatus('O Portão do Véu precisa dos três selos. Você tem '+state.seals.length+'.');return true;}
      state.won=true;save();onStatus('Portão aberto! Você libertou a Fronteira do Vigia.');return true;
    }
    if(near(p,checkpoint,1.28)){spawn={...checkpoint};onStatus('Fogueira acesa. Vida recuperada e novo ponto de retorno.');return 'rest';}
    return false;
  }
  function update(dt,p,crouch,defense){
    time+=dt;
    const active=targetAt();
    if(active){
      const d=dist(p,g);
      if(d<6.6&&p.y<1.4){
        const a=Math.atan2(p.x-g.x,p.z-g.z);
        guardian.rotation.y=a;
        if(d>1.51&&g.wind<0&&g.stun<=0){g.x+=Math.sin(a)*dt*1.48;g.z+=Math.cos(a)*dt*1.48;}
        g.cool=Math.max(0,g.cool-dt);
        if(d<2.03&&g.wind<0&&g.cool===0){g.wind=.93;onStatus('O Guardião de Cinzas vai atacar! Defenda ou esquive.');}
      }else if(g.wind<0){
        const a=Math.sin(time*.41)*1.64, b=Math.cos(time*.41)*.88;
        g.x=T.MathUtils.lerp(g.x,g.homeX+a,dt*.72);g.z=T.MathUtils.lerp(g.z,g.homeZ+b,dt*.72);
      }
      g.stun=Math.max(0,g.stun-dt);
      if(g.wind>=0){
        g.wind-=dt;
        if(g.wind<=0){g.wind=-1;g.cool=1.55;if(d<2.04&&p.y<.65)onDamage(defense(),g);}
      }
      guardian.position.set(g.x,Math.sin(time*7)*((d>1.51&&d<6.6)?.045:.012),g.z);
      guardian.rotation.z=g.stun>0?.115:0;
      blade.rotation.x=g.wind>=0?-1.08:.58;
      threat.position.set(g.x,.04,g.z);threat.material.opacity=g.wind>=0?.50+Math.sin(time*24)*.24:0;
    }else{guardian.visible=false;threat.visible=false;}
    if(insideTower(p.x,p.z)&&p.y>=1.30)obtain('tower');
    if(near(p,secretAt,.47))obtain('crypt');
    let nextZone='Charneca Lunar';
    if(Math.abs(p.x)<6.1&&Math.abs(p.z)<6.1)nextZone='Refúgio da Cripta';
    for(const [id,o] of Object.entries(SITES))if(near(p,o,id==='gate'?5.4:5.9))nextZone=o.name;
    if(nextZone!==zone){zone=nextZone;document.getElementById('region').textContent=zone;}
    const cue=near(p,gate,1.65)?'Portão: Usar':near(p,checkpoint,1.22)?'Fogueira: Usar':near(p,tower,2.02)&&p.y<.3?'Torre: Usar / subir':near(p,{x:-9.7,z:11.25},1.33)?'Galeria: agache para entrar':'';
    if(cue!==localCue){localCue=cue;document.getElementById('cue').textContent=cue;}
    for(const r of tunnelRoofs){const a=near(p,tunnel,2.2)&&crouch;r.material.transparent=a;r.material.opacity=a?.25:1;r.material.depthWrite=!a;}
    for(const [id,c] of Object.entries(crystals)){c.mesh.rotation.y=time*1.65;c.mesh.position.y=c.y+.07*Math.sin(time*3+id.length);}
    for(const s of sparks){s.o.position.y=s.y+Math.sin(time+s.k)*.24;s.o.rotation.y=time*.7;}
    fire.scale.y=1.37+.19*Math.sin(time*12);fire.rotation.y=time;
    door+=((state.won?1:0)-door)*(1-Math.exp(-5*dt));
    archDoors.forEach((obj,i)=>obj.rotation.y=(i===0?-1:1)*door*1.25);
    lockRune.rotation.y=time;lockRune.visible=!state.won;
    updateMap(p,zone,g.hp,state);
  }
  function reset(){
    state.seals=[];state.won=false;spawn={...START};guardian.visible=true;threat.visible=true;
    Object.assign(g,{x:g.homeX,z:g.homeZ,hp:4,wind:-1,cool:1,stun:0});for(const [id,c] of Object.entries(crystals))c.mesh.visible=id!=='grove';
    door=0;save();
  }
  const stage=document.getElementById('stage');
  const map=document.getElementById('map');
  const mapCtx=map.getContext('2d');
  const blank=document.createElement('canvas');blank.width=blank.height=190;
  const c=blank.getContext('2d'), N=190, coord=(x)=>(x/LIMIT+1)*N/2;
  c.fillStyle='#141e24';c.fillRect(0,0,N,N);
  c.fillStyle='#31433c';const delta=6*5;c.fillRect(95-delta,95-delta,2*delta,2*delta);
  c.strokeStyle='#69705f';c.lineWidth=1.7;c.lineJoin='round';
  for(const line of PATHS){c.beginPath();line.forEach(([x,z],i)=>i?c.lineTo(coord(x),coord(z)):c.moveTo(coord(x),coord(z)));c.stroke();}
  let lastMap=0;
  function updateMap(p,zone,health,state){
    stage.dataset.region=zone;stage.dataset.groveHP=String(health);
    stage.dataset.guardianX=g.x.toFixed(3);stage.dataset.guardianZ=g.z.toFixed(3);
    if(time-lastMap<.06)return;lastMap=time;
    mapCtx.drawImage(blank,0,0);
    for(const [id,s] of Object.entries(SITES)){
      mapCtx.fillStyle=id==='gate'?'#9bcced':state.seals.includes(id)?'#8ca897':'#f0be73';
      mapCtx.beginPath();mapCtx.arc(coord(s.x),coord(s.z),4.3,0,Math.PI*2);mapCtx.fill();
      mapCtx.fillStyle='#dfe7e5';mapCtx.font='bold 10px system-ui';
      mapCtx.fillText(({grove:'B',tower:'T',crypt:'G',gate:'P'})[id],coord(s.x)+6,coord(s.z)+3);
    }
    mapCtx.fillStyle='#fff2cb';mapCtx.beginPath();mapCtx.arc(coord(p.x),coord(p.z),3.5,0,Math.PI*2);mapCtx.fill();
  }
  return {blocked,height,under,attack,interact,update,reset,save, state, targetAt,climbSite:p=>near(p,tower,2.01)&&p.y<.3?tower:null,getSpawn:()=>spawn,interactiveMeshes};
}
