import {bancada,canais,tempo,limites,velocidade} from './multistatico.js';
// Banco de provas multistático: evidência por trajetória, não por contagem de ecos.
export function planejar({lado=100,altura=100,quantidade=6,frequencias=[40000],banda=10000,temperatura=20}={}){
 if(![4,6].includes(quantidade)||!Array.isArray(frequencias)||!frequencias.length||frequencias.length>32||new Set(frequencias).size!==frequencias.length)throw RangeError('Configuração inválida');
 const sensores=bancada(lado,altura).slice(0,quantidade),matriz=canais(sensores);
 return {lado,altura,sensores,matriz,temperatura,frequencias:frequencias.map(f=>({hz:f,...limites(f,banda,temperatura)})),modo:'planejamento',homologado:false};
}
export function grade({lado=100,altura=100,passo=5}={}){
 if(![lado,altura,passo].every(x=>Number.isFinite(x)&&x>0))throw RangeError('Grade inválida');
 const nx=Math.ceil(lado/passo),nz=Math.ceil(altura/passo);
 if(nx*nx*nz>100000)throw RangeError('Grade excede 100000 células');
 const out=[];for(let i=0;i<nx;i++)for(let j=0;j<nx;j++)for(let k=0;k<nz;k++)out.push([-lado/2+(i+.5)*lado/nx,-lado/2+(j+.5)*lado/nx,-altura/2+(k+.5)*altura/nz]);
 return out;
}
export function simularAlvos(plano,alvos){
 if(!Array.isArray(alvos)||alvos.length>64||alvos.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw RangeError('Alvos inválidos');
 return plano.matriz.map(c=>({tx:c.tx,rx:c.rx,ecos:alvos.map(p=>tempo(c,p,plano.temperatura)).filter(t=>t>0).sort((a,b)=>a-b),origem:'simulado'}));
}
export function avaliar(plano,leituras,voxels,{tolerancia_s=2e-6,minTrajetorias=3}={}){
 if(!Array.isArray(leituras)||!Array.isArray(voxels)||voxels.length>100000||!Number.isFinite(tolerancia_s)||tolerancia_s<=0||!Number.isInteger(minTrajetorias)||minTrajetorias<2)throw RangeError('Parâmetros inválidos');
 const matriz=new Map(plano.matriz.map(c=>[JSON.stringify([c.tx,c.rx]),c])),vistos=new Set(),grupos=new Map();
 let ecosTotal=0;
 for(const l of leituras){
 if(!l||typeof l!=='object')throw RangeError('Leitura inválida');
 const id=JSON.stringify([l.tx,l.rx]),c=matriz.get(id);
 if(!c||vistos.has(id)||!Array.isArray(l.ecos)||l.ecos.length>128||l.ecos.some(v=>!Number.isFinite(v)||v<=0)||!['simulado','importado'].includes(l.origem))throw RangeError('Leitura inválida');
 vistos.add(id);ecosTotal+=l.ecos.length;
 const par=JSON.stringify([l.tx,l.rx].sort());if(!grupos.has(par))grupos.set(par,[]);grupos.get(par).push({c,ecos:l.ecos});
 }
 if(new Set(leituras.map(l=>l.origem)).size>1||voxels.length*(ecosTotal+leituras.length)>20000000)throw RangeError('Mistura de origem ou limite de operações');
 if(voxels.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw RangeError('Voxel inválido');
 const sensoresAtivos=new Set([...grupos.values()].flatMap(ls=>ls.filter(l=>l.ecos.length).flatMap(l=>[l.c.tx,l.c.rx])));
 const ativos=plano.sensores.filter(s=>sensoresAtivos.has(s.id));
 const pontos=voxels.map(p=>{
 let apoio=0;const emissores=new Set();
 for(const ls of grupos.values()){if(ls.some(({c,ecos})=>{const esperado=tempo(c,p,plano.temperatura);return ecos.some(e=>Math.abs(e-esperado)<=tolerancia_s);})){apoio++;emissores.add(ls[0].c.tx);emissores.add(ls[0].c.rx);}}
 return {p:[...p],apoio,participantes:emissores.size,estado:apoio>=minTrajetorias&&emissores.size>=3?'hipotese':'desconhecido'};
 });
 return {origem:leituras[0]?.origem??'sem_dados',validacao_fisica:false,fatos:[],pontos,canaisRecebidos:vistos.size,trajetorias:grupos.size,cobertura_superficie:null,ambiguidade_altura:ativos.length<4||ativos.every(s=>s.p[2]===ativos[0].p[2]),sensores_com_eco:ativos.map(s=>s.id),camadas:'desconhecido'};
}
export function registrarEtapa(historico,{id,resultado,nota=''}){
 if(!Array.isArray(historico)||historico.length>=1000||typeof id!=='string'||!id.trim()||historico.some(e=>e.id===id)||resultado?.validacao_fisica!==false||!Array.isArray(resultado.fatos)||resultado.fatos.length!==0||typeof nota!=='string'||nota.length>2000)throw RangeError('Etapa inválida');
 return [...historico,{id,anterior:historico.at(-1)?.id??null,nota,resultado:JSON.parse(JSON.stringify(resultado)),estado:'hipotese_historica'}];
}
