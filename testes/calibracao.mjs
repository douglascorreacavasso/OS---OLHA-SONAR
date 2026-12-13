export function verificar(m){
 let total=0;const falhas=[];const check=(n,c)=>{total++;if(!c)falhas.push(n)};
 const throws=f=>{try{f();return false}catch(e){return e instanceof RangeError}};
 const gen=(refs,g,o)=>refs.flatMap(referencia_mm=>[-1,0,0,1,100].map(e=>({referencia_mm,medido_mm:referencia_mm*g+o+e})));
 const treino=gen([200,500,800],1.03,18),p=m.ajustarDistancia(treino);
 check('ganho',Math.abs(p.ganho-1.03)<1e-12);check('offset',Math.abs(p.offset_mm-18)<1e-9);
 check('sem eco',m.corrigirDistancia(-1,p)===null);
 check('correção',Math.abs(m.corrigirDistancia(430,p)-400)<1e-9);
 check('negativa corrigida',m.corrigirDistancia(0,p)===null);
 check('amostra inválida',throws(()=>m.ajustarDistancia([{referencia_mm:0,medido_mm:1}])));
 check('referências iguais',throws(()=>m.ajustarDistancia(gen([200],1,0))));
 check('ganho negativo',throws(()=>m.ajustarDistancia(gen([200,300],-1,1000))));
 check('medida inválida',throws(()=>m.corrigirDistancia(NaN,p)));
 const limites={limite_rmse_mm:1,limite_max_mm:2,min_cobertura:.9};
 const limpo=gen([300,650],1.03,18).filter((a,i)=>i%5!==4);
 check('prova independente aprova',m.validarDistancia(p,limpo,limites).aprovado);
 check('outlier reprova',!m.validarDistancia(p,gen([300,650],1.03,18),limites).aprovado);
 check('sem vazamento',throws(()=>m.validarDistancia(p,treino,limites)));
 check('sem extrapolação',!m.validarDistancia(p,gen([100,900],1.03,18).filter((a,i)=>i%5!==4),limites).aprovado);
 check('limites obrigatórios',throws(()=>m.validarDistancia(p,limpo)));
 const faltas=limpo.concat(Array.from({length:3},()=>({referencia_mm:300,medido_mm:-1})));
 check('cobertura insuficiente',!m.validarDistancia(p,faltas,limites).aprovado);
 for(let i=1;i<=50;i++){const g=.8+i/100,o=i-25;const q=m.ajustarDistancia(gen([100,400,700],g,o));check('ajuste '+i,Math.abs(q.ganho-g)<1e-10&&Math.abs(q.offset_mm-o)<1e-8)}
 return {total,aprovados:total-falhas.length,reprovados:falhas.length,falhas};
}

import * as calibracao from '../PROGRAMA/web/calibracao.js';
const resultado=verificar(calibracao);
console.log(JSON.stringify(resultado,null,2));
if(resultado.reprovados)process.exitCode=1;
