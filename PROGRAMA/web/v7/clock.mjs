export function fixedClock(step, {hz=30,maxFrameMs=250}={}){
  if(typeof step!=='function'||!(hz>0)||!(maxFrameMs>0))throw Error('Relógio inválido');
  const dt=1000/hz;let last=null,acc=0,ticks=0;
  return {frame(now){if(!Number.isFinite(now))throw Error('Tempo inválido');if(last===null){last=now;return 0}
    acc+=Math.min(maxFrameMs,Math.max(0,now-last));last=now;let n=0;
    while(acc+1e-8>=dt){step(dt/1000);acc-=dt;ticks++;n++}return n},
    reset(){last=null;acc=0},get ticks(){return ticks}};
}
export function offlineSeconds(savedAt,now=Date.now(),cap=86400){
  if(!Number.isFinite(savedAt)||!Number.isFinite(now)||!Number.isFinite(cap)||cap<0)throw Error('Tempo inválido');
  return Math.min(cap,Math.max(0,(now-savedAt)/1000));
}
export function seededRandom(seed){let x=Number(seed)>>>0;return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}}
