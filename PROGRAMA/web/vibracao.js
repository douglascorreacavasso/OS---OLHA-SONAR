// Espectro de vibração por DFT com janela Hann; frequência em Hz, amplitude na unidade da entrada.
export function analisarVibracao(amostras,{taxaHz,limiar=0.1}={}){
 if(!Array.isArray(amostras)||amostras.length<16||amostras.length>2048||!amostras.every(Number.isFinite)||!Number.isFinite(taxaHz)||taxaHz<=0||!Number.isFinite(limiar)||limiar<=0||limiar>1)throw RangeError('Sinal inválido');
 const n=amostras.length,offset=amostras[0],mediaRel=amostras.reduce((s,x)=>s+(x-offset)/n,0),media=offset+mediaRel,janela=amostras.map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/(n-1))),soma=janela.reduce((a,b)=>a+b,0);
 const sinal=amostras.map((x,i)=>((x-offset)-mediaRel)*janela[i]),espectro=[];
 for(let k=1;k<=Math.floor(n/2);k++){let re=0,im=0;for(let j=0;j<n;j++){const a=2*Math.PI*k*j/n;re+=sinal[j]*Math.cos(a);im-=sinal[j]*Math.sin(a);}const amplitude=Math.hypot(re,im)*(2*k===n?1:2)/soma;if(!Number.isFinite(amplitude))throw RangeError('Amplitude excede faixa numérica');espectro.push({hz:(k/n)*taxaHz,amplitude});}
 const max=Math.max(...espectro.map(x=>x.amplitude));const picos=max===0?[]:espectro.filter((p,i)=>p.amplitude>=max*limiar&&p.amplitude>(espectro[i-1]?.amplitude??0)&&p.amplitude>=(espectro[i+1]?.amplitude??0));
 return {picos,espectro,resolucao_hz:taxaHz/n,nyquist_hz:taxaHz/2,media,camadas:'desconhecido',validacao_fisica:false,fatos:[]};
}
// Comparação de espectros somente para mesma taxa e comprimento. Não estima espessura nem quantidade de folhas.
export function compararVibracao(a,b,opcoes){
 if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length)throw RangeError('Janelas incompatíveis');
 const referencia=analisarVibracao(a,opcoes),medicao=analisarVibracao(b,opcoes);
 return {referencia,medicao,diferencas:medicao.espectro.map((p,i)=>({hz:p.hz,delta_amplitude:p.amplitude-referencia.espectro[i].amplitude})),validacao_fisica:false,fatos:[],camadas:'desconhecido'};
}
