// Faixas de candidatos por coluna: não equivalem a folhas físicas.
export function investigarCamadas(resultado,{lado,altura,passo,eixo=2}={}){
 if(resultado?.validacao_fisica!==false||!Array.isArray(resultado.fatos)||resultado.fatos.length||!Array.isArray(resultado.pontos)||resultado.pontos.length>100000||![lado,altura,passo].every(x=>Number.isFinite(x)&&x>0)||![0,1,2].includes(eixo))throw RangeError('Volume inválido');
 const sizes=[lado,lado,altura],ns=sizes.map(s=>Math.ceil(s/passo)),ds=sizes.map((s,i)=>s/ns[i]);
 if(ns.reduce((a,b)=>a*b,1)>100000||ds.some(d=>!Number.isFinite(d)||d<=0))throw RangeError('Grade inválida');
 const [u,v]=[0,1,2].filter(i=>i!==eixo),cols=new Map(),seen=new Set();
 for(const t of resultado.pontos){
 if(!Array.isArray(t?.p)||t.p.length!==3||!t.p.every(Number.isFinite)||!['hipotese','desconhecido'].includes(t.estado))throw RangeError('Voxel inválido');
 const k=t.p.map((x,i)=>Math.round((x+sizes[i]/2)/ds[i]-.5));
 if(k.some((x,i)=>x<0||x>=ns[i]||Math.abs(t.p[i]-(-sizes[i]/2+(x+.5)*ds[i]))>ds[i]*1e-6))throw RangeError('Voxel fora da grade');
 const id=k.join(',');if(seen.has(id))throw RangeError('Voxel duplicado');seen.add(id);
 if(t.estado!=='hipotese'||t.geometria_3d!==true)continue;
 const key=k[u]+','+k[v];if(!cols.has(key))cols.set(key,[]);cols.get(key).push(k[eixo]);
 }
 const colunas=[...cols].map(([id,ks])=>{ks.sort((a,b)=>a-b);const faixas=[];for(const k of ks){const last=faixas.at(-1);if(last&&k===last.fim+1)last.fim=k;else faixas.push({inicio:k,fim:k});}
 return {id,faixas:faixas.map(a=>({inicio_mm:-sizes[eixo]/2+(a.inicio+.5)*ds[eixo],fim_mm:-sizes[eixo]/2+(a.fim+.5)*ds[eixo],amostras:a.fim-a.inicio+1})),estado:faixas.length>1?'multiplas_faixas_candidatas':'faixa_candidata',intervalos:'desconhecido'};
 });
 return {eixo,passo_mm:ds,colunas,colunas_multifaixa:colunas.filter(c=>c.faixas.length>1).length,camadas_fisicas:null,espessura_mm:null,cobertura_superficie:null,validacao_fisica:false,fatos:[]};
}
