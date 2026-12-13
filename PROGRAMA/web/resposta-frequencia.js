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
 const analise=respostaFrequencia(medicao.excitacao,medicao.resposta,{taxaHz:medicao.taxaHz,pisoRelativo:medicao.pisoRelativo,pisoAbsoluto:medicao.pisoAbsoluto});
 return {id,origem:volume.origem,excitacao:[...medicao.excitacao],resposta:[...medicao.resposta],taxaHz:medicao.taxaHz,analise,associacao:'mesma_aquisicao_informada',localizacao:'desconhecido',validacao_fisica:false,fatos:[]};
}
