import {CENAS,varredura,lerLinha} from './simulador.js';
import {ajustarDistancia,corrigirDistancia,validarDistancia} from './calibracao.js';
import {criarSessao,ingerir,analisarEnvelope,corrigirHumano,exportar} from './sessao.js';
export function processar(linhas,{origem='importado',perfil='E0',calibracao=null,id='sessao'}={}){
 if(!Array.isArray(linhas)||linhas.length>100000)throw new RangeError('Limite de quadros');
 const s=criarSessao({id,origem,perfil});
 for(const l of linhas)ingerir(s,l,lerLinha,calibracao,corrigirDistancia);
 return s;
}
export function simular(cena,perfil='E0',semente=1,calibracao=null){
 if(!Object.hasOwn(CENAS,cena))throw new RangeError('Cena desconhecida');
 return processar(varredura(CENAS[cena],{equip:perfil,semente}),{origem:'simulado',perfil,calibracao,id:cena});
}
export function calibrar(treino,prova,limites){
 const perfil=ajustarDistancia(treino),resultado=validarDistancia(perfil,prova,limites);
 return {perfil,resultado};
}
export function resumo(s){
 const envelopes=s.quadros.filter(q=>q.env).map(q=>({seq:q.seq,...analisarEnvelope(q.env)}));
 return {quadros:s.quadros.length,pontos:s.pontos.length,sem_eco:s.quadros.filter(q=>q.dist===-1).length,perdas:s.perdas,rejeitados:s.rejeitados,envelopes,camadas:'desconhecido'};
}
export function pacote(s){return {...exportar(s),id:s.id,perfil:s.perfil,quadros:s.quadros.map(q=>q.linha)};}
export {corrigirHumano};
export function ply(s){
 return ['ply','format ascii 1.0','comment experimental 2D hypotheses; units mm; origin '+s.origem,'element vertex '+s.pontos.length,'property float x','property float y','property float z','end_header',...s.pontos.map(p=>[p.x,p.y,p.z].join(' '))].join('\n')+'\n';
}
