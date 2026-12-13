// Experimental multistatic geometry, not a wave solver. mm, seconds, Hz.
export function velocidade(t=20){if(!Number.isFinite(t)||t<0||t>50)throw RangeError('Temperatura fora do modelo');return 331.3+.606*t;}
export function bancada(lado=100,altura=100){
 if(![lado,altura].every(x=>Number.isFinite(x)&&x>0))throw RangeError('Dimensões inválidas');
 const a=lado/2,b=altura/2;
 return [{id:'N',p:[0,a,0]},{id:'S',p:[0,-a,0]},{id:'L',p:[a,0,0]},{id:'O',p:[-a,0,0]},{id:'T',p:[0,0,b]},{id:'B',p:[0,0,-b]}];
}
export function canais(sensores){
 if(!Array.isArray(sensores)||sensores.length<2||sensores.length>64||new Set(sensores.map(s=>s.id)).size!==sensores.length||sensores.some(s=>typeof s.id!=='string'||!Array.isArray(s.p)||s.p.length!==3||!s.p.every(Number.isFinite)))throw RangeError('Sensores inválidos');
 return sensores.flatMap(tx=>sensores.map(rx=>({tx:tx.id,rx:rx.id,tipo:tx.id===rx.id?'mono':'multi',a:tx.p,b:rx.p})));
}
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
export function tempo(c,p,t=20){if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw RangeError('Voxel inválido');return (dist(c.a,p)+dist(p,c.b))/(1000*velocidade(t));}
export function limites(f,banda,t=20){if(![f,banda].every(x=>Number.isFinite(x)&&x>0))throw RangeError('Frequência inválida');return {lambda_mm:1000*velocidade(t)/f,resolucao_axial_ideal_mm:1000*velocidade(t)/(2*banda),aviso:'Limite ideal pulso-eco; não mede resolução lateral ou cobertura.'};}
export function reconstruir(canaisMedidos,voxels,{t=20,tolerancia_s=0.000002}={}){
 if(!Array.isArray(canaisMedidos)||!canaisMedidos.length||canaisMedidos.length>4096||!Array.isArray(voxels)||voxels.length>100000||canaisMedidos.length*voxels.length>10000000||!Number.isFinite(tolerancia_s)||tolerancia_s<=0)throw RangeError('Volume ou tolerância inválidos');
 const ids=new Set();for(const m of canaisMedidos){const id=JSON.stringify([m.tx,m.rx]);if(ids.has(id)||![m.a,m.b].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))||!Number.isFinite(m.tof_s)||m.tof_s<=0)throw RangeError('Canal inválido ou duplicado');ids.add(id);}
 return voxels.map(p=>{let apoio=0;for(const m of canaisMedidos)if(Math.abs(tempo(m,p,t)-m.tof_s)<=tolerancia_s)apoio++;return {p:[...p],apoio,total:canaisMedidos.length,estado:apoio?'hipotese':'desconhecido'};});
}
