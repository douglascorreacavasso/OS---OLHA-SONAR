import * as v from '../PROGRAMA/web/volume.js';
import * as m from '../PROGRAMA/web/multistatico.js';
export function bateria(v,m,n=100000){
 let seed=123456789;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};const totais=Array(5).fill(0);
 const planos=[v.planejar({quantidade:4}),v.planejar({quantidade:6})];
 for(let i=0;i<n;i++){const p=planos[i%2],a=[rand()*80-40,rand()*80-40,rand()*80-40],k=i%5;let ok=false;
 if(k===0){const l=p.matriz.filter(c=>c.tx!==c.rx).map(c=>({tx:c.tx,rx:c.rx,origem:'importado',ecos:[Math.hypot(...c.a.map((x,j)=>x-c.b[j]))/(1000*m.velocidade(p.temperatura))]}));const x=v.avaliar(p,l,[a]);ok=x.pontos[0].apoio===0&&x.ecos_descartados_direto_ou_impossivel===l.length;}
 if(k===1){const x=v.avaliar(p,v.simularAlvos(p,[a]),[a],{tolerancia_s:1e-9});ok=x.pontos[0].estado==='hipotese'&&x.fatos.length===0&&x.cobertura_superficie===null;}
 if(k===2){const l=v.simularAlvos(p,[a]).filter(c=>!['L','O'].includes(c.tx)&&!['L','O'].includes(c.rx));const x=v.avaliar(p,l,[a]);ok=x.ambiguidade_altura&&!x.pontos[0].geometria_3d;}
 if(k===3){const x=v.avaliar(p,[],[a]);ok=x.pontos[0].estado==='desconhecido'&&x.ambiguidade_altura;}
 if(k===4){const l=v.simularAlvos(p,[a]);try{v.avaliar(p,[l[0],l[0]],[a]);}catch(e){ok=e instanceof RangeError;}}
 if(!ok)throw Error('Falha ciclo '+i+' bancada '+k);totais[k]++;
 }return totais;
}
console.log(bateria(v,m));
