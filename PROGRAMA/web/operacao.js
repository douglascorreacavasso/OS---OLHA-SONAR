import {CENAS,varredura,lerLinha} from './simulador.js';
import {ajustarDistancia,corrigirDistancia,validarDistancia} from './calibracao.js';
import {criarSessao,ingerir,analisarEnvelope,corrigirHumano,exportar} from './sessao.js';
import {planejar,grade,simularAlvos,avaliar,registrarEtapa} from './volume.js';
export function processar(linhas,{origem='importado',perfil='E0',calibracao=null,id='sessao'}={}){
 if(!Array.isArray(linhas)||linhas.length>100000)throw new RangeError('Limite de quadros');
 const s=criarSessao({id,origem,perfil});
 if(calibracao) corrigirDistancia(0,calibracao);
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

import {filtrarFundo} from './filtro-fundo.js';
import {analisarVincos} from './vincos.js';
import {superficieProjetada} from './superficie-projetada.js';
import {avaliarSincronismo} from './sincronismo.js';
import {associarResposta} from './resposta-frequencia.js';
import {analisarVibracao} from './vibracao.js';
import {refinarVolume} from './refinamento.js';
import {malhaCandidata} from './malha-candidata.js';
export function operarVolume({config={},passo=10,alvos,leituras,opcoes={},historico=[],id='volume',gerarMalha=false,projecao=null,refinamento=null,vibracao=null,respostaFrequencia=null,sincronismo=null,fundo=null}={}){
 if((alvos===undefined)===(leituras===undefined))throw RangeError('Escolha simulação ou importação');
 const plano=planejar(config),voxels=grade({lado:plano.lado,altura:plano.altura,passo});
 const dados=alvos!==undefined?simularAlvos(plano,alvos):leituras;
 if(alvos===undefined&&(!Array.isArray(dados)||dados.some(l=>l?.origem!=='importado')))throw RangeError('Importação exige origem importado');
 const filtro=fundo===null?null:filtrarFundo(dados,fundo.leituras,{tolerancia_s:fundo.tolerancia_s,modo:fundo.modo});
 const dadosAnalise=filtro?.leituras??dados;
 const resultado=avaliar(plano,dadosAnalise,voxels,opcoes);
 const registro={...resultado,geometria:{lado:plano.lado,altura:plano.altura,sensores:plano.sensores,temperatura:plano.temperatura,passo_solicitado_mm:passo},leituras:dados};
 if(filtro)registro.filtroFundo=filtro;
 if(vibracao!==null){if(vibracao.origem!==resultado.origem)throw RangeError('Origem vibracional incompatível');const analise=analisarVibracao(vibracao.amostras,{taxaHz:vibracao.taxaHz});registro.vibracao={origem:vibracao.origem,amostras:[...vibracao.amostras],taxaHz:vibracao.taxaHz,analise};}
 const diagnostico=sincronismo===null?null:avaliarSincronismo(sincronismo.canais,{maxDesvio_s:sincronismo.maxDesvio_s});
 if(diagnostico)registro.sincronismo=diagnostico;
 const resposta=respostaFrequencia===null?null:associarResposta(resultado,diagnostico&&!diagnostico.compativel?{...respostaFrequencia,sincronizado:false}:respostaFrequencia,{id});
 if(resposta)registro.respostaFrequencia=resposta;
 const dimensoes={lado:plano.lado,altura:plano.altura,passo};
 const refinado=refinamento===null?null:refinarVolume(plano,dadosAnalise,resultado,{...refinamento,passo,opcoes});
 if(refinado)registro.refinado=refinado;
 const malha=gerarMalha?(projecao===null?malhaCandidata(resultado,dimensoes):superficieProjetada(resultado,{...projecao,...dimensoes})):null;
 if(malha){malha.vincos=analisarVincos(malha);registro.malha=malha;}
 const malhaRefinada=gerarMalha&&refinado?(projecao===null?malhaCandidata(refinado,{...dimensoes,divisoes:refinado.refinamento.divisoes}):superficieProjetada(refinado,{...projecao,...dimensoes,divisoes:refinado.refinamento.divisoes})):null;
 if(malhaRefinada){malhaRefinada.vincos=analisarVincos(malhaRefinada);registro.malhaRefinada=malhaRefinada;}
 return {plano,resultado,historico:registrarEtapa(historico,{id,resultado:registro}),leituras:dados,...(malha?{malha}:{}),...(refinado?{refinado}:{}),...(malhaRefinada?{malhaRefinada}:{}),...(resposta?{respostaFrequencia:resposta}:{}),...(diagnostico?{sincronismo:diagnostico}:{}),...(filtro?{filtroFundo:filtro}:{})};
}

export {auditarMalha,compararAmostras,verificarVolume,contatosMalha} from './qualidade-geometrica.js';

export {malhaCandidata};

export {analisarVincos,compararDobras} from './vincos.js';

export {superficieProjetada};

export {refinarVolume};

export {analisarVibracao,compararVibracao} from './vibracao.js';

export {respostaFrequencia,associarResposta} from './resposta-frequencia.js';

export {calibrarRelogio,corrigirTempo,avaliarSincronismo} from './sincronismo.js';

import {investigarCamadas} from './camadas.js';
import {fundirFrequencias} from './fusao.js';
// Processa leituras separadas por frequência sem repetir a mesma leitura em bandas diferentes.
export function operarMultifrequencia({id,config={},passo=10,bandas,opcoes={},minFrequencias=2,gerarMalha=false,projecao=null,camadas=false,historico=null}={}){
 if(!Array.isArray(bandas)||bandas.length<2||bandas.length>32||typeof id!=='string'||!id.trim()||new Set(bandas.map(b=>b?.hz)).size!==bandas.length)throw RangeError('Bandas inválidas');
 if(bandas.some(b=>!b||b.id!==id||!Number.isFinite(b.hz)||b.hz<=0||!Array.isArray(b.leituras)||!b.leituras.length||b.leituras.some(l=>l?.frequencia_hz!==b.hz||l?.aquisicao_id!==id)))throw RangeError('Proveniência de frequência inválida');
 const plano=planejar({...config,frequencias:bandas.map(b=>b.hz)}),voxels=grade({lado:plano.lado,altura:plano.altura,passo});
 if(voxels.length*bandas.length>1000000)throw RangeError('Limite de volumes');
 const volumes=bandas.map(b=>({id,hz:b.hz,resultado:avaliar(plano,b.leituras,voxels,opcoes)}));
 const fusao=fundirFrequencias(volumes,{id,minFrequencias}),dimensoes={lado:plano.lado,altura:plano.altura,passo};
 const malha=gerarMalha?(projecao===null?malhaCandidata(fusao,dimensoes):superficieProjetada(fusao,{...projecao,...dimensoes,divisoes:1})):null;
 if(malha)malha.vincos=analisarVincos(malha);
 const analiseCamadas=camadas?investigarCamadas(fusao,{...dimensoes,eixo:projecao?.eixo??2}):null;
 const extras={...(malha?{malha}:{}),...(analiseCamadas?{analiseCamadas}:{})};
 const etapas=historico===null?null:registrarEtapa(historico,{id,resultado:{...fusao,geometria:dimensoes,leituras:bandas,...extras}});
 return {plano,volumes,fusao,leituras:bandas,...extras,...(etapas?{historico:etapas}:{})};
}
export {fundirFrequencias};

export {investigarCamadas};

export {filtrarFundo};
