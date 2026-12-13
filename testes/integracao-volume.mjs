import * as s from '../PROGRAMA/web/simulador.js';
import * as o from '../PROGRAMA/web/operacao.js';
import * as v from '../PROGRAMA/web/volume.js';
import * as c from '../PROGRAMA/web/calibracao.js';
export function verificar(s,o,v,c){
 let n=0;const ck=(x)=>{if(!x)throw Error('Falha '+n);n++;};const rejects=fn=>{try{fn();return false}catch(e){return e instanceof RangeError}};
 for(const cena of Object.keys(s.CENAS))for(const perfil of ['E0','E1'])for(let seed=1;seed<=12;seed++){
 const a=o.simular(cena,perfil,seed),b=o.resumo(a),e=o.pacote(a);ck(b.quadros===91&&b.rejeitados===0);ck(e.quadros.length===91);ck(!e.validacao_fisica&&e.fatos.length===0);ck(b.envelopes.length===(perfil==='E1'?91:0));for(const p of a.pontos)ck(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.z===0);
 }
 const plano=v.planejar();for(let i=0;i<100;i++){const p=[i%13-6,i%11-5,i%9-4],ls=v.simularAlvos(plano,[p]);const parcial=ls.filter(l=>!['T','B'].includes(l.tx)&&!['T','B'].includes(l.rx));const a=v.avaliar(plano,parcial,[p,[p[0],p[1],-p[2]]]);ck(a.ambiguidade_altura);ck(a.pontos[0].apoio===a.pontos[1].apoio);ck(a.sensores_com_eco.length===4);ck(v.avaliar(plano,ls,[p]).ambiguidade_altura===false);ck(v.avaliar(plano,[],[p]).ambiguidade_altura);ck(rejects(()=>v.avaliar(plano,[null],[p])));}
 const a=o.operarVolume({passo:20,alvos:[[0,0,0]],id:'a'});const b=o.operarVolume({passo:20,alvos:[],id:'b',historico:a.historico});ck(b.historico.length===2);ck(b.historico[0].resultado.leituras.length===36);ck(b.historico[0].resultado.geometria.sensores.length===6);ck(b.historico[1].anterior==='a');ck(rejects(()=>v.registrarEtapa([],{id:'x',resultado:{validacao_fisica:false,fatos:['inventado']}})));
 const perfil=c.ajustarDistancia([100,200].flatMap(referencia_mm=>Array.from({length:3},()=>({referencia_mm,medido_mm:referencia_mm}))));
 const sess=o.processar(['OS,0,90,0,20,50','OS,1,90,0,20,150','OS,2,90,0,20,-1'],{calibracao:perfil});ck(sess.pontos[0].calibracao_fora_faixa===true);ck(sess.pontos[1].calibracao_fora_faixa===false);ck(sess.pontos.length===2);
 return n;
}

console.log('Verificações aprovadas:',verificar(s,o,v,c));
