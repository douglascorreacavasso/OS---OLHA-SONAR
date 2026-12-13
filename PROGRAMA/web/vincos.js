// Vincos candidatos em malhas abertas; nenhuma alteração de geometria.
export function analisarVincos(malha,{minGraus=20}={}){
 const {vertices:v,faces:f}=malha??{};
 if(!Array.isArray(v)||!Array.isArray(f)||v.length>100000||f.length>200000||!Number.isFinite(minGraus)||minGraus<=0||minGraus>90||v.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw RangeError('Malha ou limiar inválido');
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const edges=new Map(),seen=new Set(),invalidas=[];
 for(let i=0;i<f.length;i++){
 const t=f[i];if(!Array.isArray(t)||t.length!==3||!t.every(j=>Number.isInteger(j)&&j>=0&&j<v.length)){invalidas.push(i);continue;}
 const key=[...t].sort((a,b)=>a-b).join(',');const n=cross(sub(v[t[1]],v[t[0]]),sub(v[t[2]],v[t[0]])),len=Math.hypot(...n);
 if(seen.has(key)||!Number.isFinite(len)||len<=1e-10){invalidas.push(i);continue;}seen.add(key);
 const normal=n.map(x=>x/len);
 for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3],k=[Math.min(a,b),Math.max(a,b)].join(',');if(!edges.has(k))edges.set(k,[]);edges.get(k).push({i,normal,s:a<b?1:-1});}
 }
 const vincos=[],ambiguas=[],bordas=[];
 for(const [k,ls] of edges){const indices=k.split(',').map(Number);if(ls.length===1){bordas.push(indices);continue;}if(ls.length!==2||ls[0].s===ls[1].s){ambiguas.push(indices);continue;}
 const c=Math.min(1,Math.max(-1,dot(ls[0].normal,ls[1].normal))),angulo=Math.acos(c)*180/Math.PI;
 if(angulo>=minGraus)vincos.push({indices,faces:ls.map(l=>l.i),angulo_graus:angulo,estado:'hipotese'});
 }
 return {vincos,bordas,ambiguas,invalidas,validacao_fisica:false,fatos:[],unidade:'mm'};
}
// Continuidade por identificadores materiais fornecidos pelo usuário, nunca por proximidade espacial.
export function compararDobras(anterior,atual){
 const mapa=etapa=>{if(!Array.isArray(etapa)||etapa.length>100000)throw RangeError('Etapa inválida');const m=new Map();for(const a of etapa){if(typeof a?.id!=='string'||!a.id.trim()||m.has(a.id)||!Array.isArray(a.p)||a.p.length!==3||!a.p.every(Number.isFinite))throw RangeError('Identificador ou posição inválida');m.set(a.id,a.p);}return m;};
 const a=mapa(anterior),b=mapa(atual),movimentos=[],desconhecidos=[],novos=[];
 for(const [id,p] of a){if(!b.has(id)){desconhecidos.push(id);continue;}const q=b.get(id);movimentos.push({id,deslocamento_mm:Math.hypot(...q.map((x,i)=>x-p[i])),estado:'correspondencia_informada'});}
 for(const id of b.keys())if(!a.has(id))novos.push(id);
 return {movimentos,desconhecidos,novos,validacao_fisica:false,fatos:[]};
}
