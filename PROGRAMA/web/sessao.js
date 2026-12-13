// Núcleo operacional incremental. Coordenadas em mm; sem inferir superfícies ocultas.
export function criarSessao({id,origem,perfil,alcance_mm=1200}){
 if(typeof id!=='string'||!id.trim()||!['simulado','importado'].includes(origem)||!['E0','E1'].includes(perfil)||!Number.isFinite(alcance_mm)||alcance_mm<=0)throw new RangeError('Sessão inválida');
 return {id,origem,perfil,alcance_mm,quadros:[],pontos:[],correcoes:[],perdas:0,rejeitados:0,ultimo:-1};
}
export function ingerir(s,linha,parser,calibracao=null,corrigir=null){
 const q=parser(linha);
 if(!q||q.seq<=s.ultimo||Boolean(q.env)!==(s.perfil==='E1')){s.rejeitados++;return false;}
 if(s.quadros.length>=100000)throw new RangeError('Limite da sessão');
 const d=q.dist===-1?null:calibracao?corrigir(q.dist,calibracao):q.dist;
 const fora= d!==null && Array.isArray(calibracao?.faixa_mm) && (d<calibracao.faixa_mm[0]||d>calibracao.faixa_mm[1]);
 if(s.ultimo>=0)s.perdas+=q.seq-s.ultimo-1;
 s.ultimo=q.seq;s.quadros.push({linha,...q});
 if(d!==null&&Number.isFinite(d)&&d>=0&&d<=s.alcance_mm){
 const a=q.pan*Math.PI/180;
 s.pontos.push({seq:q.seq,x:-d*Math.cos(a),y:d*Math.sin(a),z:0,dist_mm:d,calibracao_fora_faixa:fora,estado:'hipotese',origem:s.origem,tilt_informado:q.tilt});
 }
 return true;
}
export function analisarEnvelope(env){
 if(!Array.isArray(env)||env.length!==64||!env.every(x=>Number.isInteger(x)&&x>=0&&x<=255))throw new RangeError('Envelope inválido');
 const sorted=[...env].sort((a,b)=>a-b),fundo=(sorted[31]+sorted[32])/2;
 const picos=[];
 for(let i=1;i<63;i++)if(env[i]>env[i-1]&&env[i]>=env[i+1]&&env[i]>=fundo+12)picos.push({amostra:i,amplitude:env[i]});
 return {fundo,picos,saturado:env.includes(255),camadas:'desconhecido'};
}
export function corrigirHumano(s,seq,rotulo){
 if(!s.quadros.some(q=>q.seq===seq)||typeof rotulo!=='string'||!rotulo.trim()||rotulo.length>500)throw new RangeError('Correção inválida');
 const c={id:'correcao-'+s.correcoes.length,seq,rotulo:rotulo.trim(),estado:'anotacao_humana'};s.correcoes.push(c);return c;
}
export function exportar(s){
 return {schema:'os.experimental.v1',unidade:'mm',dimensao:2,origem:s.origem,validacao_fisica:false,camadas:'desconhecido',fatos:[],pontos:s.pontos.map(p=>({...p})),grafo:{nos:[...s.quadros.map(q=>({id:'eco-'+q.seq,tipo:'eco'})),...s.correcoes.map(c=>({...c,tipo:'correcao'}))],arestas:s.correcoes.map(c=>({de:c.id,para:'eco-'+c.seq,tipo:'corrige'}))},perdas:s.perdas,rejeitados:s.rejeitados};
}
