// Fusão conservadora de volumes da mesma grade e aquisição, em frequências distintas.
// O apoio é concordância entre modelos, não probabilidade nem contagem de camadas.
export function fundirFrequencias(volumes,{id,minFrequencias=2}={}){
 if(typeof id!=='string'||!id.trim()||!Array.isArray(volumes)||volumes.length<2||volumes.length>32||!Number.isInteger(minFrequencias)||minFrequencias<2||minFrequencias>volumes.length)throw RangeError('Fusão inválida');
 const primeiro=volumes[0],origem=primeiro?.resultado?.origem,fs=new Set(),mapas=[];
 if(!['simulado','importado'].includes(origem))throw RangeError('Origem inválida');
 let total=0;
 for(const v of volumes){
 const x=v?.resultado;
 if(v?.id!==id||!Number.isFinite(v.hz)||v.hz<=0||fs.has(v.hz)||x?.origem!==origem||x.validacao_fisica!==false||!Array.isArray(x.fatos)||x.fatos.length||!Array.isArray(x.pontos)||x.pontos.length>100000)throw RangeError('Volume incompatível');
 fs.add(v.hz);total+=x.pontos.length;if(total>1000000)throw RangeError('Limite de fusão');
 const m=new Map();
 for(const p of x.pontos){
 if(!Array.isArray(p?.p)||p.p.length!==3||!p.p.every(Number.isFinite)||!['hipotese','desconhecido'].includes(p.estado))throw RangeError('Voxel inválido');
 const k=JSON.stringify(p.p);if(m.has(k))throw RangeError('Voxel duplicado');m.set(k,p);
 }
 mapas.push(m);
 }
 const base=mapas[0];
 if(mapas.some(m=>m.size!==base.size||[...base.keys()].some(k=>!m.has(k))))throw RangeError('Grades incompatíveis');
 const pontos=[...base].map(([k,p])=>{
 const apoio_hz=volumes.filter((v,i)=>{const q=mapas[i].get(k);return q.estado==='hipotese'&&q.geometria_3d===true;}).map(v=>v.hz);
 return {p:[...p.p],apoio_hz,estado:apoio_hz.length>=minFrequencias?'hipotese':'desconhecido',geometria_3d:apoio_hz.length>=minFrequencias};
 });
 return {id,origem,pontos,frequencias_hz:[...fs],minFrequencias,validacao_fisica:false,fatos:[],camadas:'desconhecido',cobertura_superficie:null,metodo:'concordancia_multifrequencia'};
}
