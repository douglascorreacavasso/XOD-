// Controlador de animação: só o comando mais recente pode escrever a dobradiça.
export function criarAnimadorPortal({agora,quadro,ler,escrever}){
 let seq=0;
 return function animar(ate,dur){
  const token=++seq,ini=agora(),de=ler();
  return new Promise(resolve=>{const q=t=>{if(token!==seq){resolve(false);return;}const k=Math.max(0,Math.min(1,(t-ini)/dur)),s=k*k*(3-2*k);escrever(de+(ate-de)*s);if(k<1)quadro(q);else resolve(true);};quadro(q);});
 };
}
