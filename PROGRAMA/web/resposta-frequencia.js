import {analisarVibracao} from './vibracao.js';
// Resposta em frequência por excitação medida e resposta simultânea.
// Ganho experimental: não comprova ressonância, espessura ou número de camadas.
export function respostaFrequencia(excitacao,resposta,{taxaHz,pisoRelativo=0.05,pisoAbsoluto=0}={}){
 if(!Array.isArray(excitacao)||!Array.isArray(resposta)||excitacao.length!==resposta.length||!Number.isFinite(pisoRelativo)||pisoRelativo<=0||pisoRelativo>1||!Number.isFinite(pisoAbsoluto)||pisoAbsoluto<0)throw RangeError('Excitação ou resposta incompatível');
 const entrada=analisarVibracao(excitacao,{taxaHz}),saida=analisarVibracao(resposta,{taxaHz});
 const max=Math.max(...entrada.espectro.map(p=>p.amplitude)),piso=Math.max(max*pisoRelativo,pisoAbsoluto);
 const bandas=entrada.espectro.map((p,i)=>{
 const amplitude_saida=saida.espectro[i].amplitude;
 const ganho=p.amplitude>0&&p.amplitude>=piso?amplitude_saida/p.amplitude:null;
 return {hz:p.hz,amplitude_entrada:p.amplitude,amplitude_saida,ganho:Number.isFinite(ganho)?ganho:null,estado:Number.isFinite(ganho)?'estimativa':'desconhecido'};
 });
 return {bandas,piso,bandas_avaliadas:bandas.filter(b=>b.estado==='estimativa').length,resolucao_hz:entrada.resolucao_hz,validacao_fisica:false,fatos:[],camadas:'desconhecido',metodo:'razao_espectral_amplitude',ressonancia:'nao_confirmada'};
}
// Associação por identificador de aquisição e origem. Não atribui espectros globais a voxels.
export function associarResposta(volume,medicao,{id}={}){
 if(volume?.validacao_fisica!==false||!Array.isArray(volume.fatos)||volume.fatos.length||!['simulado','importado'].includes(volume.origem)||typeof id!=='string'||!id.trim()||medicao?.id!==id||medicao.origem!==volume.origem)throw RangeError('Aquisições incompatíveis');
 const analisar=medicao.sincronizado===true?faseRelativa:respostaFrequencia;
 const analise=analisar(medicao.excitacao,medicao.resposta,{taxaHz:medicao.taxaHz,pisoRelativo:medicao.pisoRelativo,pisoAbsoluto:medicao.pisoAbsoluto});
 return {id,origem:volume.origem,excitacao:[...medicao.excitacao],resposta:[...medicao.resposta],taxaHz:medicao.taxaHz,sincronizado_informado:medicao.sincronizado===true,analise,associacao:'mesma_aquisicao_informada',localizacao:'desconhecido',validacao_fisica:false,fatos:[]};
}

// Fase relativa em janelas simultâneas, sem inferir atraso absoluto (ambiguidade de 2*pi).
export function faseRelativa(excitacao,resposta,{taxaHz,pisoRelativo=0.05,pisoAbsoluto=0}={}){
 const base=respostaFrequencia(excitacao,resposta,{taxaHz,pisoRelativo,pisoAbsoluto});
 const n=excitacao.length;
 const preparar=a=>{const offset=a[0],media=a.reduce((s,x)=>s+(x-offset)/n,0);return a.map((x,i)=>(x-offset-media)*(.5-.5*Math.cos(2*Math.PI*i/(n-1))));};
 const a=preparar(excitacao),b=preparar(resposta);
 const fase=(x,k)=>{let re=0,im=0;for(let j=0;j<n;j++){const t=2*Math.PI*k*j/n;re+=x[j]*Math.cos(t);im-=x[j]*Math.sin(t);}return Math.atan2(im,re);};
 const bandas=base.bandas.map((p,i)=>{
 // Nyquist não oferece fase contínua observável em sinal real.
 if(p.ganho===null||p.amplitude_saida<=0||p.amplitude_saida<base.piso||2*(i+1)===n)return {...p,fase_rad:null,fase_estado:'desconhecido'};
 const d=fase(b,i+1)-fase(a,i+1),rad=Math.atan2(Math.sin(d),Math.cos(d));
 return {...p,fase_rad:Number.isFinite(rad)?rad:null,fase_estado:Number.isFinite(rad)?'estimativa':'desconhecido'};
 });
 return {...base,bandas,metodo:'razao_espectral_amplitude_e_fase',atraso_absoluto_s:null,sincronizacao:'informada_nao_verificada'};
}
