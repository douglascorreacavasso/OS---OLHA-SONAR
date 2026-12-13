import {avaliar} from './volume.js';
// Refinamento local de hipóteses, sem transformar ausência de eco em espaço vazio.
export function refinarVolume(plano,leituras,base,{passo,divisoes=2,maxPontos=50000,opcoes={}}={}){
 if(base?.validacao_fisica!==false||!Array.isArray(base.fatos)||base.fatos.length||!Array.isArray(base.pontos)||base.pontos.length>100000||!Number.isFinite(passo)||passo<=0||![2,3,4].includes(divisoes)||!Number.isInteger(maxPontos)||maxPontos<1||maxPontos>100000)throw RangeError('Refinamento inválido');
 const sizes=[plano.lado,plano.lado,plano.altura],ns=sizes.map(s=>Math.ceil(s/passo)),ds=sizes.map((s,i)=>s/ns[i]);
 if(ns.reduce((a,b)=>a*b,1)>100000||ds.some(d=>!Number.isFinite(d)||d<=0))throw RangeError('Grade inválida');
 const seen=new Set(),voxels=[],pais=[];
 let elegiveis=0;
 for(const p of base.pontos){
 if(!Array.isArray(p?.p)||p.p.length!==3||!p.p.every(Number.isFinite)||!['hipotese','desconhecido'].includes(p.estado))throw RangeError('Voxel inválido');
 const k=p.p.map((x,i)=>Math.round((x+sizes[i]/2)/ds[i]-.5));
 if(k.some((x,i)=>x<0||x>=ns[i]||Math.abs(p.p[i]-(-sizes[i]/2+(x+.5)*ds[i]))>ds[i]*1e-6))throw RangeError('Voxel fora da grade');
 const id=k.join(',');if(seen.has(id))throw RangeError('Voxel duplicado');seen.add(id);
 if(p.estado!=='hipotese')continue;elegiveis++;
 if(voxels.length+divisoes**3>maxPontos)continue;
 for(let a=0;a<divisoes;a++)for(let b=0;b<divisoes;b++)for(let c=0;c<divisoes;c++){const offset=[a,b,c];voxels.push(k.map((x,i)=>-sizes[i]/2+(x+(offset[i]+.5)/divisoes)*ds[i]));pais.push(id);}
 }
 const resultado=avaliar(plano,leituras,voxels,opcoes);
 return {...resultado,pontos:resultado.pontos.map((p,i)=>({...p,pai:pais[i]})),refinamento:{divisoes,passo_mm:ds.map(d=>d/divisoes),pais_elegiveis:elegiveis,pais_processados:voxels.length/divisoes**3,limitado:elegiveis>voxels.length/divisoes**3,regioes_nao_refinadas:'desconhecido'},validacao_fisica:false};
}
