import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash,randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {analisarVincos} from '../PROGRAMA/web/vincos.js';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),here=path.dirname(fileURLToPath(import.meta.url)),vendor=path.join(here,'cain-r24');
const G=require('./cain-r24/R17/motores/grafo_aprendizado.js');
const angles=[-30,0,30,60],goal=3,known=[0,30,0,30];
const hash=x=>createHash('sha256').update(x).digest('hex');
function verifyVendor(){
 for(const [file,h] of Object.entries(JSON.parse(fs.readFileSync(path.join(vendor,'MANIFEST.json'),'utf8')))){
  if(!path.resolve(vendor,file).startsWith(path.resolve(vendor)+path.sep)||hash(fs.readFileSync(path.join(vendor,file)))!==h)throw Error('invalid vendor');
 }
}
export function paper(angles1){
 if(!Array.isArray(angles1)||angles1.length!==4||angles1.some(x=>!angles.includes(x)))throw Error('fixed paper craft only');
 let x=0,z=0;const vertices=[[0,0,0],[0,40,0]],faces=[];
 for(const [i,a] of angles1.entries()){const rad=a*Math.PI/180;x+=30*Math.cos(rad);z+=30*Math.sin(rad);vertices.push([x,0,z],[x,40,z]);const j=i*2;faces.push([j,j+2,j+1],[j+1,j+2,j+3]);}
 const report=analisarVincos({vertices,faces},{minGraus:20});
 if(report.invalidas.length||report.ambiguas.length||report.vincos.length!==goal||report.validacao_fisica!==false)throw Error('paper crease criterion');
 for(let i=2;i<vertices.length;i+=2)if(Math.abs(Math.hypot(vertices[i][0]-vertices[i-2][0],vertices[i][2]-vertices[i-2][2])-30)>1e-8)throw Error('length');
 return {angles:angles1,vertices,faces,folds:report.vincos.map(v=>v.angulo_graus),surface:4800,simulation:true};
}
function load(folder){const file=path.join(folder,'paper-cain-memory.json');return fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{proposals:{},feedback:{}};}
function save(folder,m){fs.mkdirSync(folder,{recursive:true});const file=path.join(folder,'paper-cain-memory.json'),tmp=file+'.'+randomUUID();fs.writeFileSync(tmp,JSON.stringify(m));fs.renameSync(tmp,file);}
function graph(m){const g=new G('paper-r24',{tarefa:'paper-craft-preferences',armazenamento:null});for(const [id,ok] of Object.entries(m.feedback)){const v=m.proposals[id];if(v) v.forEach((a,i)=>g.registrar('panel'+i,'angle_'+a,'panel'+(i+1),ok,1,null,id+'-'+i));}return g;}
export function generate(folder,n=3){
 if(!Number.isInteger(n)||n<1||n>3)throw Error('count');
 const out=[{source:'known',...paper(known)}];if(n===1)return out;
 verifyVendor();const m=load(folder),g=graph(m),scores={};for(const a of g.arestas())scores[a.acao]=(scores[a.acao]||0)+a.acertos-a.erros;
 const actions=[],mapping={};
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<(i?4:1);k++){if(i && j===k)continue;const id='fold_'+i+'_'+j+'_'+k;mapping[id]=[i,j,k];actions.push({id,role:'angle_'+angles[j],requires:[[0,i,i],...(i?[[i,k+1,k+1]]:[])],delta:[[0,1]],assign:[[i+1,j+1]]});}
 actions.sort((a,b)=>(scores[b.role]||0)-(scores[a.role]||0));
 const req={version:3,goal:'plan',id:'paper-'+randomUUID().slice(0,16),context:{domain:'paper_craft',initial:[0,0,0,0,0],limits:[4,4,4,4,4],target:[[0,4,4]],actions,horizon:4},constraints:{budget:1200,alternatives:8}};
 const run=spawnSync(process.execPath,[path.join(vendor,'bridge-r24.cjs')],{input:JSON.stringify({action:'request',request:req,memory:{}}),encoding:'utf8',timeout:8000,windowsHide:true});
 if(run.status!==0)return out;
 let result;try{result=JSON.parse(run.stdout);}catch{return out;}
 if(!result.ok||result.result.version!==3||result.result.used>1200)return out;
 const used=new Set([JSON.stringify(known)]);
 for(const a of result.result.alternatives||[]){let st=[0,0,0,0,0],list=[],roles=[];
  for(const id of a.path||[]){const v=mapping[id];if(!v||v[0]!==st[0]||(v[0]&&st[v[0]]!==v[2]+1))break;const [i,j]=v;st[0]++;st[i+1]=j+1;list.push(angles[j]);roles.push('angle_'+angles[j]);}
  if(st[0]!==4||JSON.stringify(st)!==JSON.stringify(a.state)||JSON.stringify(roles)!==JSON.stringify(a.roles)||used.has(JSON.stringify(list)))continue;
  try{const shape=paper(list),id=randomUUID();used.add(JSON.stringify(list));m.proposals[id]=list;out.push({source:'CAIN R24',id,...shape,graphEvents:g.estatisticas().eventos});}catch{continue;}
  if(out.length>=n)break;
 }
 if(out.length>1)save(folder,m);
 return out;
}
export function feedback(folder,id,ok){
 const m=load(folder);if(typeof ok!=='boolean'||!Object.hasOwn(m.proposals,id)||Object.hasOwn(m.feedback,id))throw Error('invalid/duplicate preference');
 paper(m.proposals[id]);m.feedback[id]=ok;save(folder,m);return true;
}
