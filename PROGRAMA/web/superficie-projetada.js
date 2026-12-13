import {auditarMalha} from './qualidade-geometrica.js';
// Reconstrução experimental por coluna em eixo escolhido explicitamente.
// Uma coluna com múltiplos candidatos é ambígua: não selecionar camada por conveniência.
export function superficieProjetada(resultado,{lado,altura,passo,eixo=2,maxInclinacao=60,divisoes=1}={}){
 if(resultado?.validacao_fisica!==false||!Array.isArray(resultado.fatos)||resultado.fatos.length||!Array.isArray(resultado.pontos)||resultado.pontos.length>100000||![1,2,3,4].includes(divisoes)||![lado,altura,passo].every(x=>Number.isFinite(x)&&x>0)||![0,1,2].includes(eixo)||!Number.isFinite(maxInclinacao)||maxInclinacao<=0||maxInclinacao>=90)throw RangeError('Configuração inválida');
 const sizes=[lado,lado,altura],ns=sizes.map(s=>Math.ceil(s/passo)*divisoes),ds=sizes.map((s,i)=>s/ns[i]);
 if(ns.reduce((a,b)=>a*b,1)>6400000||ds.some(d=>!Number.isFinite(d)||d<=0))throw RangeError('Grade excessiva');
 const [u,v]=[0,1,2].filter(i=>i!==eixo),cols=new Map(),seen=new Set(),vertices=[],faces=[];
 for(const t of resultado.pontos){
 if(!Array.isArray(t?.p)||t.p.length!==3||!t.p.every(Number.isFinite)||!['hipotese','desconhecido'].includes(t.estado))throw RangeError('Voxel inválido');
 const k=t.p.map((x,i)=>Math.round((x+sizes[i]/2)/ds[i]-.5));
 if(k.some((x,i)=>x<0||x>=ns[i]||Math.abs(t.p[i]-(-sizes[i]/2+(x+.5)*ds[i]))>ds[i]*1e-6))throw RangeError('Voxel fora da grade');
 const id=k.join(',');if(seen.has(id))throw RangeError('Voxel duplicado');seen.add(id);
 if(t.estado!=='hipotese'||t.geometria_3d!==true)continue;
 const key=k[u]+','+k[v];if(!cols.has(key))cols.set(key,[]);cols.get(key).push({k,p:[...t.p]});
 }
 const unique=new Map(),ambiguas=[];for(const [key,ls] of cols){if(ls.length!==1){ambiguas.push(key);continue;}unique.set(key,vertices.length);vertices.push(ls[0].p);}
 const slope=Math.tan(maxInclinacao*Math.PI/180);let rejeitadas=0;
 const ok=(a,b)=>{const p=vertices[a],q=vertices[b];return Math.abs(p[eixo]-q[eixo])<=slope*Math.hypot(p[u]-q[u],p[v]-q[v])+1e-10;};
 for(const key of unique.keys()){const [i,j]=key.split(',').map(Number);const ids=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(k=>unique.get(k.join(',')));
 if(ids.some(x=>x===undefined))continue;
 if(![[0,1],[1,2],[2,3],[3,0],[0,2]].every(([a,b])=>ok(ids[a],ids[b]))){rejeitadas++;continue;}
 faces.push([ids[0],ids[1],ids[2]],[ids[0],ids[2],ids[3]]);
 }
 return {vertices,faces,colunas_ambiguas:ambiguas,quadras_inclinacao_rejeitada:rejeitadas,vertices_sem_face:vertices.length-new Set(faces.flat()).size,auditoria:auditarMalha(vertices,faces),eixo,maxInclinacao,origem:resultado.origem,validacao_fisica:false,fatos:[],cobertura_superficie:null,estado:'malha_candidata_projetada',unidade:'mm'};
}
