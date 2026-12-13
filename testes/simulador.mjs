// Testes determinísticos; não comprovam hardware.
// Execute: node --experimental-default-type=module testes/simulador.mjs
export function verificar(m) {
  let total=0; const falhas=[];
  const check=(nome,cond)=>{total++;if(!cond)falhas.push(nome);};
  const throws=(fn)=>{try{fn();return false;}catch(e){return e instanceof RangeError;}};
  const valid=['OS,0,90,0,20,-1','OS,1,0,-90,21.5,0','OS,2,180,90,-5,300.25','OS,3,90,0,20,300,E,'+'ab'.repeat(64)];
  for(const s of valid)check('válido '+s.slice(0,35),m.lerLinha(s)!==null);
  const invalid=[null,undefined,3,'','OS,NaN,90,0,20,1','OS,1,,0,20,1','OS,1,181,0,20,1','OS,1,90,181,20,1','OS,1,90,0,Infinity,1','OS,1,90,0,20,-2','OS,1.5,90,0,20,1','OS,-1,90,0,20,1','OS,9007199254740992,90,0,20,1','OS,1,90,0,20,0x10','OS,1,90,0,20,1,E,zz','OS,1,90,0,20,1,E,ab','OS,1,90,0,20,1,E,'+'zz'.repeat(64),'OS,1,90,0,20,1,E,'+'ab'.repeat(65),'OS,1,90,0,20,1,X,'+'ab'.repeat(64),'OS,1,90,0,20,1,E','OS,1,90,0,20,1,extra','OS,1,90,0,20,1e999','OS,1,90,0,20,1'+' '.repeat(600)];
  for(const s of invalid)check('inválido '+String(s).slice(0,40),m.lerLinha(s)===null);
  for(const opt of [{passo:0},{passo:-1},{passo:NaN},{passo:Infinity},{passo:0.001},{de:-1},{ate:181},{de:100,ate:50},{seq0:-1},{seq0:Number.MAX_SAFE_INTEGER},{equip:'X'},{tilt:181}])check('limite '+JSON.stringify(opt),throws(()=>m.varredura(m.CENAS.vazio,opt)));
  check('passo fracionário',m.varredura(m.CENAS.vazio,{de:0,ate:1,passo:.1}).length===11);
  for(const [nome,cena] of Object.entries(m.CENAS))for(const equip of ['E0','E1'])for(let semente=1;semente<=12;semente++){
    const opt={equip,semente},a=m.varredura(cena,opt),b=m.varredura(cena,opt);
    check(nome+' '+equip+' tamanho',a.length===91);
    check(nome+' '+equip+' determinismo',JSON.stringify(a)===JSON.stringify(b));
    a.forEach((l,i)=>{const o=m.lerLinha(l);check(nome+' quadro '+i,!!o&&o.seq===i&&o.pan===i*2&&(o.dist===-1||o.dist>=0)&&(equip==='E0'?!o.env:o.env?.length===64&&o.env.every(x=>Number.isInteger(x)&&x>=0&&x<=255)));});
    if(nome==='vazio')check('mesa vazia sem eco',a.every(l=>m.lerLinha(l).dist===-1));
  }
  return {total,aprovados:total-falhas.length,reprovados:falhas.length,falhas:falhas.slice(0,20)};
}

import * as simulador from '../PROGRAMA/web/simulador.js';
const resultado=verificar(simulador);
console.log(JSON.stringify(resultado,null,2));
if(resultado.reprovados)process.exitCode=1;
