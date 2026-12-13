// Auditoria de malha triangular em mm. Não cria faces nem preenche regiões ocultas.
const vec=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>Math.hypot(...a);
export function auditarMalha(vertices,faces,{areaMin=1e-10}={}){
 if(!Array.isArray(vertices)||vertices.length>100000||!vertices.every(vec)||!Array.isArray(faces)||faces.length>200000||!Number.isFinite(areaMin)||areaMin<=0)throw RangeError('Malha inválida');
 const vistos=new Set(),arestas=new Map(),invalidas=[],duplicadas=[],degeneradas=[];
 let area=0;
 for(let i=0;i<faces.length;i++){
 const t=faces[i];if(!Array.isArray(t)||t.length!==3||!t.every(j=>Number.isInteger(j)&&j>=0&&j<vertices.length)){invalidas.push(i);continue;}
 const a=norm(cross(sub(vertices[t[1]],vertices[t[0]]),sub(vertices[t[2]],vertices[t[0]])))/2;
 if(!Number.isFinite(a)||a<=areaMin){degeneradas.push(i);continue;}
 const key=[...t].sort((x,y)=>x-y).join(',');if(vistos.has(key)){duplicadas.push(i);continue;}vistos.add(key);area+=a;
 for(let k=0;k<3;k++){const u=t[k],v=t[(k+1)%3],key=u<v?u+','+v:v+','+u;const e=arestas.get(key)||{n:0,s:0};e.n++;e.s+=u<v?1:-1;arestas.set(key,e);}
 }
 let bordas=0,naoManifold=0,orientacao=0;
 for(const e of arestas.values()){if(e.n===1)bordas++;if(e.n>2)naoManifold++;if(e.n===2&&Math.abs(e.s)===2)orientacao++;}
 return {area_mm2:area,invalidas,duplicadas,degeneradas,bordas_abertas:bordas,arestas_nao_manifold:naoManifold,conflitos_orientacao:orientacao,consistencia_local:!invalidas.length&&!duplicadas.length&&!degeneradas.length&&!naoManifold&&!orientacao,interpenetracao:'nao_avaliada',validacao_fisica:false};
}
// Compara amostras, não área contínua. Métrica bidirecional para detectar omissões e fantasmas.
export function compararAmostras(referencia,candidatos,tolerancia_mm){
 if(!Array.isArray(referencia)||!referencia.length||!Array.isArray(candidatos)||!referencia.every(vec)||!candidatos.every(vec)||referencia.length>100000||candidatos.length>100000||referencia.length*candidatos.length>2000000||!Number.isFinite(tolerancia_mm)||tolerancia_mm<=0)throw RangeError('Amostras inválidas');
 const medir=(a,b)=>{if(!a.length)return {total:0,dentro:0,fracao:null,rmse_mm:null,max_mm:null};if(!b.length)return {total:a.length,dentro:0,fracao:0,rmse_mm:null,max_mm:null};let dentro=0,sq=0,max=0;for(const p of a){let d=Infinity;for(const q of b)d=Math.min(d,norm(sub(p,q)));if(d<=tolerancia_mm)dentro++;sq+=d*d;max=Math.max(max,d);}return {total:a.length,dentro,fracao:dentro/a.length,rmse_mm:Math.sqrt(sq/a.length),max_mm:max};};
 return {referencia:medir(referencia,candidatos),candidatos:medir(candidatos,referencia),tolerancia_mm,metrica:'amostras_discretas',cobertura_superficie:null,validacao_fisica:false};
}
export function verificarVolume(resultado,referencia,tolerancia_mm){
 if(resultado?.validacao_fisica!==false||!Array.isArray(resultado.pontos)||!Array.isArray(resultado.fatos)||resultado.fatos.length)throw RangeError('Resultado incompatível');
 return compararAmostras(referencia,resultado.pontos.filter(p=>p.estado==='hipotese').map(p=>p.p),tolerancia_mm);
}

// SAT triangular: contato ou sobreposição são candidatos, não prova de interpenetração.
// Triângulos adjacentes por índice ficam fora desta prova; não altera a malha.
export function contatosMalha(vertices,faces,{tolerancia_mm=1e-7}={}){
 if(!Number.isFinite(tolerancia_mm)||tolerancia_mm<=0)throw RangeError('Tolerância inválida');
 const audit=auditarMalha(vertices,faces);
 if(faces.length>2000)throw RangeError('Limite de 2000 faces para comparação direta');
 const skip=new Set([...audit.invalidas,...audit.degeneradas,...audit.duplicadas]);
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 const tri=faces.map((f,i)=>skip.has(i)?null:f.map(j=>vertices[j]));
 const pairs=[];let adjacentes=0,comparados=0;
 for(let i=0;i<tri.length;i++)for(let j=i+1;j<tri.length;j++){
 const a=tri[i],b=tri[j];if(!a||!b)continue;
 if(faces[i].some(k=>faces[j].includes(k))){adjacentes++;continue;}
 comparados++;
 const ea=a.map((p,k)=>sub(a[(k+1)%3],p)),eb=b.map((p,k)=>sub(b[(k+1)%3],p));
 const na=cross(ea[0],ea[1]),nb=cross(eb[0],eb[1]);
 const axes=[na,nb,...ea.flatMap(u=>eb.map(v=>cross(u,v))),...ea.map(u=>cross(na,u)),...eb.map(u=>cross(nb,u))];
 const separa=axes.some(axis=>{const len=norm(axis);if(len===0||!Number.isFinite(len))return false;const u=axis.map(x=>x/len),pa=a.map(p=>dot(sub(p,a[0]),u)),pb=b.map(p=>dot(sub(p,a[0]),u));return Math.max(...pa)<Math.min(...pb)-tolerancia_mm||Math.max(...pb)<Math.min(...pa)-tolerancia_mm;});
 if(!separa){const coplanar=b.every(p=>Math.abs(dot(sub(p,a[0]),na)/norm(na))<=tolerancia_mm)&&a.every(p=>Math.abs(dot(sub(p,b[0]),nb)/norm(nb))<=tolerancia_mm);pairs.push({faces:[i,j],tipo:coplanar?'contato_coplanar_possivel':'cruzamento_ou_contato_possivel'});}
 }
 return {pares:pairs,comparados,adjacentes_nao_avaliados:adjacentes,faces_excluidas:skip.size,validacao_fisica:false,interpenetracao:'candidatos_nao_confirmados'};
}
