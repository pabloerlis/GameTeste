import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
const root=dirname(fileURLToPath(import.meta.url));
const abs=f=>resolve(root,f);
const output=resolve(process.argv[2]||abs('../dist/fronteira-do-vigia.html'));
const models=await readFile(abs('models.js.gz')).then(gunzipSync);
const result=await build({entryPoints:[abs('scene.js')],bundle:true,format:'iife',minify:true,legalComments:'inline',write:false,plugins:[{
  name:'packed-kaykit',
  setup(api){api.onResolve({filter:/^\.\/models\.js$/},()=>({path:'models.js',namespace:'packed'}));api.onLoad({filter:/.*/,namespace:'packed'},()=>({contents:models,loader:'js'}));}
}]});
const script=result.outputFiles[0].text.replace(/<\/script/gi,m=>'<\\/'+m.slice(2));
const [shell,credits,license]=await Promise.all(['shell.html','CREDITOS.txt','node_modules/three/LICENSE'].map(p=>readFile(abs(p),'utf8')));
await mkdir(dirname(output),{recursive:true});
await writeFile(output,shell.replace('<!-- BUNDLED_SCRIPT -->',()=> '<!--\n'+(credits+'\n'+license).replaceAll('--','- -')+'\n-->\n<script>'+script+'</script>'));
console.log('Fronteira do Vigia · HTML offline gerado:',output);
