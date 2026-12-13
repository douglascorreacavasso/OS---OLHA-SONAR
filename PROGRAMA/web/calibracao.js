// Calibração linear da distância, sem dependências e sem modelo de IA externo.
// Unidade: mm. Modelo medido = ganho * referência + offset.
// Não corrige forma 3D, servo, temperatura ou camadas; cada perfil pertence a um equipamento.
function mediana(xs) {
  const s=[...xs].sort((a,b)=>a-b), k=Math.floor(s.length/2);
  return s.length%2?s[k]:(s[k-1]+s[k])/2;
}
function grupos(amostras) {
  if(!Array.isArray(amostras)||amostras.length<2)throw new RangeError('Informe pelo menos duas referências');
  const mapa=new Map();
  for(const a of amostras){
    if(!a||!Number.isFinite(a.referencia_mm)||a.referencia_mm<=0||
       !Number.isFinite(a.medido_mm)||(a.medido_mm<0&&a.medido_mm!==-1))
      throw new RangeError('Amostra inválida');
    if(!mapa.has(a.referencia_mm))mapa.set(a.referencia_mm,[]);
    mapa.get(a.referencia_mm).push(a.medido_mm);
  }
  return [...mapa].map(([ref,xs])=>{
    const validos=xs.filter(x=>x>=0);
    if(validos.length<3)throw new RangeError('Cada referência precisa de três ecos válidos');
    const med=mediana(validos);
    return {ref,med,n:xs.length,validos:validos.length,
      mad_mm:mediana(validos.map(x=>Math.abs(x-med)))};
  }).sort((a,b)=>a.ref-b.ref);
}
export function ajustarDistancia(amostras) {
  const g=grupos(amostras);
  if(g.length<2)throw new RangeError('Use distâncias de referência distintas');
  const mx=g.reduce((s,a)=>s+a.ref,0)/g.length,my=g.reduce((s,a)=>s+a.med,0)/g.length;
  const den=g.reduce((s,a)=>s+(a.ref-mx)**2,0);
  const ganho=g.reduce((s,a)=>s+(a.ref-mx)*(a.med-my),0)/den,offset_mm=my-ganho*mx;
  if(!Number.isFinite(ganho)||ganho<=0||!Number.isFinite(offset_mm))throw new RangeError('Calibração não física');
  return {ganho,offset_mm,faixa_mm:[g[0].ref,g.at(-1).ref],referencias:g,
    origem:'ajuste',validacao:'pendente'};
}
export function corrigirDistancia(medido_mm,perfil) {
  if(medido_mm===-1)return null; // ausência de eco não é uma coordenada
  if(!Number.isFinite(medido_mm)||medido_mm<0||!Number.isFinite(perfil?.ganho)||perfil.ganho<=0||
     !Number.isFinite(perfil.offset_mm))throw new RangeError('Medida ou perfil inválido');
  const d=(medido_mm-perfil.offset_mm)/perfil.ganho;
  if(!Number.isFinite(d)||d<0)return null;
  return d;
}
export function validarDistancia(perfil,amostras,{limite_rmse_mm,limite_max_mm,min_cobertura}={}) {
  if(![limite_rmse_mm,limite_max_mm,min_cobertura].every(Number.isFinite)||limite_rmse_mm<0||
     limite_max_mm<0||min_cobertura<=0||min_cobertura>1)throw new RangeError('Defina limites antes da prova');
  const g=grupos(amostras),treino=new Set(perfil.referencias.map(x=>x.ref));
  if(g.some(x=>treino.has(x.ref)))throw new RangeError('Use referências não utilizadas no ajuste');
  if(g.length<2)throw new RangeError('Use pelo menos duas referências de validação');
  let n=0,sq=0,max=0;
  for(const a of amostras){
    const d=corrigirDistancia(a.medido_mm,perfil);
    if(d===null)continue;
    const e=Math.abs(d-a.referencia_mm);n++;sq+=e*e;max=Math.max(max,e);
  }
  const rmse_mm=n?Math.sqrt(sq/n):null,cobertura=n/amostras.length;
  const dentro=g.every(x=>x.ref>=perfil.faixa_mm[0]&&x.ref<=perfil.faixa_mm[1]);
  return {rmse_mm,max_mm:n?max:null,cobertura,n,total:amostras.length,dentro_da_faixa:dentro,
    aprovado:n>0&&dentro&&rmse_mm<=limite_rmse_mm&&max<=limite_max_mm&&cobertura>=min_cobertura};
}
