import {auditarMalha} from './qualidade-geometrica.js';
// Patches triangulares locais sobre grade regular. Não fechar buracos nem unir camadas automaticamente.
export function malhaCandidata(resultado,{lado,altura,passo,divisoes=1}){
 if(resultado?.validacao_fisica!==false||!Array.isArray(resultado.fatos)||resultado.fatos.length||!Array.isArray(resultado.pontos)||resultado.pontos.length>100000||![1,2,3,4].includes(divisoes)||![lado,altura,passo].every(x=>Number.isFinite(x)&&x>0))throw RangeError('Volume inválido');
 const nx=Math.ceil(lado/passo)*divisoes,nz=Math.ceil(altura/passo)*divisoes,dx=lado/nx,dz=altura/nz;
 if(nx*nx*nz>6400000||dx<=0||dz<=0)throw RangeError('Grade excessiva');
 const vertices=[],map=new Map(),seen=new Set(),faces=[],ambiguos=[];
 const key=(i,j,k)=>i+','+j+','+k;
 for(const v of resultado.pontos){
 if(!Array.isArray(v?.p)||v.p.length!==3||!v.p.every(Number.isFinite)||!['hipotese','desconhecido'].includes(v.estado))throw RangeError('Voxel inválido');
 const steps=[dx,dx,dz],sizes=[lado,lado,altura],ns=[nx,nx,nz];
 const ijk=v.p.map((x,d)=>Math.round((x+sizes[d]/2)/steps[d]-.5));
 if(ijk.some((x,d)=>x<0||x>=ns[d]||Math.abs(v.p[d]-(-sizes[d]/2+(x+.5)*steps[d]))>steps[d]*1e-6))throw RangeError('Voxel fora da grade');
 const id=key(...ijk);if(seen.has(id))throw RangeError('Voxel duplicado');seen.add(id);
 if(v.estado!=='hipotese'||v.geometria_3d!==true)continue;
 map.set(id,{index:vertices.length,ijk});vertices.push([...v.p]);
 }
 // Uma quadra só é candidata se os quatro centros têm evidência espacial.
 // Se houver suporte simultâneo em vários planos no mesmo ponto, não escolher uma face arbitrária.
 const quads=[],porVertice=new Map();
 for(const {ijk} of map.values())for(const [u,v] of [[0,1],[0,2],[1,2]]){
 const pts=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>{const p=[...ijk];p[u]+=a;p[v]+=b;return map.get(key(...p))?.index;});
 if(pts.some(x=>x===undefined))continue;
 const plano=u+','+v;quads.push({pts,plano});
 for(const p of pts){if(!porVertice.has(p))porVertice.set(p,new Set());porVertice.get(p).add(plano);}
 }
 for(const {pts} of quads){if(pts.some(p=>porVertice.get(p).size>1)){ambiguos.push(pts);continue;}faces.push([pts[0],pts[1],pts[2]],[pts[0],pts[2],pts[3]]);}
 const audit=auditarMalha(vertices,faces);
 return {vertices,faces,quadras_ambiguas:ambiguos.length,vertices_sem_face:vertices.length-new Set(faces.flat()).size,auditoria:audit,origem:resultado.origem,validacao_fisica:false,fatos:[],cobertura_superficie:null,estado:'malha_candidata',unidade:'mm'};
}
