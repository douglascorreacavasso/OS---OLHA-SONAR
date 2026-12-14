// Diagnóstico de relógios por pulsos de referência emparelhados. Segundos, ppm.
export function calibrarRelogio(pulsos,{maxResidual_s=1e-5,maxDeriva_ppm=200}={}){
 if(!Array.isArray(pulsos)||pulsos.length<4||pulsos.length>4096||!Number.isFinite(maxResidual_s)||maxResidual_s<=0||!Number.isFinite(maxDeriva_ppm)||maxDeriva_ppm<=0)throw RangeError('Calibração temporal inválida');
 if(pulsos.some((p,i)=>!p||!Number.isFinite(p.ref_s)||!Number.isFinite(p.local_s)||(i>0&&(p.ref_s<=pulsos[i-1].ref_s||p.local_s<=pulsos[i-1].local_s))))throw RangeError('Pulsos fora de ordem');
 // Ajuste nos pulsos pares, prova independente nos ímpares.
 const x0=pulsos[0].local_s,y0=pulsos[0].ref_s,treino=pulsos.filter((_,i)=>i%2===0),prova=pulsos.filter((_,i)=>i%2===1);
 const xs=treino.map(p=>p.local_s-x0),ys=treino.map(p=>p.ref_s-y0);
 const mx=xs.reduce((s,x)=>s+x,0)/xs.length,my=ys.reduce((s,x)=>s+x,0)/ys.length;
 const den=xs.reduce((s,x)=>s+(x-mx)**2,0),ganho=xs.reduce((s,x,i)=>s+(x-mx)*(ys[i]-my),0)/den,offset=my-ganho*mx;
 const erros=prova.map(p=>Math.abs((p.ref_s-y0)-(ganho*(p.local_s-x0)+offset))),max=Math.max(...erros),deriva=(ganho-1)*1e6;
 if(![ganho,offset,max,deriva].every(Number.isFinite)||ganho<=0)throw RangeError('Modelo temporal inválido');
 return {x0,y0,ganho,offset,deriva_ppm:deriva,residual_max_s:max,provas:prova.length,faixa_local_s:[pulsos[0].local_s,pulsos.at(-1).local_s],aprovado:max<=maxResidual_s&&Math.abs(deriva)<=maxDeriva_ppm,validacao_fisica:false};
}
export function corrigirTempo(t,perfil){
 if(!Number.isFinite(t)||perfil?.aprovado!==true||![perfil.x0,perfil.y0,perfil.ganho,perfil.offset].every(Number.isFinite)||perfil.ganho<=0||!Array.isArray(perfil.faixa_local_s)||perfil.faixa_local_s.length!==2||!perfil.faixa_local_s.every(Number.isFinite)||t<perfil.faixa_local_s[0]||t>perfil.faixa_local_s[1])throw RangeError('Tempo fora da calibração aprovada');
 const ref=perfil.y0+perfil.ganho*(t-perfil.x0)+perfil.offset;if(!Number.isFinite(ref))throw RangeError('Tempo inválido');return ref;
}
export function avaliarSincronismo(canais,{maxDesvio_s=1e-4}={}){
 if(!Array.isArray(canais)||canais.length<2||canais.length>64||!Number.isFinite(maxDesvio_s)||maxDesvio_s<=0)throw RangeError('Canais inválidos');
 const ids=new Set(),tempos=[];
 for(const c of canais){if(typeof c?.id!=='string'||!c.id.trim()||ids.has(c.id))throw RangeError('Canal duplicado ou inválido');ids.add(c.id);tempos.push(corrigirTempo(c.inicio_local_s,c.perfil));}
 const desvio=Math.max(...tempos)-Math.min(...tempos);
 // Inclui o maior residual dos dois relógios como margem empírica, não garantia metrológica.
 const margens=canais.map(c=>c.perfil.residual_max_s).sort((a,b)=>b-a);
 if(!margens.every(x=>Number.isFinite(x)&&x>=0))throw RangeError('Margem inválida');
 const limite=desvio+margens[0]+margens[1];
 return {desvio_s:desvio,margem_empirica_s:margens[0]+margens[1],limite_estimado_s:limite,compativel:limite<=maxDesvio_s,tempos_ref_s:tempos,validacao_fisica:false,fatos:[]};
}
