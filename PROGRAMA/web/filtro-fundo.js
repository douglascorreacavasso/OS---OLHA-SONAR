// Filtro experimental por referência de câmara vazia, sem remover ecos ambíguos silenciosamente.
export function filtrarFundo(leituras,referencia,{tolerancia_s=2e-6,modo='marcar'}={}){
 if(!Array.isArray(leituras)||!Array.isArray(referencia)||leituras.length>4096||referencia.length>4096||!Number.isFinite(tolerancia_s)||tolerancia_s<=0||!['marcar','excluir'].includes(modo))throw RangeError('Filtro inválido');
 const index=ls=>{const m=new Map();for(const l of ls){if(typeof l?.tx!=='string'||typeof l.rx!=='string'||!['simulado','importado'].includes(l.origem)||!Array.isArray(l.ecos)||l.ecos.length>128||l.ecos.some(e=>!Number.isFinite(e)||e<=0))throw RangeError('Leitura inválida');const k=JSON.stringify([l.tx,l.rx]);if(m.has(k))throw RangeError('Canal duplicado');m.set(k,l);}return m;};
 const a=index(leituras),b=index(referencia);let coincidencias=0,semReferencia=0;
 const diagnostico=[],filtradas=[];
 for(const [k,l] of a){const ref=b.get(k);if(ref&&(ref.origem!==l.origem||ref.frequencia_hz!==l.frequencia_hz))throw RangeError('Referência incompatível');
 if(!ref)semReferencia++;
 const ecos=l.ecos.map(t=>({tempo_s:t,estado:!ref?'sem_referencia':ref.ecos.some(e=>Math.abs(e-t)<=tolerancia_s)?'coincide_com_fundo':'nao_coincide'}));
 coincidencias+=ecos.filter(e=>e.estado==='coincide_com_fundo').length;
 diagnostico.push({tx:l.tx,rx:l.rx,ecos});
 filtradas.push({...l,ecos:ecos.filter(e=>modo!=='excluir'||e.estado!=='coincide_com_fundo').map(e=>e.tempo_s)});
 }
 return {leituras:filtradas,diagnostico,coincidencias,semReferencia,modo,tolerancia_s,validacao_fisica:false,fatos:[],aviso:'Coincidência temporal não prova reverberação; pode corresponder ao objeto.'};
}
